import redis
from django.conf import settings
import secrets

rd = redis.Redis(
    host=settings.REDIS_HOST,
    port=settings.REDIS_PORT,
    db=settings.REDIS_DB,
    username=settings.REDIS_USER,
    password=settings.REDIS_PASSWORD,
    decode_responses=True
)

def generate_otp():
    """
    Generate a random 6-digit OTP.
    """
    return f'{secrets.randbelow(900000) + 100000}'



def set_otp(email):
    """
    Store the OTP in Redis with an expiration time.
    """
    otp = generate_otp()
    key = f'otp:{email}'
    result = rd.set(key, otp, ex=118, nx=True)  # Set expiration time in seconds
    
    if result :
        return otp
    
    return None  # Return None if the OTP could not be set (e.g., key already exists)


def verify_otp(email, otp):
    """
    verify the OTP for the given email.
    """
    key = f'otp:{email}'
    stored_otp = rd.get(key)

    if stored_otp is None:
        return False  # OTP has expired or does not exist

    if stored_otp == otp:
        rd.delete(key)  # Remove the OTP after successful verification
        return True

    return False


def get_otp(email):
    """
    Retrieve the OTP for the given email.
    """
    key = f'otp:{email}'
    return rd.get(key)


def check_connection():
    """
    Check the connection to the Redis server.
    """

    try:
        rd.ping()
        return True
    except redis.ConnectionError as e:
        return False, 'error : ', e



