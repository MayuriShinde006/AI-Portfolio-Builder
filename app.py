import os
from pathlib import Path
from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

# Robustly load backend/.env relative to this file's directory with override=True
BASE_DIR = Path(__file__).resolve().parent
ENV_PATH = BASE_DIR / ".env"
if ENV_PATH.exists():
    load_dotenv(dotenv_path=ENV_PATH, override=True)
else:
    load_dotenv(override=True)

# Import route blueprints and services
from services.email_service import EmailService
from routes.api import api_bp
from routes.auth import auth_bp
from routes.portfolio import portfolio_bp
from routes.analysis import analysis_bp

def create_app():
    """
    Application factory for AI Portfolio Builder Flask backend.
    """
    app = Flask(__name__)

    # Configure application
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'default_secret_key_change_in_prod')
    app.config['JSON_SORT_KEYS'] = False

    # Configure Cross-Origin Resource Sharing (CORS)
    cors_env = os.getenv('CORS_ORIGINS', '')
    default_origins = [
        'http://localhost:3000',
        'http://127.0.0.1:3000',
        'http://localhost:3001',
        'http://127.0.0.1:3001',
        'http://localhost:5173',
        'http://127.0.0.1:5173',
    ]
    configured_origins = [o.strip() for o in cors_env.split(',') if o.strip()] if cors_env else []
    allowed_origins = list(set(default_origins + configured_origins))
    
    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": allowed_origins,
                "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
                "allow_headers": ["Content-Type", "Authorization", "X-Requested-With", "Accept", "Origin"],
            }
        },
        supports_credentials=True
    )

    # Register API blueprints
    app.register_blueprint(api_bp, url_prefix='/api')
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(portfolio_bp, url_prefix='/api/portfolio')
    app.register_blueprint(analysis_bp, url_prefix='/api/analysis')

    # Root route for server verification
    @app.route('/', methods=['GET'])
    def root():
        return jsonify({
            "name": "AI Portfolio Builder API",
            "status": "operational",
            "documentation": "/api/health"
        })

    # Error Handlers
    @app.errorhandler(404)
    def handle_not_found(error):
        return jsonify({
            "success": False,
            "message": "Resource not found",
            "error": {"code": 404}
        }), 404

    @app.errorhandler(500)
    def handle_server_error(error):
        return jsonify({
            "success": False,
            "message": "Internal server error occurred",
            "error": {"code": 500}
        }), 500

    return app

# Entry point
app = create_app()

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    debug = os.getenv('DEBUG', 'True').lower() in ('true', '1', 't')
    print(f"🚀 AI Portfolio Builder Backend starting on port {port}...")
    EmailService.check_and_log_startup_config()
    app.run(host='0.0.0.0', port=port, debug=debug)
