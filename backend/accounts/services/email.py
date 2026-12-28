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

    print('send Otp code result: ', result)


    return result


@celery_app.task(name='send_reset_password_link', bind=True)
def reset_password_email(self, email, link):
    """
    send email with celery 
    """
    subject = "Reset Password CodeNest"
    message = f"""
go to this link 


*** {link} ***

Create your new password after this is your password 

the link expire 15 minute so getting new link
"""

    result = send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[email],
            fail_silently=False
        )
    print('send reset password link result: ', result)
    
    return result