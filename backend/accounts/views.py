from django.shortcuts import render
from django.views import View
from django.views.generic import FormView
from .forms import UserLoginForm, UserCreationForm
from .models import User
from django.urls import reverse_lazy, reverse
from django.contrib.auth import authenticate, login, logout
from django.contrib import messages
from django.http import JsonResponse
from .services.email import send_otp_email
from .services.otp import set_otp, verify_otp





class LoginView(FormView):
    """
    A class for login users 
    """
    template_name = 'accounts/login.html'
    form_class = UserLoginForm
    success_url = reverse_lazy('home')

    def form_valid(self, form):
        email = form.cleaned_data.get('email')
        password = form.cleaned_data.get('password')
        
        user = authenticate(
            self.request,
            username = email,
            password = password
        )

        if user is not None:
            login(self.request, user)
            messages.success(self.request, 'You have successfully logged in.')
            # return super().form_valid(form)
            return JsonResponse({
                'status': True,
                "messages": 'login successfully',
                'redirect_url': reverse('home')
            },status=200)

        
        form.add_error(None, 'Invalid email or password')
        # return super().form_invalid(form)
        return JsonResponse({
            'status': False,
            "messages": form.errors.get_json_data()
        },status=401)
    
    def get(self, request, *args, **kwargs):
        print('Login page openedP: ',request.POST.get('first_name'))
        return super().get(request, *args, **kwargs)


class RegisterView(FormView):
    '''
    a class display register template
    '''
    template_name = 'accounts/register.html'
    form_class = UserCreationForm
    success_url = reverse_lazy('home')

    def form_valid(self, form):
        email = form.cleaned_data['email']
        user = form.save(commit = False)
        user.is_active = False
    
        user.save()
    
        otp = set_otp(email)

        if otp is None:
            return JsonResponse({
                "success" : False,
                "message": "Failed to generate OTP. Please try again later."
            }, status=429)

        send_otp_email.delay(email, otp)

        return JsonResponse({
            "success" : True,
            "message": "Register successful. please verification your email."
        },status=200)
        # return super().form_valid(form)
    
    def form_invalid(self, form):


        email = form.data.get('email')
        user = User.objects.filter(email=email).first()

        if user is None or user.is_active:
            return JsonResponse({
                "success" : False,
                "errors" : form.errors.get_json_data()
            },status=400)
    
        otp = set_otp(email)
        
        if otp is None:
            return JsonResponse({
                "success" : False,
                "message": "Failed to generate OTP. Please try again later."
            }, status=429)

        send_otp_email.delay(email, otp)

        return JsonResponse({
            "success" : True,
            "message": "Register successful. please verification your email."
            },status=200)
        
    
        # print("User invalid Error: ", form.errors)
        # return super().form_invalid(form)


class VerificationEmailView(View):
    """
    a class for get code email 
    """
    def post(self, request):
        code = request.POST.get('code')
        email = request.POST.get('email')
        user = User.objects.filter(email=email).first()

        if user is None:
            return JsonResponse({
                "success":False,
                "message": "User not found."
            }, status=404)

        if not verify_otp(email, code):
            return JsonResponse({
                "success":False,
                "message":"Invalid verification code."
            }, status=400)


        user.is_active = True

        user.save()

        login(request, user)# login auto before sign up


        return JsonResponse({
            "success": True,
            "message": "Email verified successfully",
            'redirect_url': reverse('home')
        }, status=200)


class LogoutView(View):
    """
    A class for logout users 
    """
    def get(self, request):
        logout(request)
        return render(request, 'home/home.html')


class ResendOTPView(View):
    """
    A class for resend OTP to user email
    """
    def post(self, request):
        email = request.POST.get('email')
        user = User.objects.filter(email=email).first()

        if user is None:
            return JsonResponse({
                "success":False,
                "message": "User not found."
            }, status=404)

        otp = set_otp(email)

        if otp is None:
            return JsonResponse({
                "success" : False,
                "message": "Failed to generate OTP. Please try again later."
            }, status=429)


        send_otp_email.delay(email, otp)

        return JsonResponse({
            "success" : True,
            "message": "OTP resent successfully. Please check your email."
        },status=200)
