import json
import urllib.request
import urllib.error
from services.resume_service import ResumeParserService

# Profile 1: Data Analyst
DATA_ANALYST_RESUME = """
PRIYANSHU SHARMA
Senior Data Analyst & Business Intelligence Specialist
Phone: +91 9876543210 | Email: priyanshu.sharma@example.com
Location: Bangalore, India
LinkedIn: https://linkedin.com/in/priyanshu-data-analyst
GitHub: https://github.com/priyanshu-analytics
Website: https://priyanshu-insights.dev

PROFESSIONAL SUMMARY
Data Analyst with 4+ years of expertise transforming large-scale transaction datasets into executive dashboards using Python, SQL, Tableau, and Power BI. Experienced in statistical modeling, cohort retention analysis, and ETL pipelines.

TECHNICAL SKILLS
Programming: Python, SQL, R
Data Analytics & Visualization: Power BI, Tableau, Excel, Google Data Studio
Databases: PostgreSQL, Snowflake, BigQuery
Data Science: Pandas, NumPy, Scikit-learn, SciPy
Tools: Git, Jupyter Notebook, Airflow

WORK EXPERIENCE
Senior Data Analyst — FinTech Dynamics Ltd
Bangalore, India | 2022 — Present
• Spearheaded predictive churn analysis reducing user attrition by 14% across 500k active accounts.
• Automated 25+ executive Power BI dashboards with real-time Snowflake data sync.
Technologies: Python, Snowflake, Power BI, SQL

Data Analyst — RetailPulse Insights
Mumbai, India | 2020 — 2022
• Performed basket analysis on 2M+ point-of-sale records to identify cross-sell opportunities.
• Built automated Python ETL scripts pulling data from PostgreSQL to BigQuery.
Technologies: Python, PostgreSQL, Pandas

EDUCATION
Bachelor of Science in Statistics
Delhi University, New Delhi
2016 — 2019
CGPA: 8.8 / 10

PROJECTS
E-Commerce Cohort Retention Engine
Technologies: Python, Streamlit, Pandas, Plotly
Interactive web dashboard visualizing customer lifetime value and 12-month cohort retention curves.

LANGUAGES
English, Hindi
"""

# Profile 2: AI/ML Researcher
AIML_RESEARCHER_RESUME = """
DR. DAVID CHEN
Senior AI/ML Research Scientist | Deep Learning & NLP
Phone: +1 415-555-0192 | Email: dchen@aiml-research.org
Location: Seattle, WA
LinkedIn: https://linkedin.com/in/david-chen-ai
GitHub: https://github.com/dchen-research
Website: https://dchen-ai.github.io

PROFESSIONAL SUMMARY
Research scientist specializing in Large Language Models, Transformer architectures, and reinforcement learning. Published 6 peer-reviewed papers in NeurIPS and ICML with 800+ citations.

TECHNICAL SKILLS
Programming: Python, C++, CUDA
AI & Machine Learning: PyTorch, JAX, HuggingFace, TensorFlow, DeepSpeed
Cloud: AWS EC2, Google Cloud TPU, Slurm, Docker
Tools: Weights & Biases, MLflow, Linux

WORK EXPERIENCE
Senior Research Scientist — NeuralEdge Labs
Seattle, WA | 2021 — Present
• Led training runs for 7B-parameter domain-adapted LLMs using PyTorch and DeepSpeed.
• Optimized attention mechanisms resulting in 2.3x lower GPU memory footprint.
Technologies: PyTorch, CUDA, HuggingFace

EDUCATION
Ph.D. in Computer Science (Artificial Intelligence)
University of Washington, Seattle, WA
2016 — 2021
Status: Completed

PROJECTS
FlashTransformer: High-throughput attention kernel in Triton
Technologies: Python, Triton, PyTorch
Custom GPU attention kernel achieving 95% peak theoretical TFLOPS on A100 GPUs.

PUBLICATIONS & ACHIEVEMENTS
NeurIPS 2023 Best Paper Honorable Mention for efficient Transformer attention.

LANGUAGES
English, Mandarin
"""

# Profile 3: Software Developer
SOFTWARE_DEV_RESUME = """
MARCUS VANCE
Full-Stack Software Engineer
Phone: +1 512-555-7832 | Email: marcus.vance@techcraft.io
Location: Austin, TX
LinkedIn: https://linkedin.com/in/marcus-vance-dev
GitHub: https://github.com/marcus-vance

PROFESSIONAL SUMMARY
Full-Stack Engineer with 3 years building cloud-native microservices, reactive frontends, and REST APIs using Go, React, TypeScript, and Docker.

TECHNICAL SKILLS
Programming: Go, TypeScript, JavaScript, Python
Frameworks: React, Next.js, Gin, Express
Databases: PostgreSQL, Redis
Cloud & DevOps: Docker, Kubernetes, AWS, GitHub Actions

WORK EXPERIENCE
Full-Stack Engineer — CloudSphere Systems
Austin, TX | 2023 — Present
• Built resilient microservices handling 15,000 requests/sec with Go and Redis caching.
• Developed modern customer portal in React, TypeScript, and Tailwind CSS.
Technologies: Go, React, TypeScript, Docker

EDUCATION
Bachelor of Science in Software Engineering
University of Texas at Austin
2019 — 2023
GPA: 3.75

PROJECTS
GoCache: Distributed in-memory key-value cache
Technologies: Go, Raft, gRPC
Distributed cache implementation with consistent hashing and Raft consensus.
"""

# Profile 4: Student / Fresher with ZERO work experience
STUDENT_FRESHER_RESUME = """
AALIYAH PATEL
Computer Science Undergraduate | Aspiring Software Developer
Phone: +91 9123456780 | Email: aaliyah.patel@student.edu
Location: Pune, India
LinkedIn: https://linkedin.com/in/aaliyah-patel
GitHub: https://github.com/aaliyah-student

CAREER OBJECTIVE
Passionate final-year Computer Science student eager to contribute foundational programming skills in Java, Python, and web development to an impactful engineering team.

TECHNICAL SKILLS
Programming: Java, Python, C, C++
Frameworks: HTML, CSS, JavaScript, React basics
Databases: MySQL
Tools: Git, VS Code, Linux

EDUCATION
Bachelor of Engineering (B.E.) in Computer Engineering
Pune Institute of Computer Technology, Pune
2022 — 2026
Status: Pursuing (7th Semester)
CGPA: 9.1 / 10

PROJECTS
Campus Event Management Portal
Technologies: Java, Spring Boot, MySQL, React
Comprehensive web application for scheduling campus workshops, club registrations, and QR-based attendance.

CERTIFICATIONS
Oracle Certified Associate, Java SE 8 Programmer
AWS Certified Cloud Practitioner

ACHIEVEMENTS
1st Place, National Smart India Hackathon 2024 (College Level)
Dean's List for Academic Excellence (2022, 2023, 2024)

LANGUAGES
English, Hindi, Marathi
"""

FORBIDDEN_TERMS = [
    "Alex Rivera",
    "HyperScale AI Labs",
    "CloudStream Systems",
    "NeuroFlow Orchestrator",
    "CloudPulse Telemetry",
    "QuerySpeed SQL Engine",
    "Aesthetic UI Framework",
    "6+ Years Experience",
]

def test_all_profiles():
    parser = ResumeParserService()

    # ==========================================
    # TEST 1: Data Analyst (Priyanshu Sharma)
    # ==========================================
    print("\n==================================================")
    print("TEST 1: Data Analyst (Priyanshu Sharma)")
    print("==================================================")
    parsed_1 = parser.parse_resume(DATA_ANALYST_RESUME.encode('utf-8'), "Priyanshu_Sharma_DataAnalyst.pdf")
    
    assert "PRIYANSHU SHARMA" in parsed_1["personal"]["name"].upper(), f"Name error: {parsed_1['personal']['name']}"
    assert "DATA ANALYST" in parsed_1["personal"]["headline"].upper(), f"Headline error: {parsed_1['personal']['headline']}"
    assert "FULL-STACK" not in parsed_1["personal"]["headline"].upper(), "Data Analyst mislabeled as Full-Stack!"
    assert parsed_1["personal"]["email"] == "priyanshu.sharma@example.com"
    assert parsed_1["personal"]["location"] == "Bangalore, India"
    assert "priyanshu-insights.dev" in parsed_1["personal"]["website"]
    assert len(parsed_1["skills"]["data"]) > 0 or len(parsed_1["skills"]["programming"]) > 0
    assert len(parsed_1["experience"]) == 2, f"Expected 2 experience items, got {len(parsed_1['experience'])}"
    assert "FinTech Dynamics" in parsed_1["experience"][0]["company"]
    assert len(parsed_1["languages"]) >= 2
    
    # E2E generate API call
    payload_1 = {
        "fullName": parsed_1["personal"]["name"],
        "target_role": parsed_1["personal"]["headline"],
        "headline": parsed_1["personal"]["headline"],
        "resume_data": parsed_1,
        "theme": "midnight-navy"
    }
    req = urllib.request.Request(
        "http://127.0.0.1:5000/api/portfolio/generate",
        data=json.dumps(payload_1).encode('utf-8'),
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req) as resp:
        res = json.loads(resp.read().decode('utf-8'))
    assert res["success"] is True
    p1 = res["data"]
    p1_str = json.dumps(p1)
    for term in FORBIDDEN_TERMS:
        assert term not in p1_str, f"Forbidden term '{term}' found in Data Analyst portfolio!"
    assert "Data Analyst" in (p1.get("personal", {}).get("headline") or p1.get("headline", ""))
    print(f"   [PASS] Generated Data Analyst Portfolio for {p1['name']}")

    # ==========================================
    # TEST 2: AI/ML Researcher (Dr. David Chen)
    # ==========================================
    print("\n==================================================")
    print("TEST 2: AI/ML Researcher (Dr. David Chen)")
    print("==================================================")
    parsed_2 = parser.parse_resume(AIML_RESEARCHER_RESUME.encode('utf-8'), "David_Chen_AI.pdf")
    assert "DAVID CHEN" in parsed_2["personal"]["name"].upper()
    assert "AI" in parsed_2["personal"]["headline"].upper() or "RESEARCH" in parsed_2["personal"]["headline"].upper()
    assert parsed_2["personal"]["location"] == "Seattle, WA"
    assert len(parsed_2["experience"]) == 1
    assert "NeuralEdge Labs" in parsed_2["experience"][0]["company"]
    assert len(parsed_2["education"]) == 1
    assert "Ph.D." in parsed_2["education"][0]["degree"]

    payload_2 = {
        "fullName": parsed_2["personal"]["name"],
        "target_role": parsed_2["personal"]["headline"],
        "headline": parsed_2["personal"]["headline"],
        "resume_data": parsed_2
    }
    req2 = urllib.request.Request(
        "http://127.0.0.1:5000/api/portfolio/generate",
        data=json.dumps(payload_2).encode('utf-8'),
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req2) as resp:
        res2 = json.loads(resp.read().decode('utf-8'))
    assert res2["success"] is True
    p2 = res2["data"]
    p2_str = json.dumps(p2)
    for term in FORBIDDEN_TERMS:
        assert term not in p2_str, f"Forbidden term '{term}' found in AI Researcher portfolio!"
    print(f"   [PASS] Generated AI Researcher Portfolio for {p2['name']}")

    # ==========================================
    # TEST 3: Software Developer (Marcus Vance)
    # ==========================================
    print("\n==================================================")
    print("TEST 3: Software Developer (Marcus Vance)")
    print("==================================================")
    parsed_3 = parser.parse_resume(SOFTWARE_DEV_RESUME.encode('utf-8'), "Marcus_Vance.pdf")
    assert "MARCUS VANCE" in parsed_3["personal"]["name"].upper()
    assert "SOFTWARE" in parsed_3["personal"]["headline"].upper() or "FULL-STACK" in parsed_3["personal"]["headline"].upper()
    assert "CloudSphere Systems" in parsed_3["experience"][0]["company"]

    payload_3 = {
        "fullName": parsed_3["personal"]["name"],
        "headline": parsed_3["personal"]["headline"],
        "resume_data": parsed_3
    }
    req3 = urllib.request.Request(
        "http://127.0.0.1:5000/api/portfolio/generate",
        data=json.dumps(payload_3).encode('utf-8'),
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req3) as resp:
        res3 = json.loads(resp.read().decode('utf-8'))
    assert res3["success"] is True
    p3 = res3["data"]
    p3_str = json.dumps(p3)
    for term in FORBIDDEN_TERMS:
        assert term not in p3_str, f"Forbidden term '{term}' found in Developer portfolio!"
    print(f"   [PASS] Generated Software Developer Portfolio for {p3['name']}")

    # ==========================================
    # TEST 4: Student / Fresher with ZERO Experience (Aaliyah Patel)
    # ==========================================
    print("\n==================================================")
    print("TEST 4: Student / Fresher with ZERO Experience (Aaliyah Patel)")
    print("==================================================")
    parsed_4 = parser.parse_resume(STUDENT_FRESHER_RESUME.encode('utf-8'), "Aaliyah_Patel_Student.pdf")
    assert "AALIYAH PATEL" in parsed_4["personal"]["name"].upper()
    assert len(parsed_4["experience"]) == 0, f"ZERO-EXPERIENCE VIOLATION: Parser extracted {parsed_4['experience']}"
    assert len(parsed_4["education"]) >= 1
    assert "Pune Institute" in parsed_4["education"][0]["institution"]
    assert len(parsed_4["certifications"]) >= 1
    assert len(parsed_4["achievements"]) >= 1
    assert len(parsed_4["languages"]) >= 2

    payload_4 = {
        "fullName": parsed_4["personal"]["name"],
        "headline": parsed_4["personal"]["headline"],
        "resume_data": parsed_4
    }
    req4 = urllib.request.Request(
        "http://127.0.0.1:5000/api/portfolio/generate",
        data=json.dumps(payload_4).encode('utf-8'),
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req4) as resp:
        res4 = json.loads(resp.read().decode('utf-8'))
    assert res4["success"] is True
    p4 = res4["data"]
    p4_str = json.dumps(p4)
    for term in FORBIDDEN_TERMS:
        assert term not in p4_str, f"Forbidden term '{term}' found in Student portfolio!"

    # ZERO-HALLUCINATION EXPERIENCE ASSERTION:
    # Must NOT fabricate any work history for a student who has none!
    assert len(p4.get("experience", [])) == 0, (
        f"CRITICAL ZERO-HALLUCINATION FAILURE! Student with 0 experience got fabricated experience: {p4.get('experience')}"
    )
    assert len(p4.get("certifications", [])) >= 1, "Certifications missing from student portfolio"
    assert len(p4.get("achievements", [])) >= 1, "Achievements missing from student portfolio"
    print(f"   [PASS] Fresher Portfolio generated with ZERO hallucinated experience for {p4['name']}")
    print(f"   Experience length: {len(p4.get('experience', []))} (Properly empty!)")
    print(f"   Education: {p4.get('education')}")
    print(f"   Certifications: {p4.get('certifications')}")
    print(f"   Achievements: {p4.get('achievements')}")

    # ==========================================
    # TEST 5: User Isolation and Reset
    # ==========================================
    print("\n==================================================")
    print("TEST 5: Multi-user isolation & reset")
    print("==================================================")
    # Test reset endpoint
    reset_req = urllib.request.Request(
        "http://127.0.0.1:5000/api/portfolio/reset",
        data=b"{}",
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(reset_req) as reset_resp:
        reset_res = json.loads(reset_resp.read().decode('utf-8'))
    assert reset_res["success"] is True

    # After reset, non-existent portfolio should return 404, NOT fallback to another user
    try:
        urllib.request.urlopen("http://127.0.0.1:5000/api/portfolio/non-existent-user-12345")
        assert False, "Expected 404 for non-existent portfolio slug!"
    except urllib.error.HTTPError as e:
        assert e.code == 404, f"Expected 404, got {e.code}"
        print("   [PASS] 404 returned properly for non-existent portfolio slug (no cross-user leakage).")

    print("\n==================================================")
    print("ALL 5 END-TO-END VERIFICATION TESTS PASSED SUCCESSFULLY!")
    print("==================================================")

if __name__ == '__main__':
    test_all_profiles()
