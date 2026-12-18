import React from 'react';

export const FeatureCard = ({
  icon: Icon,
  title,
  description,
  badge,
  gradient = 'from-indigo-500 to-purple-600',
  iconBg = 'bg-indigo-50 text-indigo-600 border-indigo-100',
}) => {
  return (
    <div className="group relative bg-white rounded-2xl p-7 sm:p-8 border border-slate-200/80 hover:border-indigo-300/80 shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 flex flex-col justify-between">
      {/* Top accent line visible on hover */}
      <div className="absolute top-0 left-8 right-8 h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-full" />

      <div>
        {/* Icon & Badge Row */}
        <div className="flex items-center justify-between mb-5">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-all duration-300 group-hover:scale-110 shadow-sm ${iconBg}`}>
            <Icon className="w-6 h-6" />
          </div>
          {badge && (
            <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
              {badge}
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors mb-2.5">
          {title}
        </h3>

        {/* Short Description */}
        <p className="text-sm text-slate-600 leading-relaxed">
          {description}
        </p>
      </div>

      {/* Interactive footer detail */}
      <div className="pt-5 mt-5 border-t border-slate-100 flex items-center text-xs font-semibold text-indigo-600 opacity-80 group-hover:opacity-100 transition-opacity">
        <span className="flex items-center gap-1 group-hover:gap-1.5 transition-all">
          Explore Capability &rarr;
        </span>
      </div>
    </div>
  );
};

export default FeatureCard;
