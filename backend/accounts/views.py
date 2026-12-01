from django.shortcuts import render
from django.views import View
from django.views.generic import TemplateView, CreateView, FormView
from .forms import UserLoginForm, UserCreationForm
from .models import User
from django.urls import reverse_lazy, reverse
from django.contrib.auth import authenticate, login, logout
from django.contrib import messages
from django.http import JsonResponse
from random import randint
import secrets
# Create your views here.


def send_email(email):
    print(f'email: {email} sended successful! ')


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
            return super().form_valid(form)

        
        form.add_error(None, 'Invalid email or password')
        return super().form_invalid(form)
    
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
    
        user.verify_code = f'{secrets.randbelow(900000) + 100000}'
        user.save()
    
        send_email(email)

        return JsonResponse({
            "success" : True,
            "message": "Register successful. please verification your email."
        })
    
        # return super().form_valid(form)
    
    def form_invalid(self, form):
        print('hellooo invalid form')
        email = form.data.get('email')
        user = User.objects.filter(email=email).first()

        if user is None or user.is_active:
            return JsonResponse({
                "success" : False,
                "errors" : form.errors.get_json_data()
            },status=400)
        
        user.verify_code = f'{secrets.randbelow(900000) + 100000}'
        user.save()
    
        send_email(email)
        return JsonResponse({
                    "success" : True,
                    "message": "Register successful. please verification your email."
                })
        
    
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


        if str(user.verify_code) != code :
            return JsonResponse({
                "success":False,
                "message":"Invalid verification code."
            }, status=400)


        user.is_active = True
        user.verify_code = None
        user.save()
        print('oke shdod')
        login(request, user)# login auto before sign up
        print('**********')

        return JsonResponse({
            "success": True,
            "message": "Email verified successfully",
            'redirect_url': reverse('home')
        })


class LogoutView(View):
    """
    A class for logout users 
    """
    def get(self, request):
        logout(request)
        return render(request, 'home/home.html')
