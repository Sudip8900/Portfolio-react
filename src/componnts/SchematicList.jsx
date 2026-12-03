import React from 'react';
import { Icon } from '@iconify/react';

const OUTER_CHAMFER_CLIP =
  'polygon(0 0, 100% 0, 100% 100%, 14px 100%, 0 calc(100% - 14px))';
const INNER_CHAMFER_CLIP =
  'polygon(0 0, 100% 0, 100% 100%, 13px 100%, 0 calc(100% - 13px))';

export const SchematicScrollBox = ({ children, className = '' }) => {
  return (
    <div
      className={`flex-1 overflow-y-auto p-4 scrollbar-thin scroll-container relative bg-[#eae8e4]/50 ${className}`}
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
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
      style={{ clipPath: OUTER_CHAMFER_CLIP }}
      className={`group relative w-full p-[1.5px] cursor-pointer transition-all duration-200 select-none ${
        isActive
          ? 'bg-orange-400'
          : 'bg-orange-600/40 hover:bg-orange-500'
      } ${className}`}
    >
      {/* Inner Chamfered Card Surface */}
      <div
        style={{ clipPath: INNER_CHAMFER_CLIP }}
        className={`relative w-full px-5 py-3.5 flex items-center justify-between gap-3 transition-colors duration-200 ${
          isActive
            ? 'bg-orange-600 text-[#111111]'
            : 'bg-[#141210] text-orange-500 group-hover:bg-orange-600 group-hover:text-[#111111]'
        }`}
      >
        {/* Top Bevel Highlight Line (matches active VIDEO card in reference) */}
        <div
          className={`absolute top-0 left-0 right-0 h-[2px] transition-colors duration-200 ${
            isActive
              ? 'bg-orange-300/80'
              : 'bg-orange-600/15 group-hover:bg-orange-300/80'
          }`}
        />

        {/* Left: Tag + Project Title */}
        <div className="flex flex-col items-start text-left min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span
              className={`text-[9px] font-mono tracking-[0.2em] uppercase transition-colors duration-200 ${
                isActive
                  ? 'text-[#111111]/75 font-bold'
                  : 'text-orange-500/60 group-hover:text-[#111111]/75 group-hover:font-bold'
              }`}
            >
              {tag}
            </span>
            {badge && (
              <span
                className={`text-[8px] font-mono font-bold uppercase tracking-wider px-1 border transition-colors duration-200 ${
                  isActive
                    ? 'border-[#111111]/40 text-[#111111]'
                    : 'border-orange-600/40 text-orange-500 group-hover:border-[#111111]/40 group-hover:text-[#111111]'
                }`}
              >
                {badge}
              </span>
            )}
          </div>

          <span
            className={`text-xs sm:text-sm font-bold tracking-[0.14em] uppercase truncate max-w-full transition-colors duration-200 ${
              isActive
                ? 'text-[#111111]'
                : 'text-orange-500 group-hover:text-[#111111]'
            }`}
          >
            {title}
          </span>
        </div>

        {/* Right: Launch Arrow Icon */}
        <span
          className={`shrink-0 transition-all duration-200 ${
            isActive
              ? 'opacity-100 translate-x-0 text-[#111111]'
              : 'opacity-40 -translate-x-1 text-orange-500 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-[#111111]'
          }`}
        >
          <Icon icon="ion:arrow-up-right-box-outline" width="16" height="16" />
        </span>
      </div>
    </div>
  );
};
