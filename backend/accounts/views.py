from django.shortcuts import render
from django.views import View
from django.views.generic import FormView
from .forms import UserLoginForm, UserCreationForm, ResetPasswordForm, ForgetPasswordForm
from .models import User
from django.urls import reverse_lazy, reverse
from django.contrib.auth import authenticate, login, logout
from django.contrib import messages
from django.http import JsonResponse
from .services.email import send_otp_email, reset_password_email
from .services.otp import set_otp, verify_otp
from .services.reset_pass_service import set_reset_password_token, get_time_token, get_reset_password_user_id, delete_reset_password_token
from secrets import token_urlsafe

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
                "message": 'login successfully',
                'redirect_url': reverse('home')
            },status=200)

        
        form.add_error(None, 'Invalid email or password')
        # return super().form_invalid(form)
        return JsonResponse({
            'status': False,
            "message": form.errors.get_json_data()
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
        request.session['user_name'] = 'daruoush'
        print('session : ',request.session.session_key)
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


class ForgetPassword(View):
    def post(self, request):
        form =ForgetPasswordForm(request.POST)

        if not form.is_valid():
            return JsonResponse({
                'success': False,
                'errors': form.errors.get_json_data()
            }, status=400)


        email = form.cleaned_data['email'].strip().lower()

        user = User.objects.filter(
            email=email,
            is_active=True
        ).first()

        if user is None:
            return JsonResponse({
                'success' : True,
                'message': 'If the account exists, a reset email will be sent.'
            },status=200)


        time_expire = get_time_token(user.pk)

        if not time_expire is None and int(time_expire) > 300 :
            return JsonResponse({
                'success' :True ,
                'message' : f'Submit the request in {int(time_expire) - 300} seconds.'
            })
        

        token = token_urlsafe(32)
        
        set_reset_password_token(user.pk, token)


        path = reverse(
            'reset_password',
            kwargs={'token': token}
        )

        link = request.build_absolute_uri(path)

        reset_password_email.delay(email,link)

        return JsonResponse({
            'success': True,
            'message': 'If the account exists, a reset email will be sent.'
        }, status=200)


class ResetPasswordConfirmView(View):
    """
    a class for reset password
    """
    def get(self, request, token):
        """
        get token and evaluate token and rendering rest password page
        """
        user_id = get_reset_password_user_id(token)

        print('user_id ', user_id)
        if user_id is None :
            return JsonResponse({
                'success':False,
                "message": 'The token is invalid. please get new link 3'
            })

        user = User.objects.filter(pk=user_id).first()

        if user is None:
            return JsonResponse({
                'success':False,
                "message": 'The token is invalid. please get new link 4'
            })

        return render(request,'accounts/reset_pass.html')

    def post(self, request, token):
        """
        get token and evaluate token and get new password and change user password 
        """
        user_id = get_reset_password_user_id(token)


        if user_id is None :
            return JsonResponse({
                'success':False,
                "message": 'The token is invalid. please get new link 1 '
            })

        user = User.objects.filter(pk=user_id).first()

        if user is None:
            return JsonResponse({
                'success':False,
                "message": 'The token is invalid. please get new link 2 '
            })

    
        form = ResetPasswordForm(request.POST)

        print('****')

        if form.is_valid():
            print('------')
            password = form.cleaned_data.get('password')
            user.set_password(password)
            user.save()
            login(request, user)
            messages.success(request,'change password is successfully')
            delete_reset_password_token(token, user_id)
            return JsonResponse({
                'success' : True,
                'message': 'change password is successfully',
                'redirect_url': reverse('home')
            }, status=200)
        print('form error: ', form.errors.get_json_data())

        return JsonResponse({
            'success': False,
            'message': form.errors.get_json_data()
        }, status=400)

