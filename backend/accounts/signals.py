from django.contrib.auth.signals import user_logged_in, user_logged_out
from django.dispatch import receiver



from .services.session_manager import SessionManager

@receiver(user_logged_in)
def register_session(sender, request,user, **kwargs ):

    session_key = request.session.session_key

    if not session_key:
        return

    manager = SessionManager()

    manager.register_session(user_id=user.id, session_key=session_key)

@receiver(user_logged_out)
def remove_session(sender, request, user, **kwargs):

    if not request or not user:
        return

    session_key = request.session.session_key

    if not session_key:
        return

    manager = SessionManager()

    manager.remove_session(user_id=user.id, session_key=session_key)


    