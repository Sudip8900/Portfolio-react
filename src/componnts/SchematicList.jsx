import React from 'react';
import { Icon } from '@iconify/react';

export const SchematicScrollBox = ({ children, className = '' }) => {
  return (
    <div
      data-lenis-prevent
      className={`flex-1 overflow-y-auto p-3 sm:p-4 scrollbar-thin scroll-container overscroll-contain relative bg-[#111111]/[0.02] ${className}`}
    >
      <div className="flex flex-col gap-2.5 w-full">
        {children}
      </div>
    </div>
  );
};

export const SchematicItem = ({
  tag,
  title,
  badge,
  isActive = false,
  onMouseEnter,
  onMouseLeave,
  onClick,
  className = '',
}) => {
  return (
    <button
      type="button"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
      className={`group relative w-full rounded-xl px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer active:scale-[0.985] select-none ${
        isActive ? 'liquid-glass-btn-accent' : 'liquid-glass-btn'
      } ${className}`}
      style={{ fontFamily: '"Michroma", sans-serif' }}
    >
      {/* Left: Tag, Badge & Project Title */}
      <div className="flex flex-col items-start text-left min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span
            className={`text-[9px] font-mono tracking-[0.18em] uppercase font-bold transition-colors duration-200 ${
              isActive ? 'text-white/85' : 'text-neutral-500 group-hover:text-orange-600'
            }`}
          >
            {tag}
          </span>
          {badge && (
            <span
              className={`text-[8px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border transition-colors duration-200 ${
                isActive
                  ? 'border-white/35 bg-white/15 text-white'
                  : 'border-[#111111]/12 bg-white/70 text-[#111111]/80 group-hover:border-orange-500/35 group-hover:text-orange-600'
              }`}
            >
              {badge}
            </span>
          )}
        </div>

        <span
          className={`text-xs sm:text-[13px] font-black tracking-wider uppercase truncate max-w-full transition-colors duration-200 ${
            isActive ? 'text-white' : 'text-[#111111] group-hover:text-orange-600'
          }`}
        >
          {title}
        </span>
      </div>

      {/* Right: Circular Liquid Glass Launch Badge */}
      <span
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
          isActive
            ? 'bg-white/20 text-white border border-white/35 translate-x-0'
            : 'bg-white/75 text-[#111111]/65 border border-[#111111]/10 group-hover:bg-orange-500 group-hover:text-white group-hover:border-orange-400 group-hover:translate-x-0.5'
        }`}
      >
        <Icon icon="ion:arrow-up-right-box-outline" width="15" height="15" />
      </span>
    </button>
  );
};
