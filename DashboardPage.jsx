import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ExternalLink,
  Eye,
  TrendingUp,
  Award,
  RefreshCw,
  Edit3,
  Share2,
  CheckCircle2,
  AlertTriangle,
  Github,
  FileText
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Container from '../components/Container';
import Button from '../components/Button';
import { apiService } from '../services/api';

export const DashboardPage = () => {
  const [copied, setCopied] = useState(false);
  const [portfolio, setPortfolio] = useState(() => {
    try {
      const stored = localStorage.getItem('generated_portfolio');
      if (stored) return JSON.parse(stored);
    } catch {}
    return null;
  });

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
        .catch(() => {});
    }
  }, [portfolio]);

  const getInitials = (name) => {
    if (!name || name === 'Developer') return 'DEV';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'DEV';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const personal = portfolio?.personal || {};
  const candidateName = personal.name || portfolio?.name || 'Your Portfolio';
  const candidateTitle = personal.headline || portfolio?.headline || portfolio?.title || '';
  const candidateSlug = portfolio?.slug || 'my-portfolio';
  let candidateSkills = [];
  if (Array.isArray(portfolio?.skills)) {
    candidateSkills = portfolio.skills.slice(0, 8);
  } else if (portfolio?.skills && typeof portfolio.skills === 'object') {
    candidateSkills = Object.values(portfolio.skills).flat().slice(0, 8);
  }
  const candidateSummary = portfolio?.summary || '';

  const handleCopyLink = () => {
    const url = `${window.location.origin}/portfolio?id=${candidateSlug}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <main className="flex-grow py-10 sm:py-14">
        <Container>
          {/* Welcome Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Portfolio Dashboard
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Live
                </span>
              </div>
              <p className="text-sm text-slate-400 mt-1">
                Manage your live AI portfolio, monitor visitor metrics, and view optimization insights.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                to="/portfolio"
                variant="primary"
                size="sm"
                icon={ExternalLink}
                iconPosition="right"
              >
                View Live Portfolio
              </Button>
              <Button
                to="/create"
                variant="secondary"
                size="sm"
                icon={RefreshCw}
                iconPosition="left"
              >
                Re-sync AI
              </Button>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 my-8">
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">AI Portfolio Score</span>
                <Award className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white">98</span>
                <span className="text-xs text-emerald-400 font-semibold">+6 pts this week</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">Top 5% among engineering profiles</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Profile Views</span>
                <Eye className="w-4 h-4 text-blue-400" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white">1,420</span>
                <span className="text-xs text-emerald-400 font-semibold">+18.4%</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">Recruiters from Google, Stripe, Meta</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">GitHub Repos Synced</span>
                <Github className="w-4 h-4 text-purple-400" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white">24</span>
                <span className="text-xs text-slate-400 font-medium">Active public repos</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">Auto-synced 2 hours ago</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Resume Downloads</span>
                <FileText className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white">89</span>
                <span className="text-xs text-emerald-400 font-semibold">+12 this week</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">ATS-compatible PDF exports</p>
            </div>
          </div>

          {/* Main Grid: Active Portfolio Card & AI Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Active Portfolio Snapshot */}
            <div className="lg:col-span-7 bg-slate-900/90 rounded-2xl border border-slate-800 p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-white">Active Portfolio Deployment</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {portfolio ? `URL: portfolio.ai/${candidateSlug}` : 'No live portfolio generated yet'}
                  </p>
                </div>
                <Button to="/portfolio" variant="primary" size="sm" icon={Eye} iconPosition="left">
                  Preview
                </Button>
              </div>

              {/* Mini Preview Frame */}
              <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 p-0.5">
                      <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center font-bold text-indigo-300">
                        {getInitials(candidateName)}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-sm">{candidateName}</h3>
                      <p className="text-xs text-indigo-300 font-medium">{candidateTitle}</p>
                    </div>
                  </div>
                  <span className="text-xs text-slate-400 font-mono">
                    Theme: {portfolio?.theme ? portfolio.theme.replace('-', ' ') : 'Midnight Navy'}
                  </span>
                </div>

                {candidateSummary && (
                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                    "{candidateSummary}"
                  </p>
                )}

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {candidateSkills.map((t) => (
                    <span key={t} className="px-2 py-0.5 rounded text-[11px] bg-slate-800 text-slate-300">
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button to="/create" variant="secondary" size="sm" icon={Edit3} iconPosition="left">
                  Customize Details
                </Button>
                <button
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5 text-indigo-400" />
                  {copied ? 'Copied Link!' : 'Copy Share Link'}
                </button>
              </div>
            </div>

            {/* Right: AI Score & Career Suggestions */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-400" />
                  <h3 className="font-bold text-white text-base">Gemini Career Optimization</h3>
                </div>

                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" /> High-Impact Repos Highlighted
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Your repos with stars and CI/CD workflows are pinned to the top of your portfolio.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
                      <AlertTriangle className="w-3.5 h-3.5" /> Skill Gap Opportunity
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Adding a Kubernetes or Docker production project would increase alignment with Lead AI Architect roles by +14%.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400">
                      <TrendingUp className="w-3.5 h-3.5" /> Suggested Career Target
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Primary fit: Staff Generative AI Engineer • Average market salary: $185k - $240k.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </main>

      <Footer />
    </div>
  );
};

export default DashboardPage;
