import React, { useState } from 'react';
import { Sparkles, ArrowRight, Play, CheckCircle2, ShieldCheck, Zap, X } from 'lucide-react';
import Button from './Button';
import Container from './Container';
import PortfolioMockup from './PortfolioMockup';

export const Hero = () => {
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <section className="relative bg-navy-900 bg-grid-pattern pt-12 pb-20 sm:pt-16 sm:pb-28 lg:pt-20 lg:pb-32 overflow-hidden border-b border-slate-800/80">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] sm:w-[800px] h-[350px] bg-gradient-to-tr from-indigo-600/20 via-purple-600/15 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Copy & CTAs */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            {/* Powered by Gemini Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-indigo-500/30 shadow-md shadow-indigo-950/40 text-xs font-semibold text-indigo-300 backdrop-blur-md">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500" />
              </span>
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Powered by Gemini</span>
            </div>

            {/* Main Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.1]">
              AI Portfolio Builder
            </h1>

            {/* Supporting Heading */}
            <h2 className="text-xl sm:text-2xl font-semibold text-indigo-200/90 leading-snug">
              Turn your GitHub, LinkedIn and resume into a professional portfolio — powered by AI.
            </h2>

            {/* Additional Description */}
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl mx-auto lg:mx-0">
              Build a stunning portfolio website that showcases your skills, projects and achievements with the power of Generative AI.
            </p>

            {/* Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Button
                to="/create"
                variant="primary"
                size="lg"
                icon={ArrowRight}
                iconPosition="right"
                className="w-full sm:w-auto text-base px-8 py-3.5 shadow-indigo-600/30"
              >
                Create My Portfolio
              </Button>
              <Button
                onClick={() => setDemoOpen(true)}
                variant="secondary"
                size="lg"
                icon={Play}
                iconPosition="left"
                className="w-full sm:w-auto text-base px-6 py-3.5"
              >
                Watch Demo
              </Button>
            </div>

            {/* Trust Highlights */}
            <div className="pt-6 border-t border-slate-800/80 grid grid-cols-3 gap-3 text-left">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-xs text-slate-300 font-medium">100% Automated</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-indigo-400 shrink-0" />
                <span className="text-xs text-slate-300 font-medium">ATS Optimized</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="text-xs text-slate-300 font-medium">Instant Live Link</span>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Mockup */}
          <div className="lg:col-span-6 lg:pl-4">
            <PortfolioMockup />
          </div>
        </div>
      </Container>

      {/* Watch Demo Modal */}
      {demoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-white text-lg">AI Portfolio Builder in Action</h3>
              </div>
              <button
                onClick={() => setDemoOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video bg-slate-950 rounded-xl border border-slate-800 flex flex-col items-center justify-center p-6 text-center">
              <div className="w-14 h-14 rounded-full bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 mb-3">
                <Play className="w-6 h-6 ml-1 text-indigo-400" />
              </div>
              <h4 className="text-white font-semibold mb-1">Interactive Walkthrough</h4>
              <p className="text-xs text-slate-400 max-w-sm mb-4">
                Watch how AI parses your GitHub repositories, extracts verified skills from your resume, and formats a responsive portfolio in under 60 seconds.
              </p>
              <Button
                to="/create"
                variant="primary"
                size="sm"
                onClick={() => setDemoOpen(false)}
              >
                Try It Live Now
              </Button>
            </div>
            <div className="flex justify-end pt-2">
              <Button variant="ghostDark" size="sm" onClick={() => setDemoOpen(false)}>
                Close Preview
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Hero;
