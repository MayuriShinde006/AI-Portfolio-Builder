import os
import re
import socket
import smtplib
import logging
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.utils import formataddr
from typing import Tuple, Optional, Dict, Any, List
from pathlib import Path
from dotenv import load_dotenv

# Ensure backend/.env is loaded relative to backend directory with override=True
BASE_DIR = Path(__file__).resolve().parent.parent
ENV_FILE = BASE_DIR / ".env"
if ENV_FILE.exists():
    load_dotenv(dotenv_path=ENV_FILE, override=True)
else:
    load_dotenv(override=True)

# Configure logger for email service
logger = logging.getLogger("email_service")
if not logger.handlers:
    handler = logging.StreamHandler()
    formatter = logging.Formatter("[%(asctime)s] [%(levelname)s] [EmailService]: %(message)s")
    handler.setFormatter(formatter)
    logger.addHandler(handler)
logger.setLevel(logging.INFO)


class EmailService:
    """
    Real SMTP Email Service for AI Portfolio Builder.
    Sends authentic emails to portfolio owners when visitors submit the contact form.
    
    Architecture:
    - From: Authenticated SMTP account (MAIL_USERNAME)
    - To: Portfolio owner's email
    - Reply-To: Visitor's email (allows portfolio owner to reply directly to visitor)
    - Error Classification: Accurately classifies authentication, timeout, TLS, and configuration errors.
    - Security: Never logs passwords, API keys, or app passwords. Masks email addresses in logs.
    """

    PLACEHOLDER_USERNAMES = {"", "YOUR_OUTLOOK_EMAIL", "your-email@example.com", "your-email@outlook.com"}
    PLACEHOLDER_PASSWORDS = {"", "YOUR_OUTLOOK_PASSWORD_OR_APP_PASSWORD", "your-password-or-app-password"}

    @classmethod
    def reload_env(cls, force: bool = False):
        """Reloads backend/.env with override=True to capture any updates dynamically."""
        if not force and os.getenv("TESTING", "").lower() in ("true", "1"):
            return
        if ENV_FILE.exists():
            load_dotenv(dotenv_path=ENV_FILE, override=True)
        else:
            load_dotenv(override=True)

    @staticmethod
    def mask_email(email: str) -> str:
        """Masks an email address for safe logging (e.g. j***n@example.com)."""
        if not email or "@" not in email:
            return "***"
        parts = email.split("@")
        user = parts[0]
        domain = parts[1]
        if len(user) <= 2:
            masked_user = user[0] + "*"
        else:
            masked_user = user[0] + "*" * (len(user) - 2) + user[-1]
        return f"{masked_user}@{domain}"

    @staticmethod
    def sanitize_header(val: str) -> str:
        """Strips carriage returns and newlines to prevent email header injection."""
        if not val:
            return ""
        return re.sub(r"[\r\n]+", " ", str(val)).strip()

    @classmethod
    def get_smtp_config(cls) -> Dict[str, Any]:
        """Loads SMTP settings from environment variables, dynamically refreshing from .env."""
        cls.reload_env()
        server = os.getenv("MAIL_SERVER", "").strip()
        port_str = os.getenv("MAIL_PORT", "587").strip()
        try:
            port = int(port_str)
        except ValueError:
            port = 587

        username = os.getenv("MAIL_USERNAME", "").strip()
        password = os.getenv("MAIL_PASSWORD", "").strip()

        use_tls_env = os.getenv("MAIL_USE_TLS", "").strip().lower()
        use_ssl_env = os.getenv("MAIL_USE_SSL", "").strip().lower()

        # Defaults: port 465 is typically SSL; port 587/25 is typically TLS/STARTTLS
        if use_ssl_env in ("true", "1", "yes"):
            use_ssl = True
            use_tls = False
        elif use_tls_env in ("false", "0", "no"):
            use_tls = False
            use_ssl = False
        else:
            use_ssl = (port == 465)
            use_tls = not use_ssl

        default_sender = os.getenv("MAIL_DEFAULT_SENDER", "").strip() or "AI Portfolio Contact Form"

        return {
            "server": server,
            "port": port,
            "username": username,
            "password": password,
            "use_tls": use_tls,
            "use_ssl": use_ssl,
            "default_sender": default_sender
        }

    @classmethod
    def validate_config(cls) -> Tuple[bool, str]:
        """Checks if SMTP credentials are configured in the environment."""
        missing = cls.get_missing_config_keys()
        if missing:
            return False, f"Missing required email configuration in backend/.env: {', '.join(missing)}"
        return True, ""

    @classmethod
    def get_missing_config_keys(cls) -> List[str]:
        """Returns list of missing required environment variables."""
        config = cls.get_smtp_config()
        missing = []
        if not config["server"]:
            missing.append("MAIL_SERVER")
        if not config["username"] or config["username"] in cls.PLACEHOLDER_USERNAMES:
            missing.append("MAIL_USERNAME")
        if not config["password"] or config["password"] in cls.PLACEHOLDER_PASSWORDS:
            missing.append("MAIL_PASSWORD")
        return missing

    @classmethod
    def get_safe_diagnostic(cls) -> Dict[str, Any]:
        """
        Safe diagnostic reporting whether email configuration variables exist.
        NEVER returns passwords or secrets.
        """
        cls.reload_env()
        config = cls.get_smtp_config()
        is_configured, reason = cls.validate_config()
        missing = cls.get_missing_config_keys()

        return {
            "configured": is_configured,
            "server": config["server"] or None,
            "port": config["port"],
            "use_tls": config["use_tls"],
            "use_ssl": config["use_ssl"],
            "MAIL_USERNAME configured": bool(config["username"] and config["username"] not in cls.PLACEHOLDER_USERNAMES),
            "MAIL_PASSWORD configured": bool(config["password"] and config["password"] not in cls.PLACEHOLDER_PASSWORDS),
            "MAIL_SERVER configured": bool(config["server"]),
            "MAIL_SERVER": config["server"] or None,
            "MAIL_PORT": config["port"],
            "MAIL_USE_TLS": config["use_tls"],
            "MAIL_USE_SSL": config["use_ssl"],
            "MAIL_DEFAULT_SENDER": config["default_sender"],
            "authenticated_account": cls.mask_email(config["username"]) if config["username"] else None,
            "sender_account": cls.mask_email(config["username"]) if config["username"] else None,
            "all_configured": is_configured,
            "missing_keys": missing,
            "status_message": "SMTP credentials ready." if is_configured else reason,
            "backend_working_directory": str(Path.cwd()),
            "env_file_path": str(ENV_FILE),
            "env_file_exists": ENV_FILE.exists()
        }

    @classmethod
    def check_and_log_startup_config(cls) -> Dict[str, Any]:
        """
        Safe startup inspection that logs which required variables are set and which are missing.
        NEVER prints the password or secrets.
        """
        diag = cls.get_safe_diagnostic()
        config = cls.get_smtp_config()

        logger.info(
            f"SMTP Diagnostic: MAIL_USERNAME configured: {diag['MAIL_USERNAME configured']}, "
            f"MAIL_PASSWORD configured: {diag['MAIL_PASSWORD configured']}, "
            f"MAIL_SERVER configured: {diag['MAIL_SERVER configured']} ({diag['MAIL_SERVER']}:{diag['MAIL_PORT']}), "
            f"Env Path: {diag['env_file_path']} (exists={diag['env_file_exists']})"
        )

        if diag["all_configured"]:
            logger.info(
                f"✅ SMTP Email Service: Fully configured! Server={config['server']}:{config['port']}, "
                f"Account={cls.mask_email(config['username'])}, TLS={config['use_tls']}, SSL={config['use_ssl']}"
            )
        else:
            logger.warning(
                f"⚠️ SMTP Email Service: Not fully configured. Missing in backend/.env: {', '.join(diag['missing_keys'])}. "
                "The Send Mail feature will report missing configuration to users if triggered."
            )

        return diag

    @classmethod
    def send_contact_email(
        cls,
        sender_name: str,
        sender_email: str,
        recipient_email: str,
        subject: str,
        message_body: str
    ) -> Tuple[bool, str]:
        """
        Connects to the configured SMTP server and dispatches an authentic email.
        
        Returns:
            (True, "Message sent successfully.") on success.
            (False, "<Descriptive error message>") on failure.
        """
        # Validate configuration
        is_configured, config_err = cls.validate_config()
        if not is_configured:
            logger.error(f"Cannot send email: {config_err}")
            return False, f"Email sending is not configured on the server: {config_err}"

        config = cls.get_smtp_config()
        server_host = config["server"]
        server_port = config["port"]
        smtp_user = config["username"]
        smtp_pass = config["password"]
        use_tls = config["use_tls"]
        use_ssl = config["use_ssl"]

        # Proactively detect and advise if provider mismatch exists (e.g. @gmail.com on smtp.office365.com)
        if smtp_user.lower().endswith("@gmail.com") and "office365" in server_host.lower():
            err = (
                f"Configuration mismatch in backend/.env: MAIL_USERNAME is a Gmail address ('{cls.mask_email(smtp_user)}'), "
                "but MAIL_SERVER is set to 'smtp.office365.com' (Microsoft Outlook). "
                "For Gmail, set MAIL_SERVER=smtp.gmail.com in backend/.env. "
                "For Outlook, use your @outlook.com or @hotmail.com address."
            )
            logger.error(err)
            return False, err
        elif any(smtp_user.lower().endswith(d) for d in ("@outlook.com", "@hotmail.com", "@live.com")) and "gmail" in server_host.lower():
            err = (
                f"Configuration mismatch in backend/.env: MAIL_USERNAME is a Microsoft Outlook address ('{cls.mask_email(smtp_user)}'), "
                "but MAIL_SERVER is set to 'smtp.gmail.com'. "
                "For Outlook, set MAIL_SERVER=smtp.office365.com in backend/.env."
            )
            logger.error(err)
            return False, err

        # Sanitize inputs
        clean_name = cls.sanitize_header(sender_name)
        clean_sender_email = cls.sanitize_header(sender_email)
        clean_recipient_email = cls.sanitize_header(recipient_email)
        clean_subject = cls.sanitize_header(subject)

        if not clean_subject:
            clean_subject = f"New Portfolio Inquiry from {clean_name}"

        # Safe logging (Masked addresses, NO secrets)
        logger.info(
            f"Initiating email delivery: From={cls.mask_email(smtp_user)} "
            f"Reply-To={cls.mask_email(clean_sender_email)} To={cls.mask_email(clean_recipient_email)} "
            f"Server={server_host}:{server_port} (SSL={use_ssl}, TLS={use_tls})"
        )

        # Construct MIME Message
        msg = MIMEMultipart("alternative")
        msg["Subject"] = clean_subject

        # From header: uses MAIL_DEFAULT_SENDER as the display name, and MAIL_USERNAME as the actual authenticated email
        display_label = config.get("default_sender") or "AI Portfolio Contact Form"
        if "@" in display_label:
            display_label = "AI Portfolio Contact Form"
        from_display = f"{clean_name} via {display_label}"
        msg["From"] = formataddr((from_display, smtp_user))
        msg["To"] = clean_recipient_email
        msg["Reply-To"] = formataddr((clean_name, clean_sender_email))

        # Plain-text version
        text_content = f"""Hello,

You received a new inquiry from your AI Portfolio website:

Sender Name: {clean_name}
Sender Email: {clean_sender_email}
Subject: {clean_subject}

Message:
----------------------------------------
{message_body}
----------------------------------------

You can reply directly to this email to respond to {clean_name} ({clean_sender_email}).

--
Sent via AI Portfolio Builder
"""

        # Styled HTML version
        html_content = f"""<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0f172a; color: #f8fafc; margin: 0; padding: 20px; }}
    .card {{ max-width: 600px; margin: 0 auto; background-color: #1e293b; border: 1px solid #334155; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.3); }}
    .header {{ background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 24px; text-align: center; }}
    .header h2 {{ margin: 0; color: #ffffff; font-size: 20px; font-weight: 700; }}
    .body {{ padding: 28px; }}
    .meta-box {{ background-color: #0f172a; border: 1px solid #334155; border-radius: 12px; padding: 16px; margin-bottom: 20px; }}
    .meta-item {{ margin: 6px 0; font-size: 14px; color: #94a3b8; }}
    .meta-item strong {{ color: #e2e8f0; }}
    .message-box {{ background-color: #0f172a; border-left: 4px solid #6366f1; border-radius: 8px; padding: 18px; font-size: 15px; line-height: 1.6; color: #e2e8f0; white-space: pre-wrap; }}
    .footer {{ padding: 20px 28px; border-top: 1px solid #334155; text-align: center; font-size: 12px; color: #64748b; }}
    .reply-btn {{ display: inline-block; margin-top: 18px; padding: 10px 20px; background-color: #6366f1; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px; }}
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h2>📬 New Portfolio Contact Message</h2>
    </div>
    <div class="body">
      <div class="meta-box">
        <div class="meta-item"><strong>From:</strong> {clean_name}</div>
        <div class="meta-item"><strong>Email:</strong> <a href="mailto:{clean_sender_email}" style="color: #818cf8;">{clean_sender_email}</a></div>
        <div class="meta-item"><strong>Subject:</strong> {clean_subject}</div>
      </div>
      <p style="color: #94a3b8; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px; font-weight: 600;">Message Content:</p>
      <div class="message-box">{message_body}</div>
      <div style="text-align: center;">
        <a href="mailto:{clean_sender_email}?subject=Re:%20{clean_subject}" class="reply-btn">Reply to {clean_name} &rarr;</a>
      </div>
    </div>
    <div class="footer">
      This message was sent via the <strong>AI Portfolio Builder</strong> contact form.<br>
      Replying to this email sends directly to {clean_sender_email}.
    </div>
  </div>
</body>
</html>
"""

        msg.attach(MIMEText(text_content, "plain", "utf-8"))
        msg.attach(MIMEText(html_content, "html", "utf-8"))

        # Connect and send via SMTP
        server = None
        try:
            timeout_seconds = 15
            if use_ssl:
                logger.info(f"Connecting to SMTP SSL {server_host}:{server_port}...")
                server = smtplib.SMTP_SSL(server_host, server_port, timeout=timeout_seconds)
            else:
                logger.info(f"Connecting to SMTP {server_host}:{server_port}...")
                server = smtplib.SMTP(server_host, server_port, timeout=timeout_seconds)

            server.ehlo()

            if use_tls and not use_ssl:
                logger.info("Initiating STARTTLS encryption...")
                server.starttls()
                server.ehlo()

            logger.info("Authenticating with SMTP server...")
            server.login(smtp_user, smtp_pass)

            logger.info(f"Sending message to recipient {cls.mask_email(clean_recipient_email)}...")
            server.sendmail(smtp_user, [clean_recipient_email], msg.as_string())

            logger.info("✅ SMTP provider accepted email for delivery successfully.")
            return True, "Message sent successfully."

        except smtplib.SMTPAuthenticationError as auth_err:
            logger.error(f"SMTP Authentication Error ({server_host}): {auth_err}")
            raw_err = str(auth_err.smtp_error.decode('utf-8', errors='ignore') if hasattr(auth_err, 'smtp_error') else str(auth_err))
            
            # Outlook / Office 365 specific classification
            if "office365" in server_host.lower() or "outlook" in server_host.lower():
                if "535 5.7.139" in raw_err or "disabled" in raw_err.lower():
                    return False, (
                        "SMTP authentication failed: SMTP AUTH is disabled for this Microsoft 365 tenant or user mailbox. "
                        "A Microsoft 365 Administrator must enable 'Authenticated SMTP' for your mailbox in the Microsoft 365 Admin Center (Users > Active Users > Mail > Manage email apps > Authenticated SMTP)."
                    )
                elif "535 5.7.3" in raw_err:
                    return False, (
                        "SMTP authentication failed for Microsoft account (535 5.7.3). "
                        "If Multi-Factor Authentication (MFA) is enabled, Microsoft requires an App Password (not your regular account password). "
                        "Generate an App Password at https://account.live.com/proofs/manage/additional under 'App passwords'."
                    )
                return False, (
                    f"SMTP authentication failed for Outlook/Office365 ({raw_err}). "
                    "Ensure SMTP AUTH is enabled for your mailbox or use an App Password if Multi-Factor Authentication is active."
                )
            elif "gmail" in server_host.lower():
                return False, (
                    "SMTP authentication failed for Gmail. "
                    "Google requires a 16-character App Password (not your standard Google account password). "
                    "Generate an App Password at https://myaccount.google.com/apppasswords."
                )
            return False, f"SMTP authentication failed: {raw_err}. Check username and password."

        except (smtplib.SMTPConnectError, socket.timeout, ConnectionRefusedError, TimeoutError) as conn_err:
            logger.error(f"SMTP Connection Failed ({server_host}:{server_port}): {conn_err}")
            return False, f"Unable to connect to email server at {server_host}:{server_port}. Connection timed out or server refused connection."

        except smtplib.SMTPServerDisconnected as disc_err:
            logger.error(f"SMTP Server Disconnected: {disc_err}")
            return False, f"SMTP server at {server_host}:{server_port} unexpectedly closed the connection. Check TLS/SSL port configuration."

        except smtplib.SMTPRecipientsRefused as rec_err:
            logger.error(f"SMTP Recipient Refused ({cls.mask_email(clean_recipient_email)}): {rec_err}")
            return False, f"The email server rejected recipient address '{clean_recipient_email}'. Please check the recipient address."

        except smtplib.SMTPSenderRefused as send_err:
            logger.error(f"SMTP Sender Refused: {send_err}")
            return False, f"SMTP server rejected sender '{cls.mask_email(smtp_user)}'. Verify MAIL_USERNAME permissions."

        except smtplib.SMTPDataError as data_err:
            logger.error(f"SMTP Data Error: {data_err}")
            return False, f"Email server rejected the message payload: {str(data_err)}"

        except smtplib.SMTPException as smtp_err:
            logger.error(f"SMTP General Error: {smtp_err}")
            return False, f"SMTP delivery failure: {str(smtp_err)}"

        except Exception as ex:
            logger.error(f"Unexpected error during email transmission: {ex}")
            return False, f"Failed to send email: {str(ex)}"

        finally:
            if server:
                try:
                    server.quit()
                except Exception:
                    pass
