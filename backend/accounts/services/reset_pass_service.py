import redis
from django.conf import settings

rd = redis.Redis(
    host=settings.REDIS_HOST,
    port=settings.REDIS_PORT,
    db=settings.REDIS_DB,
    username=settings.REDIS_USER,
    password=settings.REDIS_PASSWORD,
    decode_responses=True
)

def set_reset_password_token(user_id,token):
    """
    Set reset password link with 15 minutes expiration.
    """

    active_key = f'reset_password_active:{user_id}'

    old_token = rd.get(active_key)

    if old_token:
        rd.delete(f'reset_password_token:{old_token}')

    pipe = rd.pipeline()

    pipe.set(
        f'reset_password_token:{token}', user_id, ex=900)

    pipe.set(active_key, token, ex=900)

    pipe.execute()

    return True





def get_reset_password_user_id(token):

    user_id = rd.get(f'reset_password_token:{token}')
    print('user_id of redis: ', user_id, 'token : ', token)

    if not user_id:
        return None

    active_token = rd.get(f'reset_password_active:{user_id}')

    if active_token != token:
        return None

    return user_id


def get_time_token(user_id):
    token = rd.get(f'reset_password_active:{user_id}')

    if not token:
        return None

    
    time_expire = rd.ttl(f'reset_password_token:{token.encode()}')

    return time_expire



def delete_reset_password_token(user_id, token):

    rd.delete(
        f'reset_password_token:{token}',
        f'reset_password_active:{user_id}'
    )