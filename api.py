import re
from flask import Blueprint, request
from utils.response import success_response, error_response
from services.email_service import EmailService

api_bp = Blueprint('api', __name__)

EMAIL_REGEX = re.compile(r'^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$')

@api_bp.route('/health', methods=['GET'])
def health_check():
    """
    Application health and service status endpoint.
    """
    smtp_configured, _ = EmailService.validate_config()
    return success_response(
        data={
            "status": "healthy",
            "version": "1.0.0",
            "services": {
                "gemini_ai": "ready",
                "github_api": "ready",
                "database": "configured",
                "smtp_email": "configured" if smtp_configured else "unconfigured"
            }
        },
        message="AI Portfolio Builder Backend API is running."
    )

@api_bp.route('/send-email/status', methods=['GET'])
@api_bp.route('/send-email/diagnostic', methods=['GET'])
def email_status():
    """
    Safe diagnostic endpoint that checks if real SMTP email credentials are configured.
    NEVER leaks passwords or secret keys.
    """
    diag = EmailService.get_safe_diagnostic()
    return success_response(
        data=diag,
        message="SMTP credentials ready." if diag["all_configured"] else diag["status_message"]
    )

@api_bp.route('/send-email', methods=['POST'])
def send_email():
    """
    Real SMTP Email Dispatcher for Portfolio Contact Forms.
    Dispatches an authentic email from configured SMTP credentials to the portfolio owner,
    with the visitor's address set as Reply-To.
    """
    # Accept either JSON or FormData
    data = request.get_json(silent=True)
    if not data and request.form:
        data = request.form.to_dict()
    if not data:
        return error_response(
            message="Invalid request body. Expected JSON with 'name', 'email', 'to', and 'message'.",
            status_code=400
        )

    # Extract fields
    sender_name = str(data.get('name', '')).strip()
    sender_email = str(data.get('email', '')).strip()
    recipient_email = str(data.get('to', '')).strip()
    subject = str(data.get('subject', '')).strip()
    message = str(data.get('message', '')).strip()

    # Field validations
    if not sender_name:
        return error_response(message="Please provide your name.", status_code=400)
    if len(sender_name) > 100:
        return error_response(message="Sender name cannot exceed 100 characters.", status_code=400)

    if not sender_email:
        return error_response(message="Please provide your email address.", status_code=400)
    if not EMAIL_REGEX.match(sender_email):
        return error_response(message="Please enter a valid sender email address.", status_code=400)

    if not recipient_email:
        return error_response(message="Recipient email address ('to') is required.", status_code=400)
    if not EMAIL_REGEX.match(recipient_email):
        return error_response(message="Recipient email address ('to') is invalid.", status_code=400)

    if not message:
        return error_response(message="Message content cannot be empty.", status_code=400)
    if len(message) < 5:
        return error_response(message="Message is too short. Please provide at least 5 characters.", status_code=400)
    if len(message) > 10000:
        return error_response(message="Message content exceeds 10,000 characters limit.", status_code=400)

    if not subject:
        subject = f"Portfolio Inquiry from {sender_name}"
    elif len(subject) > 200:
        subject = subject[:200]

    # Dispatch email via real SMTP service
    success, result_message = EmailService.send_contact_email(
        sender_name=sender_name,
        sender_email=sender_email,
        recipient_email=recipient_email,
        subject=subject,
        message_body=message
    )

    if not success:
        # Determine appropriate HTTP status code
        status_code = 400
        msg_lower = result_message.lower()
        if "authentication" in msg_lower or "credentials" in msg_lower:
            status_code = 401
        elif "connect" in msg_lower or "timed out" in msg_lower or "refused" in msg_lower:
            status_code = 502
        elif "not configured" in msg_lower:
            status_code = 503
        
        return error_response(
            message=result_message,
            status_code=status_code,
            details={"recipient": EmailService.mask_email(recipient_email)}
        )

    return success_response(
        message=result_message,
        data={
            "recipient": EmailService.mask_email(recipient_email),
            "sender": EmailService.mask_email(sender_email)
        },
        status_code=200
    )
