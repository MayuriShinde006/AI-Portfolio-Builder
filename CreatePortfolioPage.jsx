import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Github,
  Linkedin,
  FileUp,
  ArrowRight,
  ArrowLeft,
  Check,
  Cpu,
  Layers,
  Palette,
  Loader2,
  CheckCircle2,
  AlertCircle,
  FileText,
  Trash2,
  RefreshCw,
  UploadCloud,
  FileCheck,
  User,
  Mail,
  Briefcase
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Container from '../components/Container';
import Button from '../components/Button';
import { apiService } from '../services/api';

export const CreatePortfolioPage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);

  // Form states
  const [formData, setFormData] = useState({
    fullName: '',
    githubUsername: '',
    linkedinUrl: '',
    resumeFileName: '',
    resumeFileSize: '',
    resumeData: null,
    targetRole: '',
    theme: 'modern-dark',
  });

  // Resume Upload State: 'idle' | 'uploading' | 'success' | 'error'
  const [uploadStatus, setUploadStatus] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const processResumeFile = async (file) => {
    if (!file) return;

    setErrorMessage('');

    // Validate file extension
    const extension = file.name.split('.').pop().toLowerCase();
    if (!['pdf', 'docx'].includes(extension)) {
      setErrorMessage('Invalid file format. Please upload a PDF (.pdf) or Word document (.docx).');
      setUploadStatus('error');
      return;
    }

    // Validate max file size (10 MB = 10 * 1024 * 1024 bytes)
    const MAX_FILE_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_FILE_SIZE) {
      setErrorMessage(`File size (${formatFileSize(file.size)}) exceeds the 10MB limit. Please upload a smaller file.`);
      setUploadStatus('error');
      return;
    }

    // Clear any previous user's generated portfolio from storage (Requirement 17)
    localStorage.removeItem('generated_portfolio');
    sessionStorage.removeItem('generated_portfolio');

    // Set uploading state & store local file metadata immediately
    setUploadStatus('uploading');
    setFormData((prev) => ({
      ...prev,
      resumeFileName: file.name,
      resumeFileSize: formatFileSize(file.size),
    }));

    try {
      const uploadFormData = new FormData();
      uploadFormData.append('file', file);

      const response = await apiService.analyzeResume(uploadFormData);

      if (response && response.success) {
        const extracted = response.data;
        setUploadStatus('success');
        
        const personal = extracted.personal || {};
        const contact = extracted.contact || {};
        const extractedGithub = (personal.github || contact.github || extracted.github || '')
          .replace(/^https?:\/\/github\.com\//, '')
          .replace(/\/$/, '')
          .replace(/^@/, '');
        const extractedLinkedin = personal.linkedin || contact.linkedin || extracted.linkedin || '';

        setFormData((prev) => ({
          ...prev,
          fullName: personal.name || extracted.name || prev.fullName || '',
          targetRole: personal.headline || extracted.headline || extracted.title || prev.targetRole || '',
          resumeFileName: extracted.filename || file.name,
          resumeFileSize: extracted.file_size || formatFileSize(file.size),
          resumeData: extracted,
          githubUsername: extractedGithub || prev.githubUsername || '',
          linkedinUrl: extractedLinkedin || prev.linkedinUrl || '',
        }));
      } else {
        throw new Error(response?.message || 'Failed to extract resume details');
      }
    } catch (err) {
      console.error('Resume upload error:', err);
      setUploadStatus('error');
      setErrorMessage(
        err.message || 'Failed to parse resume. Please ensure the backend is running and try again.'
      );
    }
  };

  const handleLinkedInBlur = async () => {
    if (!formData.linkedinUrl || !formData.linkedinUrl.includes('linkedin.com')) return;
    try {
      const res = await apiService.analyzeLinkedIn(formData.linkedinUrl);
      if (res && res.success && res.data) {
        if (!formData.fullName && res.data.suggested_name) {
          handleInputChange('fullName', res.data.suggested_name);
        }
      }
    } catch (e) {
      console.warn('LinkedIn parse warning:', e);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      processResumeFile(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processResumeFile(file);
    }
  };

  const handleRemoveResume = (e) => {
    e?.stopPropagation();
    setUploadStatus('idle');
    setErrorMessage('');
    localStorage.removeItem('generated_portfolio');
    sessionStorage.removeItem('generated_portfolio');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setFormData((prev) => ({
      ...prev,
      fullName: '',
      targetRole: '',
      resumeFileName: '',
      resumeFileSize: '',
      resumeData: null,
      githubUsername: '',
      linkedinUrl: '',
    }));
  };

  const startGeneration = async () => {
    setIsGenerating(true);
    setGenerationStep(1);

    const stepTimer1 = setTimeout(() => setGenerationStep(2), 600);
    const stepTimer2 = setTimeout(() => setGenerationStep(3), 1400);

    try {
      const personal = formData.resumeData?.personal || {};
      const contact = formData.resumeData?.contact || {};

      const payload = {
        fullName: formData.fullName || personal.name || formData.resumeData?.name || '',
        name: formData.fullName || personal.name || formData.resumeData?.name || '',
        target_role: formData.targetRole || personal.headline || formData.resumeData?.headline || formData.resumeData?.title || '',
        headline: formData.targetRole || personal.headline || formData.resumeData?.headline || formData.resumeData?.title || '',
        github_username: (formData.githubUsername || personal.github || contact.github || '').trim(),
        linkedin_url: (formData.linkedinUrl || personal.linkedin || contact.linkedin || '').trim(),
        website: (personal.website || contact.website || '').trim(),
        theme: formData.theme || 'modern-dark',
        resume_data: formData.resumeData || null,
        location: personal.location || formData.resumeData?.location || '',
        email: personal.email || contact.email || '',
        phone: personal.phone || contact.phone || '',
      };

      const res = await apiService.generatePortfolio(payload);
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      setGenerationStep(4);

      if (res && res.success && res.data) {
        const portfolioData = res.data;
        localStorage.setItem('generated_portfolio', JSON.stringify(portfolioData));
        setTimeout(() => {
          setIsGenerating(false);
          navigate('/portfolio', { state: { portfolio: portfolioData } });
        }, 800);
      } else {
        throw new Error(res?.message || 'Failed to generate portfolio');
      }
    } catch (err) {
      console.error('Portfolio generation error:', err);
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      setIsGenerating(false);
      setErrorMessage(err.message || 'Generation failed. Please verify the backend is running and try again.');
    }
  };

  const stepsList = [
    { id: 1, name: 'Connect Data' },
    { id: 2, name: 'Select Style' },
    { id: 3, name: 'AI Generation' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-900 text-white">
      <Navbar />

      <main className="flex-grow py-12 sm:py-16">
        <Container>
          {/* Header */}
          <div className="max-w-2xl mx-auto text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-xs font-semibold text-indigo-300 mb-3">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>AI Portfolio Creation Wizard</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Build Your Intelligent Portfolio
            </h1>
            <p className="mt-2 text-slate-400 text-sm sm:text-base">
              Connect your data sources and let Gemini synthesize your achievements.
            </p>
          </div>

          {/* Stepper Header */}
          <div className="max-w-xl mx-auto mb-10">
            <div className="flex items-center justify-between relative">
              <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-0.5 bg-slate-800 -z-0" />
              {stepsList.map((step) => {
                const isPassed = currentStep > step.id;
                const isCurrent = currentStep === step.id;
                return (
                  <div key={step.id} className="relative z-10 flex flex-col items-center">
                    <button
                      onClick={() => !isGenerating && setCurrentStep(step.id)}
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                        isPassed
                          ? 'bg-emerald-500 text-slate-950 font-extrabold shadow-md shadow-emerald-500/20'
                          : isCurrent
                          ? 'bg-indigo-600 text-white ring-4 ring-indigo-500/20 shadow-lg shadow-indigo-600/30'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}
                    >
                      {isPassed ? <Check className="w-5 h-5 stroke-[3]" /> : step.id}
                    </button>
                    <span
                      className={`text-xs font-semibold mt-2 ${
                        isCurrent ? 'text-indigo-400' : isPassed ? 'text-slate-200' : 'text-slate-500'
                      }`}
                    >
                      {step.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Card Wrapper */}
          <div className="max-w-2xl mx-auto bg-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl relative">
            {/* Step 1: Connect Profiles */}
            {currentStep === 1 && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Github className="w-5 h-5 text-indigo-400" />
                    Connect Accounts & Resume
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Provide your profiles so the AI can automatically parse your skills and projects.
                  </p>
                </div>

                <div className="space-y-5">
                  {/* Full Name Input */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                        Full Name
                      </label>
                      <span className="text-[11px] text-slate-500">
                        Auto-detected from resume or enter manually
                      </span>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <User className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        value={formData.fullName}
                        onChange={(e) => handleInputChange('fullName', e.target.value)}
                        placeholder="e.g. Jane Doe"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  {/* GitHub Input */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      GitHub Username
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Github className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        value={formData.githubUsername}
                        onChange={(e) => handleInputChange('githubUsername', e.target.value)}
                        placeholder="e.g. octocat"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  {/* LinkedIn Input */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      LinkedIn Profile URL
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Linkedin className="w-4 h-4 text-blue-400" />
                      </div>
                      <input
                        type="url"
                        value={formData.linkedinUrl}
                        onChange={(e) => handleInputChange('linkedinUrl', e.target.value)}
                        onBlur={handleLinkedInBlur}
                        placeholder="https://linkedin.com/in/username"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  {/* Resume Upload Section */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                        Upload Resume (PDF / DOCX)
                      </label>
                      <span className="text-[11px] text-slate-500">
                        Max 10MB • Auto-parsed
                      </span>
                    </div>

                    {/* Hidden Real File Input */}
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      className="hidden"
                    />

                    {/* State 1: Success State with Parsed Details */}
                    {uploadStatus === 'success' && formData.resumeFileName ? (
                      <div className="rounded-2xl bg-slate-900/90 border border-indigo-500/40 p-5 space-y-4 shadow-lg shadow-indigo-950/30 animate-in fade-in duration-200">
                        {/* File Card Header */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shrink-0">
                              <FileCheck className="w-6 h-6 text-emerald-400" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-bold text-white max-w-[260px] sm:max-w-xs truncate">
                                  {formData.resumeFileName}
                                </span>
                                <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                                  <Check className="w-3 h-3 stroke-[3]" /> Analyzed
                                </span>
                              </div>
                              <span className="text-xs text-slate-400 mt-0.5 block">
                                {formData.resumeFileSize}
                              </span>
                            </div>
                          </div>

                          {/* Action Buttons: Change & Remove */}
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 hover:border-slate-600 transition-colors flex items-center gap-1"
                              title="Select another resume file"
                            >
                              <RefreshCw className="w-3 h-3 text-indigo-400" />
                              <span>Change</span>
                            </button>
                            <button
                              type="button"
                              onClick={handleRemoveResume}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 border border-slate-700 hover:border-rose-500/40 transition-colors"
                              title="Remove selected resume"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Extracted Information Display */}
                        {formData.resumeData && (
                          <div className="pt-3 border-t border-slate-800/80 space-y-3">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-slate-400 font-medium">Extracted Profile Insights:</span>
                              {formData.resumeData.experience_years && (
                                <span className="text-indigo-300 font-semibold bg-indigo-950/60 border border-indigo-500/30 px-2 py-0.5 rounded">
                                  {formData.resumeData.experience_years}+ Years Experience
                                </span>
                              )}
                            </div>

                            {/* Candidate Details Snippet */}
                            {(formData.resumeData.name || formData.resumeData.email) && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                {formData.resumeData.name && (
                                  <div className="flex items-center gap-1.5 text-slate-300 bg-slate-950/60 px-3 py-1.5 rounded-lg border border-slate-800">
                                    <User className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                                    <span className="truncate">{formData.resumeData.name}</span>
                                  </div>
                                )}
                                {formData.resumeData.email && (
                                  <div className="flex items-center gap-1.5 text-slate-300 bg-slate-950/60 px-3 py-1.5 rounded-lg border border-slate-800">
                                    <Mail className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                                    <span className="truncate">{formData.resumeData.email}</span>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Extracted Skills Chips */}
                            {formData.resumeData.skills && formData.resumeData.skills.length > 0 && (
                              <div>
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-1.5">
                                  Detected Skills ({formData.resumeData.skills.length})
                                </span>
                                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
                                  {formData.resumeData.skills.map((skill) => (
                                    <span
                                      key={skill}
                                      className="px-2 py-0.5 rounded-md text-xs font-medium bg-indigo-500/15 text-indigo-300 border border-indigo-500/30"
                                    >
                                      {skill}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      /* State 2: Dropzone / Uploading / Error State */
                      <div
                        onClick={() => uploadStatus !== 'uploading' && fileInputRef.current?.click()}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer group ${
                          isDragOver
                            ? 'border-indigo-500 bg-indigo-950/30 ring-4 ring-indigo-500/20'
                            : uploadStatus === 'error'
                            ? 'border-rose-500/60 bg-rose-950/10'
                            : 'border-slate-700 hover:border-indigo-500/70 bg-slate-900/50 hover:bg-slate-900/80'
                        }`}
                      >
                        {uploadStatus === 'uploading' ? (
                          /* Uploading & Parsing Loading State */
                          <div className="py-2 space-y-3">
                            <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center mx-auto text-indigo-400">
                              <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
                            </div>
                            <div>
                              <span className="text-sm font-semibold text-white block">
                                Analyzing & Parsing Resume...
                              </span>
                              <span className="text-xs text-slate-400 mt-1 block">
                                Extracting verified skills, career history, and contact metrics via backend engine
                              </span>
                            </div>
                          </div>
                        ) : (
                          /* Idle / Error State */
                          <div className="space-y-3">
                            <div
                              className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto transition-transform group-hover:scale-105 ${
                                uploadStatus === 'error'
                                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                                  : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                              }`}
                            >
                              {uploadStatus === 'error' ? (
                                <AlertCircle className="w-6 h-6" />
                              ) : (
                                <UploadCloud className="w-6 h-6" />
                              )}
                            </div>

                            <div>
                              <span className="text-sm font-semibold text-slate-200 block group-hover:text-indigo-300 transition-colors">
                                Click to browse or drag & drop your resume
                              </span>
                              <span className="text-xs text-slate-500 mt-1 block">
                                Accepts PDF (.pdf) or Word (.docx) • Up to 10MB
                              </span>
                            </div>

                            {/* Inline Error Message */}
                            {uploadStatus === 'error' && errorMessage && (
                              <div className="pt-2">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-rose-500/20 text-rose-300 border border-rose-500/30">
                                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                  {errorMessage}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => setCurrentStep(2)}
                    icon={ArrowRight}
                    iconPosition="right"
                  >
                    Continue to Theme
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2: Theme Selection & Target Role */}
            {currentStep === 2 && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Palette className="w-5 h-5 text-indigo-400" />
                    Choose Portfolio Aesthetic & Target Role
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Select the design theme and target job role for tailored AI copy generation.
                  </p>
                </div>

                {/* Target Role */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Target Role / Title
                  </label>
                  <input
                    type="text"
                    value={formData.targetRole}
                    onChange={(e) => handleInputChange('targetRole', e.target.value)}
                    placeholder="e.g. Senior Machine Learning Engineer"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {/* Theme Selector */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Visual Design Theme
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      {
                        id: 'modern-dark',
                        name: 'Midnight Navy (Recommended)',
                        desc: 'Deep indigo & slate with glowing micro-accents',
                      },
                      {
                        id: 'executive-light',
                        name: 'Executive Minimalist',
                        desc: 'Crisp white & graphite typography with clean lines',
                      },
                      {
                        id: 'cyber-neo',
                        name: 'Cyberpunk Aurora',
                        desc: 'Vibrant neon borders with dark glass cards',
                      },
                      {
                        id: 'studio-creative',
                        name: 'Studio Designer',
                        desc: 'Bold editorial layout designed for frontend & design engineers',
                      },
                    ].map((theme) => {
                      const isSelected = formData.theme === theme.id;
                      return (
                        <div
                          key={theme.id}
                          onClick={() => handleInputChange('theme', theme.id)}
                          className={`p-4 rounded-xl border cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-indigo-600/15 border-indigo-500 ring-2 ring-indigo-500/20'
                              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-semibold text-xs text-white">
                              {theme.name}
                            </span>
                            {isSelected && <Check className="w-4 h-4 text-indigo-400" />}
                          </div>
                          <p className="text-[11px] text-slate-400">{theme.desc}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-between">
                  <Button
                    variant="outlineDark"
                    size="md"
                    onClick={() => setCurrentStep(1)}
                    icon={ArrowLeft}
                    iconPosition="left"
                  >
                    Back
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => setCurrentStep(3)}
                    icon={ArrowRight}
                    iconPosition="right"
                  >
                    Review & Generate
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Review & Generate */}
            {currentStep === 3 && !isGenerating && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-indigo-400" />
                    Ready for AI Synthesis
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Gemini will combine your GitHub repositories, LinkedIn experiences, and resume into a unified portfolio.
                  </p>
                </div>

                {/* Summary card */}
                <div className="bg-slate-900/80 rounded-2xl p-5 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-800">
                    <span className="text-slate-400">Candidate Name</span>
                    <span className="font-semibold text-white">
                      {formData.fullName || formData.resumeData?.name || 'Will be auto-derived'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-800">
                    <span className="text-slate-400">GitHub Profile</span>
                    <span className="font-mono text-indigo-300">
                      {formData.githubUsername ? `@${formData.githubUsername}` : 'Not provided'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-800">
                    <span className="text-slate-400">Target Role</span>
                    <span className="font-medium text-white">{formData.targetRole}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-800">
                    <span className="text-slate-400">Resume File</span>
                    {formData.resumeFileName ? (
                      <div className="text-right">
                        <span className="font-medium text-emerald-400 flex items-center justify-end gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {formData.resumeFileName}
                        </span>
                        <span className="text-[11px] text-slate-400 block mt-0.5">
                          {formData.resumeFileSize}
                          {formData.resumeData?.skills?.length ? ` • ${formData.resumeData.skills.length} skills extracted` : ''}
                        </span>
                      </div>
                    ) : (
                      <span className="text-slate-500 italic">No resume uploaded (Optional)</span>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Theme</span>
                    <span className="font-medium text-indigo-300 capitalize">{formData.theme.replace('-', ' ')}</span>
                  </div>
                </div>

                {errorMessage && (
                  <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="p-4 rounded-xl bg-indigo-950/40 border border-indigo-500/20 text-xs text-indigo-200 flex items-start gap-3">
                  <AlertCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <p>
                    Generation synthesizes verified metrics, extracts high-impact repository highlights, and creates live interactive cards.
                  </p>
                </div>

                <div className="pt-4 flex items-center justify-between">
                  <Button
                    variant="outlineDark"
                    size="md"
                    onClick={() => setCurrentStep(2)}
                    icon={ArrowLeft}
                    iconPosition="left"
                  >
                    Back
                  </Button>
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={startGeneration}
                    icon={Sparkles}
                    iconPosition="right"
                    className="shadow-indigo-600/30"
                  >
                    Generate with Gemini AI
                  </Button>
                </div>
              </div>
            )}

            {/* In-Progress Generation State */}
            {isGenerating && (
              <div className="py-12 text-center space-y-6 animate-in fade-in duration-300">
                <div className="relative w-20 h-20 mx-auto">
                  <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20 animate-ping" />
                  <div className="w-20 h-20 rounded-full bg-indigo-600/20 border border-indigo-500/50 flex items-center justify-center">
                    <Loader2 className="w-10 h-10 text-indigo-400 animate-spin" />
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-white">Synthesizing Your Portfolio</h3>
                  <p className="text-sm text-slate-400">Gemini 1.5 Flash is orchestrating your assets...</p>
                </div>

                {/* Progress Checklist */}
                <div className="max-w-sm mx-auto space-y-2.5 text-left text-xs bg-slate-900 p-4 rounded-xl border border-slate-800">
                  <div className={`flex items-center gap-2 ${generationStep >= 1 ? 'text-emerald-400' : 'text-slate-500'}`}>
                    <CheckCircle2 className="w-4 h-4" /> Fetching GitHub top repositories & commit history
                  </div>
                  <div className={`flex items-center gap-2 ${generationStep >= 2 ? 'text-emerald-400' : 'text-slate-500'}`}>
                    <CheckCircle2 className="w-4 h-4" /> Parsing resume work history & core competencies
                  </div>
                  <div className={`flex items-center gap-2 ${generationStep >= 3 ? 'text-emerald-400' : 'text-slate-500'}`}>
                    <CheckCircle2 className="w-4 h-4" /> Generating ATS-optimized career highlights
                  </div>
                  <div className={`flex items-center gap-2 ${generationStep >= 4 ? 'text-emerald-400' : 'text-slate-500'}`}>
                    <CheckCircle2 className="w-4 h-4" /> Finalizing responsive preview layout
                  </div>
                </div>
              </div>
            )}
          </div>
        </Container>
      </main>

      <Footer />
    </div>
  );
};

export default CreatePortfolioPage;
