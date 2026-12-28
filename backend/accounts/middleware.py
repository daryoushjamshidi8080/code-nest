from .services.session_manager import SessionManager
from django.contrib.auth import logout
from django.http import JsonResponse

class SessionMonitorMiddleware:
    def __init__(self, get_request):

        self.get_response = get_request

    def __call__(self, request):
        session_manager = SessionManager()

        #before view 
        if request.user.is_authenticated:

            session = request.session.session_key
            user_id = request.user.id

            result = session_manager.get_active_session(

                user_id=user_id, 
                session=session
            )
            
            if not result:
                logout(request)
                return JsonResponse({
                    "error": "invalid_session",
                    "message": "Session is invalid"
                },status=401)
            

        response = self.get_response(request)

        #after view 
        return response