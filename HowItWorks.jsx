import React from 'react';
import { Link2, Cpu, Wand2, Share2, ArrowRight } from 'lucide-react';
import Container from './Container';

export const HowItWorks = () => {
  const steps = [
    {
      number: '01',
      title: 'Connect',
      description: 'Add your GitHub, LinkedIn and resume.',
      icon: Link2,
      badge: 'Step 1',
    },
    {
      number: '02',
      title: 'Analyze',
      description: 'AI analyzes your profile, projects and skills.',
      icon: Cpu,
      badge: 'Step 2',
    },
    {
      number: '03',
      title: 'Generate',
      description: 'Get a personalized professional portfolio with AI.',
      icon: Wand2,
      badge: 'Step 3',
    },
    {
      number: '04',
      title: 'Publish',
      description: 'Download or share your portfolio online.',
      icon: Share2,
      badge: 'Step 4',
    },
  ];

  return (
    <section id="how-it-works" className="py-20 sm:py-28 bg-white border-b border-slate-100">
      <Container>
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-xs font-semibold text-indigo-700 mb-3">
            <span>Seamless Workflow</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            How It Works
          </h2>
          <p className="mt-3 text-lg text-slate-600">
            Create your professional portfolio in four simple steps.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="relative">
          {/* Subtle connecting line across cards on desktop */}
          <div className="hidden lg:block absolute top-1/2 left-12 right-12 h-0.5 bg-gradient-to-r from-indigo-100 via-indigo-200 to-indigo-100 -translate-y-6 z-0" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 relative z-10">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.number}
                  className="group relative bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 hover:border-indigo-300 shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    {/* Top Row: Icon and Step Number */}
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 shadow-sm">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-3xl font-extrabold text-slate-200 group-hover:text-indigo-200 transition-colors font-mono">
                        {step.number}
                      </span>
                    </div>

                    {/* Step Title */}
                    <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors mb-2">
                      {step.title}
                    </h3>

                    {/* Step Description */}
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {step.description}
                    </p>
                  </div>

                  {/* Indicator & Arrow */}
                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-400">
                    <span className="uppercase tracking-wider text-[11px] text-indigo-600/80">
                      {step.badge}
                    </span>
                    {index < steps.length - 1 && (
                      <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
};

export default HowItWorks;
