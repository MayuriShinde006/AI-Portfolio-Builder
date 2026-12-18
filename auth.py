from flask import Blueprint, request
from utils.response import success_response, error_response

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    """
    User registration endpoint stub.
    """
    data = request.get_json() or {}
    email = data.get('email')
    if not email:
        return error_response("Email is required", 400)

    return success_response(
        data={"user_id": 1, "email": email, "name": data.get("name", "Developer")},
        message="User registered successfully"
    )

@auth_bp.route('/login', methods=['POST'])
def login():
    """
    User login endpoint stub.
    """
    data = request.get_json() or {}
    email = data.get('email')
    if not email:
        return error_response("Email is required", 400)

    return success_response(
        data={"token": "mock-jwt-token-ai-portfolio-builder", "email": email},
        message="Login successful"
    )
