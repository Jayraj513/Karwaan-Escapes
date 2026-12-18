import logging
from rest_framework.views import exception_handler

logger = logging.getLogger("karwaan.api")


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is not None:
        detail = response.data
        if isinstance(detail, dict) and "detail" in detail:
            message = str(detail["detail"])
        elif isinstance(detail, dict):
            first_key = next(iter(detail), None)
            first_val = detail[first_key] if first_key else None
            if isinstance(first_val, list) and first_val:
                message = f"{first_key}: {first_val[0]}"
            else:
                message = "Validation or request error."
        else:
            message = str(detail)

        response.data = {
            "error": message,
            "details": detail,
            "status_code": response.status_code,
        }
    else:
        logger.exception("Unhandled server exception", exc_info=exc)

    return response
