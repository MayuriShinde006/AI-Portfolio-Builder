import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Share2,
  Download,
  Github,
  Linkedin,
  Mail,
  ExternalLink,
  Code2,
  Star,
  Sparkles,
  Award,
  Briefcase,
  GraduationCap,
  Sun,
  Moon,
  AlertCircle,
  Phone,
  MapPin,
  Globe,
  Languages,
  X,
  Send,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import Button from '../components/Button';
import { apiService } from '../services/api';

export const PortfolioPreviewPage = () => {
  const location = useLocation();
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [copied, setCopied] = useState(false);
  const [exported, setExported] = useState(false);

  // Load portfolio from React Router state, or localStorage
  const [portfolio, setPortfolio] = useState(() => {
    if (location.state?.portfolio) return location.state.portfolio;
    try {
      const stored = localStorage.getItem('generated_portfolio');
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore
    }
    return null;
  });

  // If no portfolio in state or local storage, attempt to fetch the latest from backend
  useEffect(() => {
    if (!portfolio) {
      apiService
        .getLatestPortfolio()
        .then((res) => {
          if (res && res.success && res.data) {
            setPortfolio(res.data);
            localStorage.setItem('generated_portfolio', JSON.stringify(res.data));
          }
        })
        .catch(() => {
          // No portfolio generated yet on backend
        });
    }
  }, [portfolio]);

  const getInitials = (name) => {
    if (!name || name === 'Developer') return 'DEV';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'DEV';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const handleCopyLink = () => {
    const slug = portfolio?.slug || 'portfolio';
    const shareUrl = `${window.location.origin}/portfolio?id=${slug}`;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportJson = () => {
    if (!portfolio) return;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(portfolio, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${portfolio.slug || 'portfolio'}-profile.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setExported(true);
    setTimeout(() => setExported(false), 2000);
  };

  // Real SMTP Contact Modal States
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailStatus, setEmailStatus] = useState({ type: null, message: '' });

  const handleSendEmail = async (e) => {
    e.preventDefault();
    setEmailStatus({ type: null, message: '' });

    if (!contactForm.name.trim()) {
      setEmailStatus({ type: 'error', message: 'Please enter your name.' });
      return;
    }
    if (!contactForm.email.trim() || !contactForm.email.includes('@')) {
      setEmailStatus({ type: 'error', message: 'Please enter a valid email address.' });
      return;
    }
    const recipient = candidateEmail;
    if (!recipient) {
      setEmailStatus({ type: 'error', message: 'This candidate has not provided an email address.' });
      return;
    }
    if (!contactForm.message.trim() || contactForm.message.trim().length < 5) {
      setEmailStatus({ type: 'error', message: 'Please enter a message (at least 5 characters).' });
      return;
    }

    setIsSendingEmail(true);
    try {
      const payload = {
        name: contactForm.name.trim(),
        email: contactForm.email.trim(),
        to: recipient,
        subject: contactForm.subject.trim() || `Portfolio Inquiry from ${contactForm.name.trim()}`,
        message: contactForm.message.trim()
      };

      const res = await apiService.sendEmail(payload);
      if (res && res.success) {
        setEmailStatus({
          type: 'success',
          message: res.message || 'Message sent successfully.'
        });
        setContactForm({ name: '', email: '', subject: '', message: '' });
      } else {
        setEmailStatus({
          type: 'error',
          message: res.message || 'Failed to deliver message. Please try again.'
        });
      }
    } catch (err) {
      console.error('[Send Contact Email Error]:', err);
      setEmailStatus({
        type: 'error',
        message: err.message || 'Unable to connect to email server.'
      });
    } finally {
      setIsSendingEmail(false);
    }
  };

  // Universal structured candidate data getters
  const personal = portfolio?.personal || {};
  const contact = portfolio?.contact || {};
  const candidateName = personal.name || portfolio?.name || (portfolio ? 'Developer' : 'Portfolio Preview');
  const candidateTitle = personal.headline || portfolio?.headline || portfolio?.title || '';
  const candidateLocation = personal.location || portfolio?.location || '';
  const candidateSummary = portfolio?.summary || '';

  // Universal 9-category skills dictionary unpacking
  let candidateSkillsCategorized = [];
  let candidateSkills = [];

  if (Array.isArray(portfolio?.skills_categorized) && portfolio.skills_categorized.length > 0) {
    candidateSkillsCategorized = portfolio.skills_categorized;
    candidateSkills = portfolio.skills_categorized.flatMap((c) => c.skills || []);
  } else if (portfolio?.skills && typeof portfolio.skills === 'object' && !Array.isArray(portfolio.skills)) {
    const categoryLabels = {
      programming: 'Programming Languages',
      frameworks: 'Frameworks & Web',
      databases: 'Databases & Storage',
      libraries: 'Libraries & Packages',
      tools: 'Tools & Platforms',
      cloud: 'Cloud & DevOps',
      data: 'Data Analytics & Visualization',
      ai_ml: 'AI & Machine Learning',
      other: 'Other Competencies'
    };
    for (const [key, list] of Object.entries(portfolio.skills)) {
      if (Array.isArray(list) && list.length > 0) {
        candidateSkillsCategorized.push({
          category: categoryLabels[key] || key.replace('_', ' ').toUpperCase(),
          skills: list
        });
        candidateSkills.push(...list);
      }
    }
  } else if (Array.isArray(portfolio?.skills)) {
    candidateSkills = portfolio.skills;
  }

  const candidateProjects = Array.isArray(portfolio?.projects) ? portfolio.projects : [];
  const candidateExperience = Array.isArray(portfolio?.experience) ? portfolio.experience : [];
  const candidateEducation = portfolio?.education || [];
  const candidateCertifications = Array.isArray(portfolio?.certifications) ? portfolio.certifications : [];
  const candidateAchievements = Array.isArray(portfolio?.achievements) ? portfolio.achievements : [];
  const candidateLanguages = Array.isArray(portfolio?.languages) ? portfolio.languages : [];

  const candidateGithub = (personal.github || contact.github || portfolio?.github || portfolio?.github_username || '')
    .replace(/^https?:\/\/github\.com\//, '')
    .replace(/\/$/, '')
    .replace(/^@/, '');
  const candidateLinkedin = personal.linkedin || contact.linkedin || portfolio?.linkedin || portfolio?.linkedin_url || '';
  const candidateEmail = personal.email || contact.email || portfolio?.email || '';
  const candidatePhone = personal.phone || contact.phone || portfolio?.phone || '';
  const candidateWebsite = personal.website || contact.website || portfolio?.website || '';

  const hasEducation = Array.isArray(candidateEducation)
    ? candidateEducation.length > 0
    : Boolean(candidateEducation && candidateEducation !== 'Not provided');

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDarkMode ? 'bg-navy-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      {/* Top Preview Control Header */}
      <header
        className={`sticky top-0 z-50 border-b backdrop-blur-md transition-colors ${
          isDarkMode
            ? 'bg-slate-950/80 border-slate-800'
            : 'bg-white/80 border-slate-200 shadow-sm'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors ${
                isDarkMode
                  ? 'border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Exit Preview</span>
            </Link>
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                isDarkMode
                  ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20'
                  : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
              }`}
            >
              <Sparkles className="w-3 h-3 text-indigo-400" />
              <span>{portfolio ? 'Synthesized by Gemini AI' : 'Live Portfolio Template'}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-2 rounded-xl border transition-colors ${
                isDarkMode
                  ? 'border-slate-800 bg-slate-900 text-amber-300 hover:bg-slate-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
              title="Toggle Theme"
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={handleCopyLink}
              className={`inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-2 rounded-xl border transition-colors ${
                isDarkMode
                  ? 'border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Share2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>{copied ? 'Copied!' : 'Copy Link'}</span>
            </button>

            <Button
              onClick={handleExportJson}
              variant="primary"
              size="sm"
              icon={Download}
              iconPosition="left"
            >
              {exported ? 'Exported JSON!' : 'Export Code'}
            </Button>
          </div>
        </div>
      </header>

      {/* Notice Banner if visited without generating first */}
      {!portfolio && (
        <div className="bg-indigo-950/60 border-b border-indigo-500/30 px-4 py-3 text-center text-xs sm:text-sm text-indigo-200 flex items-center justify-center gap-2">
          <AlertCircle className="w-4 h-4 text-indigo-400 shrink-0" />
          <span>No portfolio has been generated yet. Upload your resume or connect GitHub to build your custom portfolio.</span>
          <Link to="/create" className="font-semibold text-white underline hover:text-indigo-300 ml-1">
            Create Now &rarr;
          </Link>
        </div>
      )}

      {/* Generated Portfolio Main Body */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-14 sm:space-y-20">
        {/* Developer Hero */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 p-1 shadow-xl shadow-indigo-600/20">
                <div
                  className={`w-full h-full rounded-[22px] flex items-center justify-center font-bold text-2xl tracking-wider ${
                    isDarkMode ? 'bg-slate-950 text-indigo-300' : 'bg-white text-indigo-600'
                  }`}
                >
                  {getInitials(candidateName)}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    {candidateName}
                  </h1>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" title="Open to opportunities" />
                </div>
                <p className="text-base sm:text-lg font-medium text-indigo-500 mt-0.5">
                  {candidateTitle}
                </p>
                {(candidateLocation || candidatePhone) && (
                  <div className={`flex items-center gap-3 text-xs sm:text-sm mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    {candidateLocation && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {candidateLocation}
                      </span>
                    )}
                    {candidatePhone && (
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        {candidatePhone}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Social & Contact Links */}
            <div className="flex items-center gap-2">
              {candidateGithub && (
                <a
                  href={candidateGithub.startsWith('http') ? candidateGithub : `https://github.com/${candidateGithub}`}
                  target="_blank"
                  rel="noreferrer"
                  title="GitHub"
                  className={`p-2.5 rounded-xl border transition-colors ${
                    isDarkMode
                      ? 'border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white'
                      : 'border-slate-200 bg-white hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <Github className="w-5 h-5" />
                </a>
              )}
              {candidateLinkedin && (
                <a
                  href={candidateLinkedin.startsWith('http') ? candidateLinkedin : `https://linkedin.com/in/${candidateLinkedin}`}
                  target="_blank"
                  rel="noreferrer"
                  title="LinkedIn"
                  className={`p-2.5 rounded-xl border transition-colors ${
                    isDarkMode
                      ? 'border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white'
                      : 'border-slate-200 bg-white hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <Linkedin className="w-5 h-5 text-blue-400" />
                </a>
              )}
              {candidateEmail && (
                <button
                  type="button"
                  onClick={() => {
                    setIsContactModalOpen(true);
                    setEmailStatus({ type: null, message: '' });
                  }}
                  title={`Send message to ${candidateName}`}
                  className={`p-2.5 rounded-xl border transition-colors ${
                    isDarkMode
                      ? 'border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white'
                      : 'border-slate-200 bg-white hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <Mail className="w-5 h-5 text-indigo-400" />
                </button>
              )}
              {candidateWebsite && (
                <a
                  href={candidateWebsite.startsWith('http') ? candidateWebsite : `https://${candidateWebsite}`}
                  target="_blank"
                  rel="noreferrer"
                  title="Personal Website"
                  className={`p-2.5 rounded-xl border transition-colors ${
                    isDarkMode
                      ? 'border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white'
                      : 'border-slate-200 bg-white hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <Globe className="w-5 h-5 text-indigo-400" />
                </a>
              )}
            </div>
          </div>

          {candidateSummary && (
            <p className={`text-base sm:text-lg leading-relaxed ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
              {candidateSummary}
            </p>
          )}
        </section>

        {/* Core Competencies & Skills */}
        {(candidateSkillsCategorized.length > 0 || candidateSkills.length > 0) && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-500" />
              Core Competencies & Stack
            </h2>

            {candidateSkillsCategorized.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {candidateSkillsCategorized.map((cat, idx) => (
                  <div
                    key={cat.category || idx}
                    className={`p-4 rounded-2xl border transition-all ${
                      isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                    }`}
                  >
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-400 mb-2.5">
                      {cat.category}
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {(cat.skills || []).map((skill) => (
                        <span
                          key={skill}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                            isDarkMode
                              ? 'bg-slate-800/80 border-slate-700/70 text-slate-200'
                              : 'bg-slate-50 border-slate-200 text-slate-800'
                          }`}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {candidateSkills.map((skill) => (
                  <span
                    key={skill}
                    className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium border transition-colors ${
                      isDarkMode
                        ? 'bg-slate-900 border-slate-800 text-slate-200 hover:border-indigo-500/50'
                        : 'bg-white border-slate-200 text-slate-800 hover:border-indigo-400 shadow-sm'
                    }`}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Featured Projects */}
        {candidateProjects.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
                <Code2 className="w-5 h-5 text-indigo-500" />
                Featured Projects
              </h2>
              <span className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Auto-synced from GitHub & Resume
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {candidateProjects.map((proj, idx) => {
                const projTitle = proj.title || proj.name || 'Featured Project';
                const projTech = proj.technologies || proj.tech || [];
                return (
                  <div
                    key={projTitle + idx}
                    className={`p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${
                      isDarkMode
                        ? 'bg-slate-900/70 border-slate-800 hover:border-indigo-500/50'
                        : 'bg-white border-slate-200 hover:border-indigo-300 shadow-sm'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-bold text-base">{projTitle}</h3>
                        {proj.link && proj.link !== '#' ? (
                          <a
                            href={proj.link}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:text-indigo-400 transition-colors"
                            title="Open repository / project link"
                          >
                            <ExternalLink className={`w-4 h-4 ${isDarkMode ? 'text-slate-500 hover:text-indigo-400' : 'text-slate-400'}`} />
                          </a>
                        ) : (
                          <ExternalLink className={`w-4 h-4 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`} />
                        )}
                      </div>
                      {proj.description && (
                        <p className={`text-xs sm:text-sm leading-relaxed mb-4 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                          {proj.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-slate-800/40 text-xs">
                      <div className="flex flex-wrap gap-1.5">
                        {projTech.map((t, tIdx) => (
                          <span
                            key={tIdx}
                            className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                              isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      {typeof proj.stars === 'number' && proj.stars > 0 && (
                        <span className="flex items-center gap-1 text-slate-400 text-xs shrink-0 ml-2">
                          <Star className="w-3 h-3 text-amber-400 fill-amber-400" /> {proj.stars}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Experience Section */}
        {candidateExperience.length > 0 && (
          <section className="space-y-6">
            <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-indigo-500" />
              Work History & Experience
            </h2>

            <div className="space-y-4">
              {candidateExperience.map((exp, idx) => {
                const title = exp.title || exp.role || 'Contributor';
                const dateRange = (exp.start_date || exp.end_date)
                  ? `${exp.start_date || ''}${exp.start_date && exp.end_date ? ' — ' : ''}${exp.end_date || ''}`
                  : (exp.period || '');
                const bulletList = Array.isArray(exp.description)
                  ? exp.description
                  : (typeof exp.description === 'string' && exp.description ? [exp.description] : (exp.summary ? [exp.summary] : []));
                const techList = Array.isArray(exp.technologies) ? exp.technologies : [];

                return (
                  <div
                    key={exp.company ? `${exp.company}-${idx}` : idx}
                    className={`p-5 rounded-2xl border space-y-3 ${
                      isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <div>
                        <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">{title}</h3>
                        <div className="flex items-center gap-2 mt-0.5 text-xs font-medium">
                          {exp.company && (
                            <span className={isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}>
                              {exp.company}
                            </span>
                          )}
                          {exp.location && (
                            <span className={`flex items-center gap-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                              • {exp.location}
                            </span>
                          )}
                        </div>
                      </div>
                      {dateRange ? (
                        <span className="text-xs font-semibold text-indigo-500 shrink-0">{dateRange}</span>
                      ) : null}
                    </div>

                    {bulletList.length > 0 && (
                      <ul className={`space-y-1.5 list-disc list-inside text-xs sm:text-sm leading-relaxed ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                        {bulletList.map((bullet, bIdx) => (
                          <li key={bIdx}>{bullet}</li>
                        ))}
                      </ul>
                    )}

                    {techList.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {techList.map((t, tIdx) => (
                          <span
                            key={tIdx}
                            className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                              isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Education & Credentials Section */}
        {(hasEducation || candidateCertifications.length > 0 || candidateAchievements.length > 0 || candidateLanguages.length > 0) && (
          <section className="space-y-6">
            <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-indigo-500" />
              Education & Credentials
            </h2>

            <div className="space-y-4">
              {hasEducation && (
                <div className="space-y-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400 block">
                    Formal Education
                  </span>
                  {Array.isArray(candidateEducation) ? (
                    candidateEducation.map((edu, idx) => {
                      if (typeof edu === 'string') {
                        return (
                          <div
                            key={idx}
                            className={`p-5 rounded-2xl border ${
                              isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                            }`}
                          >
                            <p className={`text-sm ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                              {edu}
                            </p>
                          </div>
                        );
                      }
                      const degreeText = edu.degree || 'Degree';
                      const fieldText = edu.field ? ` in ${edu.field}` : '';
                      const dateRange = (edu.start_year || edu.end_year)
                        ? `${edu.start_year ? `${edu.start_year} — ` : ''}${edu.end_year || 'Present'}`
                        : (edu.year || '');
                      const score = edu.percentage_or_cgpa || edu.score;

                      return (
                        <div
                          key={idx}
                          className={`p-5 rounded-2xl border ${
                            isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-1">
                            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
                              {degreeText}{fieldText}
                            </h3>
                            {dateRange && (
                              <span className="text-xs font-semibold text-indigo-500 shrink-0">
                                {dateRange}
                              </span>
                            )}
                          </div>
                          {(edu.institution || edu.location) && (
                            <p className={`text-xs sm:text-sm font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                              {edu.institution}{edu.location ? ` • ${edu.location}` : ''}
                            </p>
                          )}
                          <div className="flex flex-wrap gap-2 mt-2">
                            {score && (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                                Grade / Score: {score}
                              </span>
                            )}
                            {edu.status && (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                                {edu.status}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div
                      className={`p-5 rounded-2xl border ${
                        isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                      }`}
                    >
                      <p className={`text-sm ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                        {candidateEducation}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {candidateCertifications.length > 0 && (
                <div
                  className={`p-5 rounded-2xl border ${
                    isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                  }`}
                >
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400 block mb-2">
                    Verified Certifications
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {candidateCertifications.map((cert, idx) => (
                      <div
                        key={idx}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium border ${
                          isDarkMode
                            ? 'bg-slate-800/80 border-slate-700 text-slate-200'
                            : 'bg-slate-100 border-slate-200 text-slate-800'
                        }`}
                      >
                        <Award className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>{typeof cert === 'string' ? cert : cert.name || JSON.stringify(cert)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {candidateAchievements.length > 0 && (
                <div
                  className={`p-5 rounded-2xl border ${
                    isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                  }`}
                >
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400 block mb-2">
                    Achievements & Honors
                  </span>
                  <ul className="space-y-1.5 list-disc list-inside text-xs sm:text-sm text-slate-300">
                    {candidateAchievements.map((ach, idx) => (
                      <li key={idx}>{typeof ach === 'string' ? ach : ach.title || JSON.stringify(ach)}</li>
                    ))}
                  </ul>
                </div>
              )}

              {candidateLanguages.length > 0 && (
                <div
                  className={`p-5 rounded-2xl border ${
                    isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                  }`}
                >
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400 block mb-2">
                    Languages
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {candidateLanguages.map((lang, idx) => (
                      <div
                        key={idx}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium border ${
                          isDarkMode
                            ? 'bg-slate-800/80 border-slate-700 text-slate-200'
                            : 'bg-slate-100 border-slate-200 text-slate-800'
                        }`}
                      >
                        <Languages className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span>{typeof lang === 'string' ? lang : lang.name || JSON.stringify(lang)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Contact CTA */}
        <section
          className={`p-8 rounded-3xl border text-center space-y-4 ${
            isDarkMode
              ? 'bg-gradient-to-b from-slate-900 to-navy-950 border-slate-800'
              : 'bg-indigo-50/50 border-indigo-100'
          }`}
        >
          <h3 className="text-2xl font-bold tracking-tight">Let's Connect & Collaborate</h3>
          <p className={`text-sm max-w-md mx-auto ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            {candidateSummary
              ? `Interested in technical collaboration or exploring opportunities with ${candidateName}? Feel free to get in touch directly.`
              : "Interested in technical collaboration or exploring opportunities? Reach out directly."}
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            {candidateEmail && (
              <Button
                onClick={() => {
                  setIsContactModalOpen(true);
                  setEmailStatus({ type: null, message: '' });
                }}
                variant="primary"
                size="md"
                icon={Mail}
                iconPosition="left"
              >
                Send Email
              </Button>
            )}
            {candidateLinkedin && (
              <Button
                href={candidateLinkedin.startsWith('http') ? candidateLinkedin : `https://linkedin.com/in/${candidateLinkedin}`}
                variant="secondary"
                size="md"
                icon={Linkedin}
                iconPosition="left"
              >
                Connect on LinkedIn
              </Button>
            )}
            {!candidateEmail && !candidateLinkedin && (
              <Button
                to="/create"
                variant="primary"
                size="md"
                icon={Sparkles}
                iconPosition="left"
              >
                Build Your AI Portfolio
              </Button>
            )}
          </div>
        </section>
      </main>

      {/* Real SMTP Contact / Send Mail Modal */}
      {isContactModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden transition-all ${
              isDarkMode
                ? 'bg-slate-900 border-slate-800 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900 shadow-xl'
            }`}
          >
            {/* Modal Header */}
            <div className={`p-6 pb-4 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`}>
              <div>
                <h3 className="text-lg font-bold">Contact {candidateName}</h3>
                <p className="text-xs text-indigo-400 font-medium mt-0.5 flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" />
                  <span>To: {candidateEmail}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsContactModalOpen(false);
                  setEmailStatus({ type: null, message: '' });
                }}
                className={`p-2 rounded-xl transition-colors ${
                  isDarkMode ? 'hover:bg-slate-800 text-slate-400 hover:text-white' : 'hover:bg-slate-100 text-slate-500'
                }`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSendEmail} className="p-6 space-y-4">
              {/* Feedback Alert Banners */}
              {emailStatus.type === 'error' && (
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs sm:text-sm flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-semibold">Message Not Sent</strong>
                    <span>{emailStatus.message}</span>
                  </div>
                </div>
              )}

              {emailStatus.type === 'success' && (
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs sm:text-sm flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-semibold">Message Delivered</strong>
                    <span>{emailStatus.message}</span>
                  </div>
                </div>
              )}

              <div>
                <label className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Morgan"
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  disabled={isSendingEmail}
                  className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors ${
                    isDarkMode
                      ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500'
                      : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                  }`}
                />
              </div>

              <div>
                <label className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  Your Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  disabled={isSendingEmail}
                  className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors ${
                    isDarkMode
                      ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500'
                      : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                  }`}
                />
                <span className={`text-[11px] block mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  {candidateName} will reply directly to this address.
                </span>
              </div>

              <div>
                <label className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  Subject
                </label>
                <input
                  type="text"
                  placeholder={`Opportunity Inquiry for ${candidateName}`}
                  value={contactForm.subject}
                  onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  disabled={isSendingEmail}
                  className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors ${
                    isDarkMode
                      ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500'
                      : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                  }`}
                />
              </div>

              <div>
                <label className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  Message *
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder={`Hi ${candidateName}, I came across your portfolio and would like to connect regarding...`}
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  disabled={isSendingEmail}
                  className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors resize-none ${
                    isDarkMode
                      ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500'
                      : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                  }`}
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsContactModalOpen(false);
                    setEmailStatus({ type: null, message: '' });
                  }}
                  disabled={isSendingEmail}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                    isDarkMode
                      ? 'border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSendingEmail || !contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white shadow-lg shadow-indigo-600/25 transition-all"
                >
                  {isSendingEmail ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending Email...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PortfolioPreviewPage;
