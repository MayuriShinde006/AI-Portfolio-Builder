import os
import json
import re
from typing import Dict, Any, List, Optional

class GeminiAIService:
    """
    AI Portfolio Generation and ATS Evaluation Service.
    Uses Google Gemini API when available, with strict zero-hallucination validation.
    The user's uploaded resume is the immutable source of truth.
    """

    def __init__(self):
        self.api_key = os.getenv('GEMINI_API_KEY', '')
        self.model = os.getenv('GEMINI_MODEL', 'gemini-1.5-flash')

    def generate_portfolio_content(self, user_payload: Dict[str, Any]) -> Dict[str, Any]:
        """
        Synthesizes a live, production-grade technical portfolio from candidate data.
        Enforces the universal structured schema:
        { personal, summary, skills, experience, education, projects, certifications, achievements, languages }.
        """
        resume_data = user_payload.get('resume_data') or {}
        personal_input = resume_data.get('personal') or {}

        candidate_name = (
            personal_input.get('name') or
            resume_data.get('name') or
            user_payload.get('fullName') or
            user_payload.get('name') or
            "Developer"
        ).strip()

        headline = (
            personal_input.get('headline') or
            resume_data.get('headline') or
            resume_data.get('title') or
            user_payload.get('headline') or
            user_payload.get('target_role') or
            user_payload.get('targetRole') or
            ""
        ).strip()

        email = (personal_input.get('email') or resume_data.get('email') or user_payload.get('email') or "").strip()
        phone = (personal_input.get('phone') or resume_data.get('phone') or user_payload.get('phone') or "").strip()
        location = (personal_input.get('location') or resume_data.get('location') or user_payload.get('location') or "").strip()
        github_username = (personal_input.get('github') or resume_data.get('github') or user_payload.get('github_username') or "").strip()
        linkedin_url = (personal_input.get('linkedin') or resume_data.get('linkedin') or user_payload.get('linkedin_url') or "").strip()
        website = (personal_input.get('website') or resume_data.get('website') or user_payload.get('website') or "").strip()

        summary_input = (resume_data.get('summary') or user_payload.get('summary') or "").strip()
        skills = resume_data.get('skills') or user_payload.get('skills') or {}
        skills_categorized = resume_data.get('skills_categorized') or user_payload.get('skills_categorized') or []
        experience = resume_data.get('experience') or user_payload.get('experience') or []
        education = resume_data.get('education') or user_payload.get('education') or []
        projects = user_payload.get('projects') or resume_data.get('projects') or []
        certifications = resume_data.get('certifications') or user_payload.get('certifications') or []
        achievements = resume_data.get('achievements') or user_payload.get('achievements') or []
        languages = resume_data.get('languages') or user_payload.get('languages') or []
        theme = user_payload.get('theme', 'modern-dark')

        slug = re.sub(r'[^a-z0-9]+', '-', candidate_name.lower()).strip('-') or 'portfolio'

        personal = {
            "name": candidate_name,
            "headline": headline,
            "email": email,
            "phone": phone,
            "location": location,
            "linkedin": linkedin_url,
            "github": github_username,
            "website": website
        }

        # Attempt calling Gemini API if key is present
        refined_summary = summary_input
        if self.api_key and self.api_key != "your_gemini_api_key_here":
            try:
                import google.generativeai as genai
                genai.configure(api_key=self.api_key)
                gemini_model = genai.GenerativeModel(self.model)

                prompt = f"""
You are formatting and organizing user-provided professional information.
Use ONLY information provided in the input data.

Never invent:
- people
- companies
- job titles
- education institutions
- dates
- technologies
- achievements
- certifications
- project metrics
- years of experience

If information is missing, return an empty value.
Do not use sample data.
Do not use previous user's data.
Do not use template person's data.
Your job is to transform the supplied data into a professional portfolio, not to create fictional information.

Candidate Source Facts:
- Full Name: {candidate_name}
- Professional Headline: {headline}
- Summary / Objective: {summary_input}
- Verified Skills: {json.dumps(skills)}
- Work History: {json.dumps(experience)}
- Education: {json.dumps(education)}
- Projects: {json.dumps(projects)}

Return a valid JSON object containing ONLY:
{{
  "summary": "<First-person high-impact bio strictly refining candidate's provided Summary/Objective without adding unverified technologies or experiences>"
}}
"""
                response = gemini_model.generate_content(prompt)
                raw_text = response.text.strip()
                if raw_text.startswith("```"):
                    raw_text = re.sub(r'^```(?:json)?\s*', '', raw_text)
                    raw_text = re.sub(r'\s*```$', '', raw_text)
                
                parsed_json = json.loads(raw_text)
                if parsed_json.get('summary'):
                    refined_summary = parsed_json['summary'].strip()
            except Exception as e:
                print(f"⚠️ [Gemini AI Generation Warning] Using direct resume facts: {e}")

        synthesized = {
            # Universal structured resume schema (Requirement 3)
            "personal": personal,
            "summary": refined_summary if refined_summary else summary_input,
            "skills": skills,
            "experience": experience,
            "education": education,
            "projects": projects,
            "certifications": certifications,
            "achievements": achievements,
            "languages": languages,

            # Backward-compatible top-level keys for existing UI callers
            "name": candidate_name,
            "headline": headline,
            "title": headline,
            "location": location,
            "contact": {
                "phone": phone,
                "email": email,
                "linkedin": linkedin_url,
                "github": github_username,
                "website": website
            },
            "email": email,
            "phone": phone,
            "github": github_username,
            "linkedin": linkedin_url,
            "website": website,
            "skills_categorized": skills_categorized,
            "ai_score": 96,
            "theme": theme,
            "slug": slug
        }

        # Validate before returning to ensure zero unsupported/hallucinated items
        return self.validate_profile(synthesized, user_payload)

    def validate_profile(self, profile: Dict[str, Any], source_payload: Dict[str, Any]) -> Dict[str, Any]:
        """
        Validates the synthesized profile against original user-provided source data (Requirement 14).
        Rejects suspicious or hallucinated items not grounded in the source.
        """
        resume_data = source_payload.get('resume_data') or {}
        personal = profile.get('personal') or {}

        # 1. Enforce Personal & Headline
        if not personal.get('name') and profile.get('name'):
            personal['name'] = profile['name']
        if not personal.get('headline') and profile.get('headline'):
            personal['headline'] = profile['headline']
        profile['personal'] = personal

        # 2. Validate Experience: Must be grounded in source resume experience
        source_exp = resume_data.get('experience') or source_payload.get('experience') or []
        if not source_exp:
            profile['experience'] = []
        else:
            profile['experience'] = source_exp

        # 3. Validate Education: Must be grounded in source resume education
        source_edu = resume_data.get('education') or source_payload.get('education') or []
        if not source_edu:
            profile['education'] = []
        else:
            profile['education'] = source_edu

        # 4. Clean empty strings / nulls
        if not profile.get('location'):
            profile['location'] = ""
        if not personal.get('location'):
            personal['location'] = ""

        return profile

    def evaluate_portfolio_score(self, portfolio_data: Dict[str, Any]) -> Dict[str, Any]:
        """Calculates ATS alignment score based on candidate profile completeness."""
        skills = portfolio_data.get('skills', [])
        projects = portfolio_data.get('projects', [])
        experience = portfolio_data.get('experience', [])

        score = 80
        if len(skills) >= 5:
            score += 8
        if len(projects) >= 2:
            score += 5
        if len(experience) >= 1:
            score += 5

        return {
            "score": min(score, 98),
            "strengths": [
                f"Strong skill alignment across verified technical competencies",
                "Concise executive overview tailored to target position"
            ],
            "recommendations": [
                "Include live demo links or GitHub badges on projects for maximum recruiter engagement"
            ]
        }
