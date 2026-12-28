from django.urls import path, include
from .views import LoginView, LogoutView, RegisterView, VerificationEmailView, ResendOTPView, ForgetPassword, ResetPasswordConfirmView



urlpatterns = [
    path('login/', LoginView.as_view(), name='login'),
    path('register/', RegisterView.as_view(), name='register'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('verification-email/', VerificationEmailView.as_view(), name='verification_email'),
    path('resend-otp/', ResendOTPView.as_view(), name='resend_otp'),
    path('forgot-password/', ForgetPassword.as_view(), name='forgot_password'),
    path('reset-password/<str:token>/', ResetPasswordConfirmView.as_view(), name='reset_password')
]