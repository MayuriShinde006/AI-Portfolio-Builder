from flask import Blueprint, request
from utils.response import success_response, error_response
from services.github_service import GitHubService
from services.resume_service import ResumeParserService

analysis_bp = Blueprint('analysis', __name__)
github_service = GitHubService()
resume_service = ResumeParserService()

@analysis_bp.route('/github', methods=['POST'])
def analyze_github():
    """
    Analyzes public repositories and languages for a GitHub user.
    """
    data = request.get_json() or {}
    username = data.get('username')
    if not username:
        return error_response("GitHub username is required", 400)

    repos = github_service.fetch_user_repositories(username)
    return success_response(
        data={"username": username, "repositories": repos, "count": len(repos)},
        message="GitHub repositories fetched and analyzed successfully"
    )

@analysis_bp.route('/linkedin', methods=['POST', 'OPTIONS'])
def analyze_linkedin():
    """
    Parses a public LinkedIn profile URL to extract vanity username and candidate name.
    """
    if request.method == 'OPTIONS':
        return success_response(message="Preflight OK")

    import re
    data = request.get_json() or {}
    url = (data.get('url') or "").strip()
    if not url:
        return error_response("LinkedIn URL is required", 400)

    # Extract vanity handle from linkedin.com/in/{handle}
    match = re.search(r'linkedin\.com/in/([a-zA-Z0-9\-_%]+)', url, re.I)
    username = match.group(1).rstrip('/') if match else ""
    
    derived_name = ""
    if username:
        words = re.split(r'[-_]', username)
        derived_name = " ".join(w for w in words if w.isalpha() and len(w) > 1).title()

    return success_response(
        data={
            "url": url,
            "username": username,
            "name": derived_name,
            "platform": "LinkedIn"
        },
        message="LinkedIn profile processed successfully"
    )

ALLOWED_RESUME_EXTENSIONS = {'pdf', 'docx'}
MAX_RESUME_FILE_SIZE = 10 * 1024 * 1024  # 10 MB

@analysis_bp.route('/resume', methods=['POST', 'OPTIONS'])
def analyze_resume():
    """
    Parses an uploaded resume file and extracts structured career metrics.
    Accepts only .pdf and .docx files up to 10MB via multipart/form-data.
    """
    if request.method == 'OPTIONS':
        return success_response(message="Preflight OK")

    origin = request.headers.get('Origin', 'unknown')
    content_type = request.content_type or 'unknown'
    print(f"📥 [Resume Upload Request] From Origin: {origin} | Content-Type: {content_type}")

    if 'file' not in request.files:
        print("❌ [Resume Upload Error] 'file' key not found in request.files.")
        return error_response("No resume file uploaded. Please select a PDF or DOCX file.", 400)

    file = request.files['file']
    if not file or not file.filename:
        print("❌ [Resume Upload Error] File or filename is empty.")
        return error_response("No file selected for upload.", 400)

    filename = file.filename
    ext = filename.rsplit('.', 1)[-1].lower() if '.' in filename else ''
    if ext not in ALLOWED_RESUME_EXTENSIONS:
        print(f"❌ [Resume Upload Error] Invalid extension: .{ext}")
        return error_response(
            f"Invalid file type '.{ext}'. Only PDF (.pdf) and Word (.docx) files are supported.",
            400
        )

    file_bytes = file.read()
    if len(file_bytes) > MAX_RESUME_FILE_SIZE:
        print(f"❌ [Resume Upload Error] File size {len(file_bytes)} exceeds 10MB limit.")
        return error_response("File size exceeds 10MB limit. Please upload a smaller file.", 400)

    if len(file_bytes) == 0:
        print("❌ [Resume Upload Error] File is empty (0 bytes).")
        return error_response("Uploaded resume file is empty.", 400)

    try:
        parsed = resume_service.parse_resume(file_bytes, filename)
        skills_count = len(parsed.get('skills', []))
        candidate = parsed.get('name') or 'Candidate'
        print(f"✅ [Resume Upload Success] Parsed '{filename}' for {candidate} ({skills_count} skills extracted)")
        return success_response(
            data=parsed,
            message=f"Resume '{filename}' parsed and analyzed successfully"
        )
    except Exception as exc:
        print(f"💥 [Resume Upload Exception] {str(exc)}")
        return error_response(f"Failed to parse resume: {str(exc)}", 500)


