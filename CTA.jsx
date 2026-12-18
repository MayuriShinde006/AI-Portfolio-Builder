import React from 'react';
import { ArrowRight, Sparkles, CheckCircle } from 'lucide-react';
import Button from './Button';
import Container from './Container';

export const CTA = () => {
  return (
    <section className="py-20 sm:py-28 bg-white">
      <Container>
        <div className="relative rounded-3xl bg-gradient-to-b from-navy-900 via-slate-900 to-navy-950 p-8 sm:p-12 lg:p-16 text-center overflow-hidden border border-slate-800 shadow-2xl">
          {/* Subtle decorative glows */}
          <div className="absolute -top-24 -left-24 w-72 h-72 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-950/80 border border-indigo-500/30 text-xs font-semibold text-indigo-300">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Get Started in Under 2 Minutes</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
              Ready to Build Your AI-Powered Portfolio?
            </h2>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Showcase your skills, projects and achievements with a portfolio created intelligently by AI.
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                to="/create"
                variant="primary"
                size="lg"
                icon={ArrowRight}
                iconPosition="right"
                className="w-full sm:w-auto px-8 py-4 text-base font-semibold shadow-indigo-600/30"
              >
                Create My Portfolio
              </Button>
            </div>

            {/* Micro guarantees */}
            <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400 font-medium">
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-400" /> No coding required
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-400" /> Instant ATS-ready layout
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-400" /> Free to generate & preview
              </span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default CTA;
