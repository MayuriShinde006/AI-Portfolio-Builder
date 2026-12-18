import React from 'react';
import {
  Github,
  Brain,
  FileText,
  Layout,
  TrendingUp,
  Compass,
  Sparkles
} from 'lucide-react';
import Container from './Container';
import FeatureCard from './FeatureCard';

export const Features = () => {
  const featureList = [
    {
      title: 'GitHub Analysis',
      description: 'Fetch and analyze repositories, languages and contributions.',
      icon: Github,
      badge: 'Git Sync',
      iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    },
    {
      title: 'AI Profile Analysis',
      description: 'Understand your skills, experience and career goals.',
      icon: Brain,
      badge: 'Intelligence',
      iconBg: 'bg-purple-50 text-purple-600 border-purple-100',
    },
    {
      title: 'Resume Analysis',
      description: 'Extract useful information from your resume automatically.',
      icon: FileText,
      badge: 'Parser',
      iconBg: 'bg-blue-50 text-blue-600 border-blue-100',
    },
    {
      title: 'AI Portfolio Generation',
      description: 'Create a beautiful professional portfolio using AI.',
      icon: Layout,
      badge: 'GenAI',
      iconBg: 'bg-pink-50 text-pink-600 border-pink-100',
    },
    {
      title: 'Portfolio Score',
      description: 'Get an AI-powered score and improvement suggestions.',
      icon: TrendingUp,
      badge: 'Evaluation',
      iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    },
    {
      title: 'Career Suggestions',
      description: 'Discover suitable career roles and skill gaps.',
      icon: Compass,
      badge: 'Insights',
      iconBg: 'bg-amber-50 text-amber-600 border-amber-100',
    },
  ];

  return (
    <section id="features" className="py-20 sm:py-28 bg-slate-50/60 border-b border-slate-200/80">
      <Container>
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-indigo-100/80 border border-indigo-200 text-xs font-semibold text-indigo-800 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Intelligent Capabilities</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
            Everything You Need to Build Your Professional Identity
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto">
            From automated GitHub parsing to AI resume analysis and career alignment, our suite powers your next career leap.
          </p>
        </div>

        {/* Feature Cards Grid (6 cards) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {featureList.map((feature) => (
            <FeatureCard
              key={feature.title}
              title={feature.title}
              description={feature.description}
              icon={feature.icon}
              badge={feature.badge}
              iconBg={feature.iconBg}
            />
          ))}
        </div>
      </Container>
    </section>
  );
};

export default Features;
