from django.forms import ModelForm
from django import forms
from .models import User



class UserLoginForm(forms.Form):
    """
     a form for login user
    """
    email = forms.EmailField()
    password = forms.CharField(widget=forms.PasswordInput) 


class UserCreationForm(ModelForm):
    """
    A form for creating new users. Includes all the required fields, plus a repeated password.
    """
    password1 = forms.CharField(label='Password', widget=forms.PasswordInput)
    password2 = forms.CharField(label='Password confirmation', widget=forms.PasswordInput)
    class Meta:
        model = User
        fields = ['email', 'first_name', 'last_name']
    def clean_password2(self):
        password1 = self.cleaned_data.get("password1")
        password2 = self.cleaned_data.get("password2")

        if not password1 or not password2:
            raise forms.ValidationError("Password fields cannot be empty.")
        if password1 != password2:
            raise forms.ValidationError("The two password fields didn't match.")

        return password2
    
    def save(self, commit=True):
        user = super().save(commit=False)
        user.set_password(self.cleaned_data["password1"])
        if commit:
            user.save()
        return user

class VerificationEmailFrom(forms.Form):
    """
    A class for verification Email
    """
    code = forms.CharField(max_length=6)

class ResetPassword(forms.Form):
    """
    a class for get Email
    """
    email = forms.EmailField()


class ForgetPasswordForm(forms.Form):
    """
    a class for getting email for resetpassword 
    """
    email = forms.EmailField()


class ResetPasswordForm(forms.Form):
    """
    a class for get new password and confirm password for forgot password
    """
    reset_password = forms.CharField(widget=forms.PasswordInput)
    confirm_reset_password = forms.CharField(widget=forms.PasswordInput)

    def clean_reset_password(self):
        password = self.cleaned_data.get('reset_password')
        print('clean_data :', password)

        if len(password) <8 :
            raise forms.ValidationError(
                'Password must be at least 8 characters.'
            )

        return password

    def clean(self):
        cleaned_data =  super().clean()
    
        print('clean data:',cleaned_data)
        reset_password = cleaned_data.get('reset_password')
        confirm_reset_password = cleaned_data.get('confirm_reset_password')
        print('reset_password:', reset_password, 'confirm_reset_password:',confirm_reset_password )

        if reset_password != confirm_reset_password:
                self.add_error(
                    'confirm_reset_password',
                    'The two password fields did not match.'
                )

        return cleaned_data