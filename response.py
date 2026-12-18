from flask import jsonify

def success_response(data=None, message="Success", status_code=200):
    """
    Standardized success JSON response structure.
    """
    payload = {
        "success": True,
        "message": message,
        "data": data if data is not None else {}
    }
    return jsonify(payload), status_code

def error_response(message="An error occurred", status_code=400, details=None):
    """
    Standardized error JSON response structure.
    """
    payload = {
        "success": False,
        "message": message,
        "error": {
            "code": status_code,
            "details": details if details is not None else {}
        }
    }
    return jsonify(payload), status_code
