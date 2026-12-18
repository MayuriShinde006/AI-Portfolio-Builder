import io
import os
import re
from typing import Dict, Any, List, Optional

class ResumeParserService:
    """
    Universal developer profile extractor.
    Parses any uploaded PDF or DOCX resume into a standardized structured schema:
    { personal, summary, skills, experience, education, projects, certifications, achievements, languages }.
    Strictly preserves user facts and NEVER hallucinates demo data or fallback companies.
    """

    SKILL_CATEGORIES_MAP = {
        "programming": {
            "python", "javascript", "typescript", "java", "c++", "c", "c#", ".net", "go",
            "golang", "rust", "ruby", "php", "swift", "kotlin", "dart", "r", "scala", "html",
            "css", "sql", "bash", "shell", "powershell", "perl", "lua"
        },
        "frameworks": {
            "react", "react.js", "next.js", "vue", "vue.js", "angular", "express", "express.js",
            "node.js", "nodejs", "django", "flask", "fastapi", "spring boot", "spring", "asp.net",
            "laravel", "rails", "ruby on rails", "flutter", "svelte", "tailwind css", "tailwind",
            "bootstrap", "electron", "fastify", "nest.js", "nestjs"
        },
        "databases": {
            "sql", "mysql", "postgresql", "postgres", "mongodb", "sqlite", "redis", "oracle",
            "firebase", "cassandra", "dynamodb", "elasticsearch", "mariadb", "snowflake",
            "neo4j", "supabase", "couchdb"
        },
        "libraries": {
            "pandas", "numpy", "scikit-learn", "sklearn", "pytorch", "tensorflow", "keras",
            "opencv", "matplotlib", "seaborn", "plotly", "scipy", "hugging face", "transformers",
            "nltk", "spacy", "redux", "rxjs", "prisma", "sqlalchemy", "beautifulsoup", "selenium"
        },
        "tools": {
            "git", "github", "gitlab", "vs code", "visual studio code", "jupyter notebook",
            "jupyter", "postman", "jira", "docker", "kubernetes", "linux", "npm", "yarn",
            "webpack", "vite", "figma", "ci/cd", "jenkins", "gradle", "maven", "ansible",
            "terraform", "prometheus", "grafana"
        },
        "cloud": {
            "aws", "amazon web services", "azure", "microsoft azure", "gcp", "google cloud",
            "google cloud platform", "heroku", "vercel", "netlify", "cloudflare", "digitalocean"
        },
        "data": {
            "power bi", "tableau", "excel", "microsoft excel", "data analytics", "data visualization",
            "data science", "statistics", "etl", "spark", "apache spark", "hadoop", "kafka",
            "bigquery", "data warehousing", "looker", "dbt", "airflow", "apache airflow"
        },
        "ai_ml": {
            "machine learning", "deep learning", "nlp", "computer vision", "generative ai",
            "large language models", "llms", "neural networks", "reinforcement learning",
            "cuda", "tensorrt", "gemini api", "artificial intelligence", "ai/ml", "data modeling"
        }
    }

    KNOWN_LANGUAGES = {
        "english", "hindi", "marathi", "spanish", "french", "german", "mandarin", "chinese",
        "japanese", "arabic", "portuguese", "russian", "bengali", "telugu", "tamil", "gujarati",
        "kannada", "malayalam", "punjabi", "urdu", "italian", "dutch", "korean"
    }

    def _format_file_size(self, size_in_bytes: int) -> str:
        """Formats byte count into human-readable string (e.g. 1.2 MB or 420 KB)."""
        if size_in_bytes < 1024:
            return f"{size_in_bytes} B"
        elif size_in_bytes < 1024 * 1024:
            return f"{size_in_bytes / 1024:.1f} KB"
        else:
            return f"{size_in_bytes / (1024 * 1024):.1f} MB"

    def _extract_text_from_pdf(self, file_bytes: bytes) -> str:
        """Extracts clean text content from PDF bytes using pypdf."""
        try:
            if file_bytes.startswith(b'%PDF'):
                from pypdf import PdfReader
                reader = PdfReader(io.BytesIO(file_bytes))
                pages_text = []
                for page in reader.pages:
                    text = page.extract_text()
                    if text:
                        pages_text.append(text)
                if pages_text:
                    return "\n".join(pages_text)
        except Exception:
            pass

        # Text decoding fallback
        try:
            decoded = file_bytes.decode('utf-8', errors='ignore').strip()
            if len(decoded) > 20:
                return decoded
        except Exception:
            pass

        return ""

    def _extract_text_from_docx(self, file_bytes: bytes) -> str:
        """Extracts clean text content from DOCX bytes using python-docx and zipfile fallback."""
        text_parts = []
        try:
            import docx
            doc = docx.Document(io.BytesIO(file_bytes))
            for p in doc.paragraphs:
                if p.text and p.text.strip():
                    text_parts.append(p.text.strip())
            for table in doc.tables:
                for row in table.rows:
                    for cell in row.cells:
                        if cell.text and cell.text.strip():
                            text_parts.append(cell.text.strip())
            if text_parts:
                return "\n".join(text_parts)
        except Exception:
            pass

        try:
            import zipfile
            import xml.etree.ElementTree as ET
            with zipfile.ZipFile(io.BytesIO(file_bytes)) as z:
                xml_content = z.read('word/document.xml')
                tree = ET.fromstring(xml_content)
                xml_texts = [node.text for node in tree.iter() if node.text and node.tag.endswith('t')]
                if xml_texts:
                    return " ".join(xml_texts)
        except Exception:
            pass

        return ""

    def _extract_name_heuristic(self, text: str, filename: str) -> str:
        """Derives candidate name from resume header lines or clean filename."""
        lines = [line.strip() for line in text.splitlines() if line.strip()]
        for line in lines[:5]:
            if any(ch in line for ch in ('@', '/', '\\', '<', '>', '{', '}', '%', ':', ';', '=')):
                continue
            if 'http' in line.lower() or 'www' in line.lower() or '.com' in line.lower():
                continue
            if re.search(r'\b(resume|curriculum|vitae|cv|page|email|phone|contact|summary|objective|skills|education)\b', line, re.I):
                continue
            clean_line = re.sub(r'[^a-zA-Z\s]', '', line).strip()
            words = clean_line.split()
            if 2 <= len(words) <= 4:
                # Accept uppercase or titlecase candidate names
                if all(w.isupper() or w.istitle() for w in words):
                    return " ".join(words).title()

        # Fallback: parse candidate name from filename
        base_name = os.path.splitext(filename)[0]
        cleaned = re.sub(r'[_\-]+', ' ', base_name)
        cleaned = re.sub(r'\b(resume|cv|latest|202[0-9]|draft|v[0-9]+|developer|engineer|software)\b', '', cleaned, flags=re.I).strip()
        words = [w for w in cleaned.split() if w.isalpha()]
        if words:
            return " ".join(words).title()
        return "Developer"

    def _extract_headline_heuristic(self, text: str) -> str:
        """
        Extracts candidate's exact professional headline / role directly from the resume header.
        Never defaults to 'Full-Stack Engineer'.
        """
        lines = [line.strip() for line in text.splitlines() if line.strip()]
        
        # Check header lines (lines 2 to 8) for explicit headlines
        for line in lines[1:9]:
            if '@' in line or 'http' in line.lower() or 'www' in line.lower() or '.com' in line.lower():
                continue
            if re.search(r'\b(phone|email|mobile|contact|address|pincode|pin|linkedin|github)\b', line, re.I):
                continue
            if re.search(r'\b(education|experience|projects|skills|technical\s*skills|summary|objective)\b', line, re.I):
                break
            
            # Check for pipe-separated or slash-separated headlines
            if '|' in line or ' / ' in line or ' • ' in line:
                cleaned = line.strip(' |•-/')
                if 5 < len(cleaned) < 120:
                    return cleaned

            # Check for keyword-rich role lines
            role_keywords = r'\b(aspiring|enthusiast|developer|engineer|analyst|scientist|architect|designer|intern|specialist|programmer|consultant|student|researcher)\b'
            if re.search(role_keywords, line, re.I):
                cleaned = line.strip(' |•-/')
                if not re.search(r'\b(college|university|school|institute|degree|bachelor|b\.tech|diploma|january|february|march|april|may|june|july|august|september|october|november|december)\b', cleaned, re.I):
                    if 4 < len(cleaned) < 100:
                        return cleaned

        # Secondary search in Career Objective / Summary
        summary_match = re.search(r'(?:career\s*objective|professional\s*summary|profile\s*summary|about\s*me)\s*[:\n\-]+(.*?)(?=\n\s*(?:skills|education|experience|projects)|\Z)', text, re.I | re.DOTALL)
        if summary_match:
            first_line = summary_match.group(1).strip().splitlines()[0].strip() if summary_match.group(1).strip() else ""
            student_match = re.search(r'([A-Z][a-zA-Z\s\-]+(?:Engineering|Computer Science|Data Science|Artificial Intelligence)[a-zA-Z\s]*student)', first_line, re.I)
            if student_match:
                return student_match.group(1).strip()

        return ""

    def _extract_location(self, text: str) -> str:
        """Extracts location / city from resume header."""
        lines = [line.strip() for line in text.splitlines() if line.strip()][:10]
        header_text = " ".join(lines)
        
        loc_patterns = [
            r'\b([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)?,\s*(?:[A-Z]{2}|India|USA|UK|Canada|Germany|France|Singapore|Australia))\b',
            r'\b(San Francisco|New York|Seattle|Austin|Bangalore|Bengaluru|Pune|Mumbai|Delhi|Hyderabad|Chennai|Barshi|Vairag|Solapur|London|Berlin|Toronto)\b'
        ]
        for pat in loc_patterns:
            m = re.search(pat, header_text, re.I)
            if m:
                return m.group(0).strip()
        return ""

    def _extract_summary(self, text: str) -> str:
        """
        Extracts candidate's exact Professional Summary, Career Objective, Profile Summary, or About Me.
        Never hallucinates generic sentences.
        """
        patterns = [
            r'(?:career\s*objective|career\s*summary)\s*[:\n\-]+(.*?)(?=\n\s*(?:technical\s*skills|key\s*skills|skills|experience|work\s*experience|education|academic\s*projects|projects|internships|certifications)|\Z)',
            r'(?:professional\s*summary|profile\s*summary|executive\s*summary|summary|about\s*me)\s*[:\n\-]+(.*?)(?=\n\s*(?:technical\s*skills|key\s*skills|skills|experience|work\s*experience|education|academic\s*projects|projects|internships|certifications)|\Z)',
        ]
        for pat in patterns:
            match = re.search(pat, text, re.IGNORECASE | re.DOTALL)
            if match:
                raw_summary = match.group(1).strip()
                cleaned = " ".join([line.strip() for line in raw_summary.splitlines() if line.strip()])
                if len(cleaned) > 20:
                    return cleaned

        return ""

    def _extract_contact_info(self, text: str) -> Dict[str, str]:
        """Extracts email, phone, LinkedIn URL, GitHub URL, and personal website from resume text."""
        # Email
        email_match = re.search(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', text)
        email = email_match.group(0).strip() if email_match else ""

        # Phone: supports Indian numbers (+91 9356487875, 9356487875) and international formats
        phone = ""
        phone_match = re.search(r'(?:\+?91[\s\-]?)?[6-9]\d{9}\b|(?:\+?\d{1,3}[\s\-]?)?\(?\d{3}\)?[\s\-]?\d{3}[\s\-]?\d{4}\b', text)
        if phone_match:
            phone = phone_match.group(0).strip()

        # LinkedIn
        linkedin = ""
        li_match = re.search(r'(?:https?://)?(?:www\.)?linkedin\.com/in/([a-zA-Z0-9\-_]+)/?', text, re.I)
        if li_match:
            linkedin = f"https://www.linkedin.com/in/{li_match.group(1)}"

        # GitHub
        github = ""
        gh_match = re.search(r'(?:https?://)?(?:www\.)?github\.com/([a-zA-Z0-9\-_]+)/?', text, re.I)
        if gh_match:
            github = f"https://github.com/{gh_match.group(1)}"

        # Personal Website / Portfolio URL
        website = ""
        # Check explicit label first: Website: ... or Portfolio: ...
        web_label_match = re.search(r'(?:website|portfolio|web)\s*[:\-]\s*(https?://[^\s]+|[a-zA-Z0-9\-_]+\.[a-zA-Z]{2,}(?:/[^\s]*)?)', text, re.I)
        if web_label_match:
            cand_url = web_label_match.group(1).strip()
            if not any(k in cand_url.lower() for k in ['github.com', 'linkedin.com', '@']):
                website = cand_url if cand_url.startswith('http') else f"https://{cand_url}"
        
        if not website:
            # Look for standalone domain names ending in dev/me/io/app/etc. not preceded by @
            web_match = re.search(r'(?<!@)(?:https?://)?(?:www\.)?([a-zA-Z0-9\-_]+\.(?:dev|me|io|app|com|org|info))(?:\/[^\s]*)?', text, re.I)
            if web_match:
                matched_url = web_match.group(0).strip()
                if not any(k in matched_url.lower() for k in ['github.com', 'linkedin.com', 'gmail.com', 'yahoo.com', 'example.com']):
                    website = matched_url if matched_url.startswith('http') else f"https://{matched_url}"

        return {
            "email": email,
            "phone": phone,
            "linkedin": linkedin,
            "github": github,
            "website": website
        }

    def _extract_skills_structured(self, text: str) -> Dict[str, Any]:
        """
        Parses structured skills directly from the resume's skills section.
        Populates the universal 9-category skills dictionary:
        { programming, frameworks, databases, libraries, tools, cloud, data, ai_ml, other }
        along with a flat list and a categorized list.
        """
        flat_skills: List[str] = []
        seen_lower = set()

        structured: Dict[str, List[str]] = {
            "programming": [],
            "frameworks": [],
            "databases": [],
            "libraries": [],
            "tools": [],
            "cloud": [],
            "data": [],
            "ai_ml": [],
            "other": []
        }

        # Locate Skills section
        skills_match = re.search(
            r'(?:technical\s*skills|key\s*skills|skills\s*&\s*abilities|skills|core\s*competencies)\s*[:\n\-]+(.*?)(?=\n\s*(?:education|academic\s*qualifications|experience|work\s*experience|academic\s*projects|projects|internships|certifications|achievements|languages)|\Z)',
            text,
            re.IGNORECASE | re.DOTALL
        )

        extracted_raw_skills = []

        if skills_match:
            section_text = skills_match.group(1).strip()
            lines = [l.strip() for l in section_text.splitlines() if l.strip()]

            for line in lines:
                if ':' in line or ' - ' in line:
                    sep = ':' if ':' in line else ' - '
                    parts = line.split(sep, 1)
                    cat_items_raw = parts[1].strip()
                    items = [s.strip() for s in re.split(r'[,|/•]', cat_items_raw) if s.strip()]
                    extracted_raw_skills.extend(items)
                else:
                    items = [s.strip() for s in re.split(r'[,|/•]', line) if s.strip()]
                    extracted_raw_skills.extend(items)

        # Clean, dedup, and catalog skills
        for s in extracted_raw_skills:
            s_clean = re.sub(r'[^a-zA-Z0-9\+\#\.\s\-_]', '', s).strip()
            if 1 <= len(s_clean) < 35 and s_clean.lower() not in seen_lower:
                seen_lower.add(s_clean.lower())
                flat_skills.append(s_clean)

        # Also search text for prominent skills from all categories if not yet captured
        for cat_name, skill_set in self.SKILL_CATEGORIES_MAP.items():
            for target_skill in skill_set:
                if target_skill not in seen_lower:
                    if len(target_skill) <= 2:
                        pattern = r'(?:\b|_)' + re.escape(target_skill) + r'(?:\b|_)'
                    else:
                        pattern = r'\b' + re.escape(target_skill) + r'\b'
                    if re.search(pattern, text, re.I):
                        # Proper casing from set
                        formatted = target_skill.upper() if len(target_skill) <= 3 and target_skill in {"sql", "aws", "gcp", "nlp", "etl", "css"} else target_skill.title()
                        flat_skills.append(formatted)
                        seen_lower.add(target_skill)

        # Classify flat_skills into the 9 categories
        for skill in flat_skills:
            sl = skill.lower()
            placed = False
            for cat_key, skill_set in self.SKILL_CATEGORIES_MAP.items():
                if sl in skill_set or any(sl == k or sl.startswith(k + " ") or sl.endswith(" " + k) for k in skill_set):
                    if skill not in structured[cat_key]:
                        structured[cat_key].append(skill)
                    placed = True
                    break
            if not placed:
                if skill not in structured["other"]:
                    structured["other"].append(skill)

        # Build categorized list for UI display (only categories with items)
        category_titles = {
            "programming": "Programming Languages",
            "frameworks": "Frameworks & Web",
            "databases": "Databases & Storage",
            "libraries": "Libraries & Frameworks",
            "tools": "Tools & Platforms",
            "cloud": "Cloud & DevOps",
            "data": "Data Analytics & Visualization",
            "ai_ml": "AI / Machine Learning",
            "other": "Additional Competencies"
        }
        categorized_list = []
        for cat_key, items in structured.items():
            if items:
                categorized_list.append({
                    "category": category_titles.get(cat_key, cat_key.title()),
                    "skills": items
                })

        return {
            "structured": structured,
            "flat": flat_skills,
            "categorized_list": categorized_list
        }

    def _extract_experience_items(self, text: str) -> List[Dict[str, Any]]:
        """
        Parses actual work experience / internships from resume text into the schema:
        { title, company, location, start_date, end_date, description, technologies }
        Strictly based on resume facts. If no experience present, returns [].
        """
        experience_items = []

        match = re.search(
            r'(?:internships\s*[/&]\s*work\s*experience|work\s*experience|professional\s*experience|internships|experience|employment\s*history)\s*[:\n\-]+(.*?)(?=\n\s*(?:education|academic\s*qualifications|academic\s*projects|projects|technical\s*skills|skills|certifications|achievements|languages)|\Z)',
            text,
            re.IGNORECASE | re.DOTALL
        )

        if not match:
            return []

        section_text = match.group(1).strip()
        lines = [l.strip() for l in section_text.splitlines() if l.strip()]

        current_exp: Optional[Dict[str, Any]] = None
        date_pattern = r'((?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?|[0-9]{4})[a-zA-Z0-9,\.\s]*[\-–—to]+\s*(?:Present|Current|[0-9]{4}|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))'

        for idx, line in enumerate(lines):
            line_clean = line.strip()
            if not line_clean:
                continue

            # Check if this line provides technologies used in current experience
            if line_clean.lower().startswith(('technologies:', 'tech stack:', 'tools used:', 'technologies used:')) and current_exp:
                tech_str = re.sub(r'^(?:technologies|tech stack|tools used|technologies used)\s*[:\-]\s*', '', line_clean, flags=re.I)
                techs = [t.strip() for t in re.split(r'[,|•]', tech_str) if t.strip()]
                current_exp["technologies"].extend(techs)
                continue

            is_role_line = bool(re.search(r'\b(intern|internship|developer|engineer|analyst|associate|trainee|lead|fellow|specialist|consultant|researcher|scientist|architect|manager|administrator)\b', line_clean, re.I))
            date_match = re.search(date_pattern, line_clean, re.I)

            # If current_exp exists and this line is just dates/location (e.g. "Bangalore, India | 2022 — Present")
            if date_match and not is_role_line and current_exp and not current_exp.get("period"):
                period = date_match.group(0).strip()
                date_parts = re.split(r'[\-–—to]+', period)
                current_exp["start_date"] = date_parts[0].strip() if date_parts else ""
                current_exp["end_date"] = date_parts[1].strip() if len(date_parts) > 1 else ""
                current_exp["period"] = period
                loc_part = line_clean.replace(period, '').strip(' |,-–—•')
                if loc_part and not current_exp.get("location"):
                    current_exp["location"] = loc_part
                continue

            # If it's a new role line
            if is_role_line:
                period = date_match.group(0).strip() if date_match else ""
                start_date, end_date = "", ""
                if period:
                    date_parts = re.split(r'[\-–—to]+', period)
                    start_date = date_parts[0].strip() if date_parts else ""
                    end_date = date_parts[1].strip() if len(date_parts) > 1 else ""

                header = line_clean.replace(period, '').strip(' |,-–—•')
                parts = [p.strip() for p in re.split(r'[—–|•]|(?:\s+at\s+)|\s+-\s+', header) if p.strip()]
                role = parts[0] if parts else "Contributor"
                company = parts[1] if len(parts) > 1 else ""

                if not company and idx + 1 < len(lines):
                    next_line = lines[idx + 1].strip()
                    if not re.search(r'\b(intern|developer|engineer|project|summary|•|-|\*)\b', next_line, re.I) and len(next_line) < 50:
                        company = next_line

                current_exp = {
                    "title": role,
                    "company": company if company else "",
                    "location": "",
                    "start_date": start_date,
                    "end_date": end_date,
                    "description": [],
                    "technologies": [],
                    # Helper aliases for compatibility
                    "role": role,
                    "period": period if period else "",
                    "summary": ""
                }
                experience_items.append(current_exp)
                if len(experience_items) >= 6:
                    break
            elif current_exp:
                clean_bullet = line_clean.lstrip('•-* ').strip()
                if len(clean_bullet) > 8 and not any(k in line_clean.lower() for k in ['education', 'skills', 'projects', 'certifications']):
                    current_exp["description"].append(clean_bullet)
                    if not current_exp["summary"]:
                        current_exp["summary"] = clean_bullet

        return experience_items

    def _extract_education_items(self, text: str) -> List[Dict[str, Any]]:
        """
        Parses actual degrees, colleges, diploma, and schooling from resume text into the schema:
        { degree, field, institution, location, start_year, end_year, status, percentage_or_cgpa }
        If education is missing, returns [].
        """
        education_items = []

        match = re.search(
            r'(?:education|academic\s*qualifications|academic\s*background|qualifications)\s*[:\n\-]+(.*?)(?=\n\s*(?:technical\s*skills|skills|experience|work\s*experience|academic\s*projects|projects|internships|certifications|achievements|languages)|\Z)',
            text,
            re.IGNORECASE | re.DOTALL
        )

        if not match:
            return []

        section_text = match.group(1).strip()
        lines = [l.strip() for l in section_text.splitlines() if l.strip()]

        current_edu = None
        for line in lines:
            line_clean = line.lstrip('•-* ').strip()
            if not line_clean:
                continue

            year_match = re.search(r'(?:expected\s+graduation\s*[:\-]?\s*20\d\d|20\d\d\s*[\-–—to]+\s*20\d\d|20\d\d)', line_clean, re.I)
            score_match = re.search(r'(\d{1,2}(?:\.\d+)?\s*%|\b(?:cgp|gpa)\s*[:\-]?\s*\d(?:\.\d+)?)', line_clean, re.I)
            is_institution = bool(re.search(r'\b(college|university|institute|school|prashala|campus|academy|polytechnic)\b', line_clean, re.I))
            is_degree_kw = bool(re.search(r'\b(bachelor|b\.tech|b\.e\.|master|m\.tech|m\.s\.|m\.e\.|diploma|ssc|hsc|10th|12th|ph\.d|matriculation|secondary|b\.sc|bca|mca)\b', line_clean, re.I))

            if is_institution and current_edu and not current_edu["institution"]:
                current_edu["institution"] = line_clean
                if year_match and not current_edu["end_year"]:
                    current_edu["end_year"] = year_match.group(0).strip()
                if score_match and not current_edu["percentage_or_cgpa"]:
                    current_edu["percentage_or_cgpa"] = score_match.group(0).strip()
            elif is_degree_kw:
                # Derive field if present
                field = ""
                field_match = re.search(r'(?:in|-)\s*([A-Za-z\s&]+(?:Engineering|Science|Technology|Studies|Analytics))', line_clean, re.I)
                if field_match:
                    field = field_match.group(1).strip()

                status = ""
                if "expected" in line_clean.lower() or (year_match and "expected" in year_match.group(0).lower()):
                    status = "Pursuing / Expected"

                current_edu = {
                    "degree": line_clean,
                    "field": field,
                    "institution": "",
                    "location": "",
                    "start_year": "",
                    "end_year": year_match.group(0).strip() if year_match else "",
                    "status": status,
                    "percentage_or_cgpa": score_match.group(0).strip() if score_match else "",
                    # Helper aliases for compatibility
                    "year": year_match.group(0).strip() if year_match else "",
                    "score": score_match.group(0).strip() if score_match else ""
                }
                education_items.append(current_edu)
                if len(education_items) >= 5:
                    break
            elif current_edu:
                if year_match and not current_edu["end_year"]:
                    current_edu["end_year"] = year_match.group(0).strip()
                    current_edu["year"] = year_match.group(0).strip()
                elif score_match and not current_edu["percentage_or_cgpa"]:
                    current_edu["percentage_or_cgpa"] = score_match.group(0).strip()
                    current_edu["score"] = score_match.group(0).strip()
                elif not current_edu["institution"] and len(line_clean) < 85:
                    current_edu["institution"] = line_clean

        return education_items

    def _extract_projects(self, text: str, detected_skills: List[str]) -> List[Dict[str, Any]]:
        """
        Parses actual project details from resume text into the schema:
        { title, description, technologies, link, stars }
        Preserves user's actual project descriptions.
        """
        projects = []
        
        match = re.search(
            r'(?:academic\s*projects|personal\s*projects|key\s*projects|featured\s*projects|projects)\s*[:\n\-]+(.*?)(?=\n\s*(?:education|technical\s*skills|skills|experience|work\s*experience|internships|certifications|achievements|languages)|\Z)',
            text,
            re.IGNORECASE | re.DOTALL
        )

        if not match:
            return []

        section_text = match.group(1).strip()
        lines = [l.strip() for l in section_text.splitlines() if l.strip()]

        current_proj = None
        for line in lines:
            tech_match = re.search(r'(?:technologies|tech\s*stack|tools|built\s*with)\s*[:\-]\s*(.*)', line, re.I)
            desc_match = re.search(r'(?:description|summary)\s*[:\-]\s*(.*)', line, re.I)

            if tech_match and current_proj:
                raw_tech = tech_match.group(1).strip()
                current_proj["technologies"] = [t.strip() for t in re.split(r'[,|/•]', raw_tech) if t.strip()]
                current_proj["tech"] = current_proj["technologies"]
            elif desc_match and current_proj:
                current_proj["description"] = desc_match.group(1).strip()
            elif not tech_match and not desc_match:
                if 3 < len(line) < 65 and not any(k in line.lower() for k in ['education', 'skills', 'experience', 'github.com']):
                    if ':' in line or ' - ' in line:
                        sep = ':' if ':' in line else ' - '
                        parts = line.split(sep, 1)
                        p_name = parts[0].strip().lstrip('•-* ')
                        p_desc = parts[1].strip()
                        p_tech = [s for s in detected_skills if re.search(r'\b' + re.escape(s) + r'\b', p_desc, re.I)]
                        current_proj = {
                            "title": p_name,
                            "description": p_desc,
                            "technologies": p_tech,
                            "link": "",
                            "stars": 0,
                            # Helper aliases
                            "name": p_name,
                            "tech": p_tech
                        }
                        projects.append(current_proj)
                    else:
                        current_proj = {
                            "title": line.lstrip('•-* ').strip(),
                            "description": "",
                            "technologies": [],
                            "link": "",
                            "stars": 0,
                            "name": line.lstrip('•-* ').strip(),
                            "tech": []
                        }
                        projects.append(current_proj)
                elif current_proj and not current_proj["description"] and len(line) > 15:
                    current_proj["description"] = line.lstrip('•-* ').strip()

            if len(projects) >= 6:
                break

        return projects

    def _extract_certifications(self, text: str) -> List[str]:
        """Extracts certification items from resume text."""
        certs = []
        match = re.search(
            r'(?:certifications|certificates|licenses\s*&\s*certifications)\s*[:\n\-]+(.*?)(?=\n\s*(?:education|experience|projects|skills|achievements|languages)|\Z)',
            text,
            re.IGNORECASE | re.DOTALL
        )
        if match:
            for line in match.group(1).splitlines():
                line_str = line.strip().lstrip('•-* ')
                if 4 < len(line_str) < 100:
                    certs.append(line_str)
                    if len(certs) >= 6:
                        break
        return certs

    def _extract_achievements(self, text: str) -> List[str]:
        """Extracts achievements or extracurricular highlights."""
        achievements = []
        match = re.search(
            r'(?:achievements|honors\s*&\s*awards|awards|extracurricular\s*activities|accomplishments)\s*[:\n\-]+(.*?)(?=\n\s*(?:education|experience|projects|skills|certifications|languages)|\Z)',
            text,
            re.IGNORECASE | re.DOTALL
        )
        if match:
            for line in match.group(1).splitlines():
                line_str = line.strip().lstrip('•-* ')
                if 4 < len(line_str) < 120:
                    achievements.append(line_str)
                    if len(achievements) >= 6:
                        break
        return achievements

    def _extract_languages(self, text: str) -> List[str]:
        """Extracts spoken / natural languages known from resume text."""
        languages = []
        match = re.search(
            r'(?:languages\s*known|languages|spoken\s*languages)\s*[:\n\-]+(.*?)(?=\n\s*(?:education|experience|projects|skills|certifications|achievements)|\Z)',
            text,
            re.IGNORECASE | re.DOTALL
        )
        if match:
            section_text = match.group(1).strip()
            for token in re.split(r'[,|/•\n]', section_text):
                token_clean = token.strip().lstrip('•-* ').title()
                if token_clean.lower() in self.KNOWN_LANGUAGES and token_clean not in languages:
                    languages.append(token_clean)
        return languages

    def parse_resume(self, file_bytes: bytes, filename: str) -> Dict[str, Any]:
        """
        Universal resume parser. Converts any uploaded resume into the universal schema:
        {
          "personal": { "name", "headline", "email", "phone", "location", "linkedin", "github", "website" },
          "summary": "",
          "skills": { "programming", "frameworks", "databases", "libraries", "tools", "cloud", "data", "ai_ml", "other" },
          "experience": [],
          "education": [],
          "projects": [],
          "certifications": [],
          "achievements": [],
          "languages": []
        }
        """
        ext = filename.rsplit('.', 1)[-1].lower() if '.' in filename else ''
        if ext == 'docx':
            raw_text = self._extract_text_from_docx(file_bytes)
        else:
            raw_text = self._extract_text_from_pdf(file_bytes)

        file_size_str = self._format_file_size(len(file_bytes) if file_bytes else 0)

        contact_info = self._extract_contact_info(raw_text)
        candidate_name = self._extract_name_heuristic(raw_text, filename)
        headline = self._extract_headline_heuristic(raw_text)
        location = self._extract_location(raw_text)
        summary = self._extract_summary(raw_text)

        skills_result = self._extract_skills_structured(raw_text)
        skills_structured = skills_result["structured"]
        skills_flat = skills_result["flat"]
        skills_categorized = skills_result["categorized_list"]

        experience = self._extract_experience_items(raw_text)
        education = self._extract_education_items(raw_text)
        projects = self._extract_projects(raw_text, skills_flat)
        certifications = self._extract_certifications(raw_text)
        achievements = self._extract_achievements(raw_text)
        languages = self._extract_languages(raw_text)

        personal = {
            "name": candidate_name,
            "headline": headline,
            "email": contact_info["email"],
            "phone": contact_info["phone"],
            "location": location,
            "linkedin": contact_info["linkedin"],
            "github": contact_info["github"],
            "website": contact_info["website"]
        }

        return {
            # Metadata
            "filename": filename,
            "file_size": file_size_str,
            "file_size_bytes": len(file_bytes) if file_bytes else 0,
            
            # Universal structured resume schema (Requirement 3)
            "personal": personal,
            "summary": summary,
            "skills": skills_structured,
            "experience": experience,
            "education": education,
            "projects": projects,
            "certifications": certifications,
            "achievements": achievements,
            "languages": languages,

            # Backward-compatibility helper aliases for frontend & existing callers
            "name": candidate_name,
            "headline": headline,
            "title": headline,
            "location": location,
            "contact": contact_info,
            "email": contact_info["email"],
            "phone": contact_info["phone"],
            "linkedin": contact_info["linkedin"],
            "github": contact_info["github"],
            "website": contact_info["website"],
            "skills_flat": skills_flat,
            "skills_categorized": skills_categorized,
            "experience_years": 0,
            "raw_text_preview": raw_text[:300].strip() if raw_text else ""
        }
