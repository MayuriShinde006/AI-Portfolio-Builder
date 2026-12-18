import React from 'react';
import {
  Github,
  Linkedin,
  FileText,
  Sparkles,
  ExternalLink,
  Code2,
  CheckCircle2,
  GitBranch,
  Star,
  Award,
  Terminal
} from 'lucide-react';
import { DEMO_PREVIEW_PROFILE } from '../demo/demoProfile';

export const PortfolioMockup = () => {
  const profile = DEMO_PREVIEW_PROFILE;

  return (
    <div className="relative w-full max-w-lg lg:max-w-none mx-auto">
      {/* Subtle background ambient glow */}
      <div className="absolute -inset-1.5 bg-gradient-to-r from-indigo-500/30 via-purple-500/20 to-pink-500/20 rounded-3xl blur-2xl opacity-75 animate-pulse-subtle -z-10" />

      {/* Floating Card Top Left: AI Portfolio Score */}
      <div className="absolute -top-5 -left-4 sm:-left-8 z-20 bg-slate-900/90 backdrop-blur-md border border-indigo-500/30 rounded-2xl p-3.5 shadow-xl shadow-indigo-950/50 flex items-center gap-3 animate-float-slow">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 flex items-center justify-center">
          <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
            <Award className="w-5 h-5 text-emerald-400" />
          </div>
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-300">ATS Alignment</span>
            <span className="text-[10px] font-bold px-1.5 py-0.2 bg-emerald-500/20 text-emerald-300 rounded border border-emerald-500/30">
              98%
            </span>
          </div>
          <p className="text-[11px] text-slate-400">FAANG Keyword Optimized</p>
        </div>
      </div>

      {/* Floating Card Bottom Right: Live GitHub Synced */}
      <div className="absolute -bottom-6 -right-4 sm:-right-6 z-20 bg-slate-900/90 backdrop-blur-md border border-indigo-500/30 rounded-2xl p-3.5 shadow-xl shadow-indigo-950/50 flex items-center gap-3 animate-float-delayed">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 p-0.5 flex items-center justify-center">
          <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
            <GitBranch className="w-5 h-5 text-indigo-400" />
          </div>
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-300">GitHub Verified</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <p className="text-[11px] text-slate-400">12 Public Repos Highlighted</p>
        </div>
      </div>

      {/* Main Mockup Container */}
      <div className="rounded-2xl sm:rounded-3xl border border-slate-700/60 bg-slate-900/90 backdrop-blur-xl shadow-2xl overflow-hidden">
        {/* Browser Top Bar */}
        <div className="px-4 py-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
          </div>
          <div className="px-4 py-1 rounded-full bg-slate-900/90 border border-slate-800 text-[11px] font-mono text-slate-400 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            portfolio.ai/preview-demo
          </div>
          <div className="flex items-center gap-1 text-slate-500">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          </div>
        </div>

        {/* Portfolio Content Preview */}
        <div className="p-5 sm:p-6 space-y-5">
          {/* Header Profile Section */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
            <div className="flex items-center gap-3.5">
              {/* Professional Abstract Avatar Placeholder */}
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 p-0.5 shadow-md shadow-indigo-600/30">
                  <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-indigo-300 font-bold text-lg">
                    {profile.initials}
                  </div>
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-slate-900 rounded-full" title="Available for hire" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-white text-base sm:text-lg">{profile.name}</h3>
                  <span className="text-[10px] font-medium px-2 py-0.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full">
                    {profile.badge}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-indigo-300/90 font-medium">
                  {profile.headline}
                </p>
                <p className="text-[11px] text-slate-400">
                  {profile.location}
                </p>
              </div>
            </div>

            {/* Social Action Chips */}
            <div className="flex items-center gap-1.5 self-end sm:self-center">
              <a
                href="#github"
                className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors border border-slate-700/60"
                title="GitHub Profile"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="#linkedin"
                className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors border border-slate-700/60"
                title="LinkedIn Profile"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="#resume"
                className="px-2.5 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 transition-colors border border-indigo-500/40 text-xs font-medium flex items-center gap-1"
                title="Download Resume"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Resume</span>
              </a>
            </div>
          </div>

          {/* Core Skills Chips */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Core Tech Stack
              </span>
              <span className="text-[11px] text-indigo-400 font-medium">
                AI Inferred
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800/90 text-slate-200 border border-slate-700/80 hover:border-indigo-500/50 hover:bg-slate-800 transition-all"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Featured Project Cards */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Featured Projects
              </span>
              <span className="text-[11px] text-slate-400">Auto-extracted from GitHub</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {profile.projects.map((proj, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-indigo-500/40 transition-all group">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-semibold text-xs text-white group-hover:text-indigo-300 transition-colors flex items-center gap-1.5">
                      {idx === 0 ? <Code2 className="w-3.5 h-3.5 text-indigo-400" /> : <Terminal className="w-3.5 h-3.5 text-purple-400" />}
                      {proj.title}
                    </span>
                    <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-slate-300" />
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2 mb-2">
                    {proj.description}
                  </p>
                  <div className="flex items-center gap-1.5">
                    {proj.tech.map((t) => (
                      <span key={t} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                        {t}
                      </span>
                    ))}
                    <span className="text-[10px] text-slate-500 ml-auto flex items-center gap-0.5">
                      <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" /> {proj.stars}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortfolioMockup;
