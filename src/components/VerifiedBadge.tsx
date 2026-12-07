import React from 'react';
import { ShieldCheck, User, Eye, Sparkles } from 'lucide-react';
import { InformationSourceType } from '../types/index.ts';

interface VerifiedBadgeProps {
  source: InformationSourceType;
  size?: 'sm' | 'md';
  showDescription?: boolean;
}

export const VerifiedBadge: React.FC<VerifiedBadgeProps> = ({
  source,
  size = 'md',
  showDescription = false,
}) => {
  let colorClasses = '';
  let icon = null;
  let label = source;
  let description = '';

  switch (source) {
    case 'VERIFIED FACT':
      colorClasses = 'bg-emerald-50 text-emerald-800 border-emerald-300 ring-emerald-500/20';
      icon = <ShieldCheck className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />;
      description = 'Supported by authoritative official assessment or verified evidence.';
      break;

    case 'STUDENT-REPORTED':
      colorClasses = 'bg-sky-50 text-sky-800 border-sky-300 ring-sky-500/20';
      icon = <User className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />;
      description = 'Self-reported directly by the student.';
      break;

    case 'TEACHER-OBSERVED':
      colorClasses = 'bg-indigo-50 text-indigo-800 border-indigo-300 ring-indigo-500/20';
      icon = <Eye className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />;
      description = 'Recorded directly by an authorized faculty educator.';
      break;

    case 'AI-GENERATED':
    default:
      colorClasses = 'bg-amber-50 text-amber-800 border-amber-300 ring-amber-500/20';
      icon = <Sparkles className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />;
      description = 'Tentative educational hypothesis generated from analyzed profile data.';
      break;
  }

  const badgeSizeClass = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  return (
    <div className="inline-flex flex-col">
      <span
        title={description}
        className={`inline-flex items-center gap-1.5 font-semibold rounded-full border shadow-2xs select-none tracking-wide ${badgeSizeClass} ${colorClasses}`}
      >
        {icon}
        <span>{label}</span>
      </span>
      {showDescription && (
        <span className="text-[11px] text-[#475569] mt-0.5">{description}</span>
      )}
    </div>
  );
};
