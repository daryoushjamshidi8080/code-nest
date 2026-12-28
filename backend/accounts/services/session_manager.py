import time

from django.conf import settings
from django_redis import get_redis_connection
import redis


class SessionManager:
    MAX_SESSIONS = 3

    def __init__(self):
        self.redis = get_redis_connection('default')

    def _key(self, user_id):
        return f"user_sessions:{user_id}"

    def register_session(self, user_id, session_key):

        now = int(time.time())

        expires_at = now + settings.SESSION_COOKIE_AGE

        key = self._key(user_id)


        script = """
        local key = KEYS[1]
        local session = ARGV[1]
        local now = tonumber(ARGV[2])
        local expires = tonumber(ARGV[3])
        local max_sessions = tonumber(ARGV[4])
        local ttl = tonumber(ARGV[5])

        redis.call('ZREMRANGEBYSCORE', key, '-inf', now)
        redis.call('ZREM', key, session)

        local count = redis.call('ZCARD', key)
        local evicted = ''

        if count >= max_sessions then
            local oldest = redis.call('ZRANGE', key, 0, 0)
            if #oldest > 0 then
                evicted = oldest[1]
                redis.call('ZREM', key, evicted)
            end
        end

        redis.call('ZADD', key, expires, session)
        redis.call('EXPIRE', key, ttl)

        return evicted
        """

        evicted = self.redis.eval(
            script,
            1,
            key,
            session_key,
            now,
            expires_at,
            self.MAX_SESSIONS,
            settings.SESSION_COOKIE_AGE
        )

        if isinstance(evicted,bytes):
            evicted = evicted.decode()

        if evicted:
            from importlib import import_module

            SessionStore = import_module(
                settings.SESSION_ENGINE
            ).SessionStore
            
            SessionStore().delete(evicted)

        return evicted
    def get_active_session(self, user_id, session):
        key = self._key(int(user_id))
        now = int(time.time())

        print('result :', self.redis.zremrangebyscore(key, "-inf", now ))
        if self.redis.zscore(key, session) is not None:
            return True
        return False

    def remove_session(self, user_id, session_key):

        return self.redis.zrem(
            self._key(user_id),
            session_key
        )
    
    def remove_all_sessions(self, user_id):

        return self.redis.delete(
            self._key(user_id)
        )
    def check_connection(self):
        """ 
        a func for check connection redis 
        """
        try:
            return bool(self.redis.ping())
        except redis.exceptions.RedisError:
            return False 