import json
import os
import smtplib
import threading
import time
import urllib.request
import urllib.error
from services.email_service import EmailService

def test_email_sanitization_and_masking():
    print("\n--- TEST 1: Sanitization & Safe Masking ---")
    assert EmailService.mask_email("johndoe@example.com") == "j*****e@example.com"
    assert EmailService.mask_email("a@b.com") == "a*@b.com"
    assert EmailService.mask_email("alex@company.org") == "a**x@company.org"
    assert EmailService.mask_email("") == "***"

    # Header injection test
    dirty = "Opportunity Inquiry\r\nBcc: hacker@bad.com\r\nSubject: Injected"
    clean = EmailService.sanitize_header(dirty)
    assert "\r" not in clean and "\n" not in clean
    print("   [PASS] Masking and header injection sanitization verified.")


def test_api_validation():
    print("\n--- TEST 2: /api/send-email Input Validation ---")
    base_url = "http://127.0.0.1:5000/api/send-email"

    # 1. Missing name
    req = urllib.request.Request(
        base_url,
        data=json.dumps({"email": "valid@example.com", "to": "owner@example.com", "message": "Valid test message"}).encode('utf-8'),
        headers={"Content-Type": "application/json"}
    )
    try:
        urllib.request.urlopen(req)
        assert False, "Should have failed with missing name"
    except urllib.error.HTTPError as e:
        assert e.code == 400
        body = json.loads(e.read().decode('utf-8'))
        assert body["success"] is False
        assert "name" in body["message"].lower()
    print("   [PASS] Rejects missing name.")

    # 2. Invalid sender email
    req = urllib.request.Request(
        base_url,
        data=json.dumps({"name": "Tester", "email": "not-an-email", "to": "owner@example.com", "message": "Valid test message"}).encode('utf-8'),
        headers={"Content-Type": "application/json"}
    )
    try:
        urllib.request.urlopen(req)
        assert False, "Should have failed with invalid sender email"
    except urllib.error.HTTPError as e:
        assert e.code == 400
        body = json.loads(e.read().decode('utf-8'))
        assert body["success"] is False
        assert "valid sender email" in body["message"].lower()
    print("   [PASS] Rejects malformed sender email.")

    # 3. Invalid recipient email
    req = urllib.request.Request(
        base_url,
        data=json.dumps({"name": "Tester", "email": "visitor@example.com", "to": "invalid_recipient", "message": "Valid test message"}).encode('utf-8'),
        headers={"Content-Type": "application/json"}
    )
    try:
        urllib.request.urlopen(req)
        assert False, "Should have failed with invalid recipient email"
    except urllib.error.HTTPError as e:
        assert e.code == 400
        body = json.loads(e.read().decode('utf-8'))
        assert body["success"] is False
        assert "recipient email" in body["message"].lower()
    print("   [PASS] Rejects malformed recipient email.")

    # 4. Message too short
    req = urllib.request.Request(
        base_url,
        data=json.dumps({"name": "Tester", "email": "visitor@example.com", "to": "owner@example.com", "message": "hi"}).encode('utf-8'),
        headers={"Content-Type": "application/json"}
    )
    try:
        urllib.request.urlopen(req)
        assert False, "Should have failed with short message"
    except urllib.error.HTTPError as e:
        assert e.code == 400
        body = json.loads(e.read().decode('utf-8'))
        assert body["success"] is False
        assert "too short" in body["message"].lower()
    print("   [PASS] Rejects too short message.")


def test_status_endpoint():
    print("\n--- TEST 3: /api/send-email/status Endpoint ---")
    req = urllib.request.Request("http://127.0.0.1:5000/api/send-email/status")
    with urllib.request.urlopen(req) as resp:
        res = json.loads(resp.read().decode('utf-8'))
    assert res["success"] is True
    data = res["data"]
    assert "configured" in data
    assert "server" in data
    assert "password" not in data, "CRITICAL LEAK: 'password' key found in status endpoint response!"
    assert "mail_password" not in data, "CRITICAL LEAK: 'mail_password' key found in status endpoint response!"
    print(f"   [PASS] Status endpoint verified safely. Server: {data['server']}:{data['port']}, Configured: {data['configured']}")


def test_unconfigured_smtp_rejection():
    print("\n--- TEST 4: Non-Configured SMTP Safe Error Reporting ---")
    # If MAIL_USERNAME is not filled in .env, attempting to send must return 503 error, NEVER fake success
    is_conf, _ = EmailService.validate_config()
    if not is_conf:
        req = urllib.request.Request(
            "http://127.0.0.1:5000/api/send-email",
            data=json.dumps({
                "name": "Alex Carter",
                "email": "alex.carter@example.com",
                "to": "portfolio.owner@example.com",
                "subject": "Testing Email Delivery",
                "message": "Hello, this is a test inquiry message."
            }).encode('utf-8'),
            headers={"Content-Type": "application/json"}
        )
        try:
            urllib.request.urlopen(req)
            assert False, "CRITICAL ERROR: API returned fake success when SMTP credentials were not configured!"
        except urllib.error.HTTPError as e:
            body = json.loads(e.read().decode('utf-8'))
            assert body["success"] is False
            assert "not configured" in body["message"].lower()
            print(f"   [PASS] Correctly returned error without fake success: '{body['message']}'")
    else:
        print("   [INFO] Real SMTP credentials already present in .env, skipping unconfigured test.")


def test_mock_smtp_end_to_end_delivery():
    print("\n--- TEST 5: Real SMTP Protocol End-to-End Delivery Simulation ---")
    # Spin up a lightweight in-memory socket server that speaks RFC 5321 SMTP protocol
    import socket

    received_envelope = {}
    received_data = []
    stop_server = threading.Event()

    server_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    server_socket.bind(('127.0.0.1', 0))
    port = server_socket.getsockname()[1]
    server_socket.listen(1)
    server_socket.settimeout(10.0)

    def run_mock_smtp():
        try:
            conn, _ = server_socket.accept()
            conn.settimeout(10.0)
            rfile = conn.makefile('rb')
            wfile = conn.makefile('wb')

            wfile.write(b"220 127.0.0.1 Mock SMTP Service Ready\r\n")
            wfile.flush()

            in_data = False
            got_user = False
            got_pass = False

            while not stop_server.is_set():
                raw_line = rfile.readline()
                if not raw_line:
                    break
                cmd = raw_line.decode('utf-8', errors='ignore').rstrip('\r\n')

                if in_data:
                    received_data.append(cmd)
                    if cmd == ".":
                        in_data = False
                        wfile.write(b"250 2.0.0 Ok: queued as MOCK12345\r\n")
                        wfile.flush()
                    continue

                upper_cmd = cmd.upper()
                if upper_cmd.startswith("EHLO") or upper_cmd.startswith("HELO"):
                    wfile.write(b"250-127.0.0.1\r\n250-AUTH LOGIN PLAIN\r\n250 8BITMIME\r\n")
                    wfile.flush()
                elif upper_cmd.startswith("AUTH LOGIN"):
                    wfile.write(b"334 VXNlcm5hbWU6\r\n")  # Base64 "Username:"
                    wfile.flush()
                elif upper_cmd.startswith("AUTH PLAIN"):
                    wfile.write(b"235 2.7.0 Authentication successful\r\n")
                    wfile.flush()
                elif upper_cmd.startswith("MAIL FROM:"):
                    received_envelope["mail_from"] = cmd
                    wfile.write(b"250 2.1.0 Sender Ok\r\n")
                    wfile.flush()
                elif upper_cmd.startswith("RCPT TO:"):
                    received_envelope["rcpt_to"] = cmd
                    wfile.write(b"250 2.1.5 Recipient Ok\r\n")
                    wfile.flush()
                elif upper_cmd == "DATA":
                    in_data = True
                    wfile.write(b"354 End data with <CR><LF>.<CR><LF>\r\n")
                    wfile.flush()
                elif upper_cmd == "QUIT":
                    wfile.write(b"221 2.0.0 Bye\r\n")
                    wfile.flush()
                    break
                else:
                    if not got_user:
                        got_user = True
                        wfile.write(b"334 UGFzc3dvcmQ6\r\n")  # Base64 "Password:"
                        wfile.flush()
                    elif not got_pass:
                        got_pass = True
                        wfile.write(b"235 2.7.0 Authentication successful\r\n")
                        wfile.flush()
                    else:
                        wfile.write(b"250 Ok\r\n")
                        wfile.flush()
            conn.close()
        except Exception:
            pass
        finally:
            server_socket.close()

    th = threading.Thread(target=run_mock_smtp, daemon=True)
    th.start()

    time.sleep(0.1)

    # Temporarily override environment variables to target our local test SMTP server
    orig_server = os.environ.get("MAIL_SERVER")
    orig_port = os.environ.get("MAIL_PORT")
    orig_user = os.environ.get("MAIL_USERNAME")
    orig_pass = os.environ.get("MAIL_PASSWORD")
    orig_tls = os.environ.get("MAIL_USE_TLS")
    orig_ssl = os.environ.get("MAIL_USE_SSL")

    try:
        os.environ["TESTING"] = "true"
        os.environ["MAIL_SERVER"] = "127.0.0.1"
        os.environ["MAIL_PORT"] = str(port)
        os.environ["MAIL_USERNAME"] = "smtp-system@portfolio-builder.com"
        os.environ["MAIL_PASSWORD"] = "test-secret-password"
        os.environ["MAIL_USE_TLS"] = "false"
        os.environ["MAIL_USE_SSL"] = "false"

        # Call EmailService directly to send message
        success, msg = EmailService.send_contact_email(
            sender_name="Jonathan Reed",
            sender_email="jonathan@visitor-company.com",
            recipient_email="candidate.developer@gmail.com",
            subject="Senior AI Engineer Position Inquiry",
            message_body="Hi Alex, we were really impressed by your portfolio and would like to discuss a leadership role."
        )

        assert success is True, f"Mock SMTP delivery failed: {msg}"
        assert msg == "Message sent successfully."
        print(f"   [PASS] EmailService acknowledged receipt: '{msg}'")

        # Verify envelope & RFC headers
        th.join(timeout=2.0)
        import email as pyemail
        full_email_text = "\n".join(received_data)
        parsed_email = pyemail.message_from_string(full_email_text)

        # 1. From must be configured SMTP user (NOT visitor) to prevent spoofing
        assert "smtp-system@portfolio-builder.com" in received_envelope["mail_from"]
        # 2. To must be candidate developer
        assert "candidate.developer@gmail.com" in received_envelope["rcpt_to"]
        # 3. Reply-To must be visitor's email
        assert "Jonathan Reed" in parsed_email["Reply-To"]
        assert "jonathan@visitor-company.com" in parsed_email["Reply-To"]
        # 4. Subject preserved
        assert parsed_email["Subject"] == "Senior AI Engineer Position Inquiry"
        
        # 5. Decode MIME payload and verify message body
        decoded_payloads = []
        for part in parsed_email.walk():
            if not part.is_multipart():
                payload_bytes = part.get_payload(decode=True)
                if payload_bytes:
                    decoded_payloads.append(payload_bytes.decode('utf-8', errors='ignore'))
        combined_body = "\n".join(decoded_payloads)
        assert "leadership role" in combined_body
        print("   [PASS] Envelope, From, To, Reply-To, and decoded MIME body payload verified 100% correctly.")

    finally:
        # Restore environment
        os.environ.pop("TESTING", None)
        if orig_server is not None: os.environ["MAIL_SERVER"] = orig_server
        else: os.environ.pop("MAIL_SERVER", None)
        if orig_port is not None: os.environ["MAIL_PORT"] = orig_port
        else: os.environ.pop("MAIL_PORT", None)
        if orig_user is not None: os.environ["MAIL_USERNAME"] = orig_user
        else: os.environ.pop("MAIL_USERNAME", None)
        if orig_pass is not None: os.environ["MAIL_PASSWORD"] = orig_pass
        else: os.environ.pop("MAIL_PASSWORD", None)
        if orig_tls is not None: os.environ["MAIL_USE_TLS"] = orig_tls
        else: os.environ.pop("MAIL_USE_TLS", None)
        if orig_ssl is not None: os.environ["MAIL_USE_SSL"] = orig_ssl
        else: os.environ.pop("MAIL_USE_SSL", None)


def test_flask_error_propagation():
    print("\n--- TEST 6: Flask API Error Propagation ---")
    # Verify that when mail server is unavailable or rejected, Flask returns HTTP error with success=False
    req = urllib.request.Request(
        "http://127.0.0.1:5000/api/send-email",
        data=json.dumps({
            "name": "Sarah Connor",
            "email": "sarah@cyberdyne.com",
            "to": "dev@portfolio.internal",
            "subject": "System Verification",
            "message": "Testing delivery error handling."
        }).encode('utf-8'),
        headers={"Content-Type": "application/json"}
    )
    try:
        resp = urllib.request.urlopen(req)
        assert False, "Should not return 200 without configured credentials"
    except urllib.error.HTTPError as e:
        assert e.code in (400, 401, 502, 503)
        body = json.loads(e.read().decode('utf-8'))
        assert body["success"] is False
        assert "message" in body
        print(f"   [PASS] Flask returned HTTP {e.code} with descriptive error: '{body['message']}'")


if __name__ == '__main__':
    print("==================================================")
    print("RUNNING REAL SMTP EMAIL FUNCTIONALITY TEST SUITE")
    print("==================================================")
    test_email_sanitization_and_masking()
    test_api_validation()
    test_status_endpoint()
    test_unconfigured_smtp_rejection()
    test_mock_smtp_end_to_end_delivery()
    test_flask_error_propagation()
    print("\n==================================================")
    print("ALL EMAIL FUNCTIONALITY TESTS PASSED SUCCESSFULLY!")
    print("==================================================")
