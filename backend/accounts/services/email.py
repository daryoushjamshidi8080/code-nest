from django.core.mail import send_mail
from django.conf import settings
from config import celery_app

@celery_app.task(name='send_otp_email', bind=True)
def send_otp_email(self,email, otp):
    print(f'email : {email} otp code : {otp}')

    subject = 'CodeNest - Email Verification'

    message = f"""
Hello,

Your verification code is:

{otp}

This code expires in 2 minutes.

CodeNest Team
"""
    print('otp result of email fuc: ', otp)
    result = send_mail(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[email],
        fail_silently=False
    )

    print('send_mail result: ', result)


    return result