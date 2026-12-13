from django.urls import path, include
from .views import LoginView, LogoutView, RegisterView, VerificationEmailView, ResendOTPView



urlpatterns = [
    path('login/', LoginView.as_view(), name='login'),
    path('register/', RegisterView.as_view(), name='register'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('verification-email/', VerificationEmailView.as_view(), name='verification_email'),
    path('resend-otp/', ResendOTPView.as_view(), name='resend_otp'),
]