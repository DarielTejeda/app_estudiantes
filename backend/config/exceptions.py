import logging
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status

logger = logging.getLogger('nexus_lms')

def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)

    if response is not None:
        custom_data = {
            "success": False,
            "status_code": response.status_code,
            "error_type": exc.__class__.__name__,
            "message": "Se produjo un error al procesar la solicitud.",
            "errors": response.data
        }
        
        if isinstance(response.data, dict) and "detail" in response.data:
            custom_data["message"] = str(response.data["detail"])
        elif isinstance(response.data, list) and len(response.data) > 0:
            custom_data["message"] = str(response.data[0])

        response.data = custom_data
    else:
        logger.error(f"Excepción no controlada: {str(exc)}", exc_info=True)
        return Response({
            "success": False,
            "status_code": status.HTTP_500_INTERNAL_SERVER_ERROR,
            "error_type": "InternalServerError",
            "message": "Ha ocurrido un error interno en el servidor. Por favor intente más tarde.",
            "errors": None
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    return response
