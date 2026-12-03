import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-scroll';
import { Icon } from '@iconify/react';
import gsap from 'gsap';
import { sectionsList, sectionIcons } from '../constants';
import { ModularDigits } from './ModularCounter';

const HEX_CLIP = 'polygon(16% 0%, 84% 0%, 100% 50%, 84% 100%, 16% 100%, 0% 50%)';
const OUTER_BADGE_CLIP =
  'polygon(0 0, 100% 0, 100% 100%, 14px 100%, 0 calc(100% - 14px))';
const INNER_BADGE_CLIP =
  'polygon(0 0, 100% 0, 100% 100%, 13px 100%, 0 calc(100% - 13px))';

const NAV_POSITIONS = {
  home: { left: '50%', top: '12.8%', conduit: 'M 420 218 L 420 158' },
  about: { left: '18.1%', top: '31.25%', conduit: 'M 342 272 L 284 220 L 253 220' },
  works: { left: '81.9%', top: '31.25%', conduit: 'M 498 272 L 556 220 L 587 220' },
  experience: { left: '18.1%', top: '68.75%', conduit: 'M 342 368 L 284 420 L 253 420' },
  achievements: { left: '81.9%', top: '68.75%', conduit: 'M 498 368 L 556 420 L 587 420' },
  contact: { left: '50%', top: '87.2%', conduit: 'M 420 422 L 420 482' },
};

const SECTION_SUBLABELS = {
  home: 'MAIN_STAGE',
  about: 'SYS_PROFILE',
  works: 'ARCHIVE_DB',
  experience: 'CYBER_LOGS',
  achievements: 'HONOR_BADGES',
  contact: 'COMM_LINK',
};

const SOCIAL_BADGES = [
  { label: 'GITHUB', tag: 'TERM_01', icon: 'mdi:github', href: 'https://github.com/Sudip8900' },
  { label: 'LINKEDIN', tag: 'TERM_02', icon: 'mdi:linkedin', href: 'https://www.linkedin.com/in/sudip-pan-7a3946253' },
  { label: 'INSTAGRAM', tag: 'TERM_03', icon: 'mdi:instagram', href: 'https://www.instagram.com/sudip_pan00/' },
];

const NavBadgeLink = ({ href, tag, label, icon, external = true }) => (
  <a
    href={href}
    target={external ? '_blank' : undefined}
    rel={external ? 'noreferrer' : undefined}
    style={{ clipPath: OUTER_BADGE_CLIP }}
    className="group relative inline-block p-[1.5px] bg-[#ff5a43]/45 hover:bg-[#ff8a78] transition-all duration-200 cursor-pointer select-none"
  >
    <div
      style={{ clipPath: INNER_BADGE_CLIP }}
      className="relative px-4 sm:px-5 py-2.5 sm:py-3 bg-[#141210] group-hover:bg-[#ff5a43] text-[#ff5a43] group-hover:text-[#140909] flex items-center justify-between gap-3 transition-colors duration-200"
    >
      {/* Top highlight bevel matching scrollbox cards */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#ff5a43]/20 group-hover:bg-[#ffb3a7]/85 transition-colors duration-200" />

      <div className="flex items-center gap-2.5 min-w-0">
        {icon && (
          <Icon
            icon={icon}
            width="18"
            height="18"
            className="shrink-0 text-[#ff5a43] group-hover:text-[#140909] transition-colors"
          />
        )}
        <div className="flex flex-col items-start leading-tight min-w-0">
          <span className="text-[8px] font-mono tracking-[0.2em] uppercase text-[#ff5a43]/65 group-hover:text-[#140909]/75 font-bold">
            {tag}
          </span>
          <span className="text-xs sm:text-sm font-extrabold tracking-[0.14em] uppercase truncate">
            {label}
          </span>
        </div>
      </div>

      <Icon
        icon="ion:arrow-up-right-box-outline"
        width="15"
        height="15"
        className="shrink-0 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all"
      />
    </div>
  </a>
);

const NavHexNode = ({ section, index, isHovered, onHover, onLeave, onNavigate }) => {
  const num = index + 1;

  return (
    <Link
      to={section}
      spy={true}
      smooth={true}
      offset={-50}
      duration={500}
      activeClass="nav-hex-active"
      onClick={onNavigate}
      onMouseEnter={() => onHover(section)}
      onMouseLeave={onLeave}
      style={{ width: '24cqw', height: '18cqw' }}
      className="nav-tree-hex group relative block cursor-pointer focus:outline-none transition-transform duration-300 hover:scale-[1.05] active:scale-[0.98]"
    >
      <svg
        viewBox="0 0 176 132"
        className="absolute inset-0 w-full h-full pointer-events-none"
        fill="none"
      >
        <polygon
          points="28,2 148,2 174,66 148,130 28,130 2,66"
          fill={isHovered ? '#1a1114' : '#0f1419'}
          stroke={isHovered ? '#ff5a43' : 'rgba(255, 90, 67, 0.42)'}
          strokeWidth={isHovered ? '2.5' : '1.5'}
          className="transition-colors duration-300 group-hover:stroke-[#ff5a43] group-[.nav-hex-active]:stroke-[#ff5a43] group-[.nav-hex-active]:fill-[#1c1013]"
        />
        <polygon
          points="32,8 144,8 167,66 144,124 32,124 9,66"
          fill="none"
          stroke={isHovered ? '#ff5a43' : 'rgba(255, 90, 67, 0.25)'}
          strokeWidth="0.75"
          className="group-hover:stroke-[#ff5a43] group-[.nav-hex-active]:stroke-[#ff5a43]"
        />
      </svg>

      <div
        className="relative z-10 w-full h-full flex flex-col items-center justify-center px-[10%] py-[6%] select-none"
        style={{ clipPath: HEX_CLIP }}
      >
        <span
          className={`w-[22%] h-[2px] mb-[4%] transition-colors duration-300 ${
            isHovered
              ? 'bg-[#ff5a43]'
              : 'bg-[#ff5a43]/35 group-hover:bg-[#ff5a43] group-[.nav-hex-active]:bg-[#ff5a43]'
          }`}
        />

        <span
          style={{ fontSize: 'clamp(9px, 1.35cqw, 14px)' }}
          className={`font-extrabold tracking-[0.14em] uppercase leading-none transition-colors duration-300 ${
            isHovered
              ? 'text-[#ff5a43]'
              : 'text-[#f2ece9] group-hover:text-[#ff5a43] group-[.nav-hex-active]:text-[#ff5a43]'
          }`}
        >
          {section}
        </span>

        <div className="flex items-center justify-center gap-[6%] my-[5%]">
          <Icon
            icon={sectionIcons[section]}
            style={{ width: 'clamp(16px, 2.5cqw, 26px)', height: 'clamp(16px, 2.5cqw, 26px)' }}
            className="shrink-0 text-[#ff5a43] transition-all duration-300 group-hover:scale-110"
          />
          <ModularDigits
            value={num}
            digitColor="#f2ece9"
            shardColor="#ff5a43"
            blendMode="normal"
            style={{ width: '8.2cqw', height: '4.7cqw' }}
          />
        </div>

        <span
          style={{ fontSize: 'clamp(7px, 0.95cqw, 10px)' }}
          className="font-mono tracking-[0.14em] text-[#ff5a43]/70 font-semibold uppercase leading-none"
        >
          {SECTION_SUBLABELS[section] || 'NODE'}
        </span>
      </div>
    </Link>
  );
};

const NavNodeTreeModal = ({ isOpen, onClose, onExitComplete }) => {
  const overlayRef = useRef(null);
  const onExitCompleteRef = useRef(onExitComplete);
  const [hoveredSection, setHoveredSection] = useState(null);

  useEffect(() => {
    onExitCompleteRef.current = onExitComplete;
  }, [onExitComplete]);

  // Close on Escape and lock body scroll while open
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  // Radial boot entry animation when opening, reverse collapse when closing
  useEffect(() => {
    if (!overlayRef.current) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      const conduits = gsap.utils.toArray('.nav-conduit-path');

      if (isOpen) {
        if (prefersReducedMotion) {
          gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.25 });
          return;
        }

        conduits.forEach((path) => {
          if (typeof path.getTotalLength === 'function') {
            const len = path.getTotalLength();
            gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
          }
        });

        const tl = gsap.timeline();
        tl.fromTo(
          overlayRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.25, ease: 'power2.out' }
        )
          .fromTo(
            '.nav-tree-center',
            { scale: 0.45, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(1.6)' },
            0.06
          )
          .to(
            conduits,
            { strokeDashoffset: 0, duration: 0.42, stagger: 0.03, ease: 'power2.out' },
            0.16
          )
          .fromTo(
            '.nav-tree-hex',
            { scale: 0.72, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.36,
              stagger: 0.05,
              ease: 'back.out(1.5)',
              clearProps: 'transform',
            },
            0.24
          )
          .fromTo(
            '.nav-tree-meta, .nav-mobile-card',
            { y: 10, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.32, stagger: 0.04, ease: 'power2.out' },
            0.18
          );
        return;
      }

      // Closing animation (reverse radial collapse into center diamond)
      if (prefersReducedMotion) {
        gsap.to(overlayRef.current, {
          opacity: 0,
          duration: 0.2,
          onComplete: () => onExitCompleteRef.current?.(),
        });
        return;
      }

      conduits.forEach((path) => {
        if (typeof path.getTotalLength === 'function') {
          const len = path.getTotalLength();
          gsap.set(path, { strokeDasharray: len, strokeDashoffset: 0 });
        }
      });

      const closeTl = gsap.timeline({
        onComplete: () => {
          onExitCompleteRef.current?.();
        },
      });

      closeTl
        .to('.nav-tree-hex', {
          scale: 0.74,
          opacity: 0,
          duration: 0.24,
          stagger: { amount: 0.14, from: 'end' },
          ease: 'power2.in',
        })
        .to(
          '.nav-mobile-card',
          {
            y: 12,
            opacity: 0,
            duration: 0.22,
            stagger: { amount: 0.12, from: 'end' },
            ease: 'power2.in',
          },
          0
        )
        .to(
          '.nav-tree-meta',
          {
            y: -8,
            opacity: 0,
            duration: 0.22,
            ease: 'power2.in',
          },
          0.04
        )
        .to(
          conduits,
          {
            strokeDashoffset: (_, el) =>
              typeof el.getTotalLength === 'function' ? el.getTotalLength() : 0,
            duration: 0.28,
            stagger: 0.02,
            ease: 'power2.in',
          },
          0.08
        )
        .to(
          '.nav-tree-center',
          {
            scale: 0.35,
            opacity: 0,
            duration: 0.24,
            ease: 'back.in(1.4)',
          },
          0.2
        )
        .to(
          overlayRef.current,
          {
            opacity: 0,
            duration: 0.22,
            ease: 'power2.out',
          },
          0.32
        );
    }, overlayRef);

    return () => ctx.revert();
  }, [isOpen]);

  return (
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-[90] bg-gradient-to-b from-[#230b0c] via-[#13090c] to-[#080d13] text-[#f2ece9] flex flex-col justify-between p-4 sm:p-6 md:p-8 overflow-y-auto select-none ${
        isOpen ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Subtle Cyberdeck Grid Overlay (matches Experience page) */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#ff5a430c_1px,transparent_1px),linear-gradient(to_bottom,#ff5a430c_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] pointer-events-none" />

      {/* Decorative Bottom-Right Concentric Radar Arcs (matches Experience page) */}
      <svg
        viewBox="0 0 320 320"
        className="pointer-events-none fixed -bottom-16 -right-12 w-[280px] h-[280px] sm:w-[400px] sm:h-[400px] opacity-25 text-[#2c4f5c] z-0"
        fill="none"
      >
        <circle cx="160" cy="160" r="145" stroke="currentColor" strokeWidth="10" strokeDasharray="110 45 60 35" />
        <circle cx="160" cy="160" r="112" stroke="currentColor" strokeWidth="6" strokeDasharray="75 55 95 30" />
        <circle cx="160" cy="160" r="78" stroke="currentColor" strokeWidth="8" strokeDasharray="140 60" />
        <circle cx="160" cy="160" r="46" stroke="#ff5a43" strokeWidth="2" strokeDasharray="30 20" opacity="0.5" />
      </svg>

      {/* Left Vertical Cyberdeck Ruler Rail */}
      <div className="hidden xl:flex flex-col items-center justify-between fixed left-3 top-24 bottom-24 w-4 pointer-events-none z-10 opacity-65">
        <div className="w-[1px] flex-1 bg-gradient-to-b from-transparent via-[#ff5a43]/60 to-[#ff5a43]/40 relative">
          {[15, 35, 55, 75].map((pct) => (
            <span
              key={pct}
              style={{ top: `${pct}%` }}
              className="absolute left-0 w-2 h-[1px] bg-[#ff5a43]/70"
            />
          ))}
        </div>
        <div className="my-3 flex items-center gap-0.5 text-[#ff5a43] text-[9px] font-mono">
          <span>▷</span>
          <span>◁</span>
        </div>
        <div className="w-[1px] flex-1 bg-gradient-to-b from-[#ff5a43]/40 via-[#ff5a43]/60 to-transparent" />
      </div>

      {/* Right Hazard Slash Rail */}
      <div className="hidden xl:block fixed right-3 top-28 bottom-28 w-2 opacity-35 pointer-events-none z-10 bg-[repeating-linear-gradient(-45deg,#ff5a43,#ff5a43_2px,transparent_2px,transparent_7px)]" />

      {/* Top HUD Header Strip */}
      <div className="nav-tree-meta flex flex-wrap items-center justify-between gap-4 relative z-20 shrink-0 border-b border-[#ff5a43]/25 pb-4">
        {/* Top-Left Large Chamfered Close Button */}
        <button
          type="button"
          onClick={onClose}
          style={{ clipPath: OUTER_BADGE_CLIP }}
          className="group p-[1.5px] bg-[#ff5a43]/75 hover:bg-[#ff8a78] transition-all duration-200 cursor-pointer shrink-0"
        >
          <div
            style={{ clipPath: INNER_BADGE_CLIP }}
            className="relative px-6 sm:px-8 py-3 sm:py-3.5 bg-[#170b0d] group-hover:bg-[#ff5a43] text-[#ff5a43] group-hover:text-[#140909] font-mono text-sm sm:text-base font-black tracking-[0.22em] uppercase transition-colors duration-200 flex items-center gap-3"
          >
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#ff5a43]/25 group-hover:bg-[#ffb3a7]/90 transition-colors" />
            <span className="text-base sm:text-lg leading-none">[ × ]</span>
            <span>CLOSE MENU</span>
          </div>
        </button>

        {/* Right: SYS_NAVIGATOR Status & Mini Radar */}
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="flex flex-col items-end text-right gap-1.5">
            <div className="flex items-center gap-2.5">
              <span className="hidden sm:inline font-mono text-[9px] tracking-[0.2em] text-[#ff5a43]/75 uppercase">
                CYBERDECK_V02 //
              </span>
              <span className="text-xs sm:text-sm font-black tracking-[0.25em] uppercase text-white">
                SYS_NAVIGATOR
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff5a43] animate-pulse shadow-[0_0_8px_rgba(255,90,67,0.8)]" />
            </div>
            <div className="flex items-center gap-3 text-[10px] font-mono tracking-[0.18em] text-neutral-400 uppercase">
              <span className="text-[#ff5a43] font-bold">
                {hoveredSection ? `TARGET // ${hoveredSection.toUpperCase()}` : 'SELECT DESTINATION'}
              </span>
              <span className="text-[#ff5a43]/50">//</span>
              <span>06 ACTIVE NODES</span>
            </div>
          </div>

          {/* Mini Radar Badge */}
          <div className="hidden sm:flex relative w-11 h-11 border border-[#ff5a43]/40 bg-[#14090c] rounded-full items-center justify-center shrink-0">
            <div className="absolute w-[80%] h-[80%] border border-dashed border-[#ff5a43]/25 rounded-full animate-[spin_12s_linear_infinite]" />
            <div className="absolute w-full h-[1px] bg-gradient-to-r from-[#ff5a43] to-transparent cs-radar-arm" />
            <div className="w-1.5 h-1.5 rounded-full bg-[#ff5a43]" />
          </div>
        </div>
      </div>

      {/* Desktop / Tablet 6-Hex Radial Navigation Tree */}
      <div className="hidden md:flex flex-1 items-center justify-center py-2 min-h-0 relative z-20">
        <div
          style={{
            containerType: 'inline-size',
            width: 'min(90vw, calc((100vh - 220px) * 1.3125), 820px)',
          }}
          className="relative aspect-[840/640] mx-auto"
        >
          {/* Conduit Circuit Tracks */}
          <svg
            viewBox="0 0 840 640"
            className="absolute inset-0 w-full h-full pointer-events-none"
            fill="none"
          >
            {sectionsList.map((section) => {
              const pos = NAV_POSITIONS[section];
              if (!pos) return null;
              const isHighlighted = hoveredSection === section;
              return (
                <g key={section}>
                  <path
                    d={pos.conduit}
                    stroke="#2a1518"
                    strokeWidth="13"
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                    className="nav-conduit-path"
                  />
                  <path
                    d={pos.conduit}
                    stroke={isHighlighted ? '#ff5a43' : 'rgba(255, 90, 67, 0.4)'}
                    strokeWidth={isHighlighted ? '3.5' : '1.75'}
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                    className="nav-conduit-path transition-colors duration-300"
                  />
                </g>
              );
            })}
          </svg>

          {/* Center Split Diamond Hub */}
          <div
            style={{ width: '17cqw', height: '17cqw' }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
          >
            <Link
              to="home"
              smooth={true}
              duration={450}
              onClick={onClose}
              className="nav-tree-center group block w-full h-full cursor-pointer"
            >
              <div className="w-full h-full rotate-45 border-2 border-[#ff5a43]/70 group-hover:border-[#ff5a43] bg-[#0e1419] group-hover:bg-[#ff5a43] transition-all duration-300 flex items-center justify-center relative overflow-hidden shadow-[0_0_24px_rgba(255,90,67,0.16)]">
                <div className="absolute inset-x-0 top-1/2 h-[1px] -translate-y-1/2 bg-[#ff5a43]/35 group-hover:bg-[#140909]/30" />
                <div className="-rotate-45 flex flex-col items-center justify-center text-center gap-0.5 text-white group-hover:text-[#140909] transition-colors">
                  <span
                    style={{ fontSize: 'clamp(11px, 1.45cqw, 16px)' }}
                    className="font-black tracking-[0.2em] uppercase leading-none"
                  >
                    SUDIP.DEV
                  </span>
                  <span
                    style={{ fontSize: 'clamp(7px, 0.9cqw, 10px)' }}
                    className="font-mono tracking-[0.2em] text-[#ff5a43] group-hover:text-[#140909] font-bold uppercase mt-1"
                  >
                    NAV // 06
                  </span>
                </div>
              </div>
            </Link>
          </div>

          {/* 6 Radial Hex Navigation Cells */}
          {sectionsList.map((section, idx) => {
            const pos = NAV_POSITIONS[section];
            if (!pos) return null;
            return (
              <div
                key={section}
                style={{ left: pos.left, top: pos.top }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
              >
                <NavHexNode
                  section={section}
                  index={idx}
                  isHovered={hoveredSection === section}
                  onHover={setHoveredSection}
                  onLeave={() => setHoveredSection(null)}
                  onNavigate={onClose}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile Compact Hex Grid (< md) */}
      <div className="grid grid-cols-2 gap-3 md:hidden my-6 relative z-20">
        {sectionsList.map((section, idx) => (
          <Link
            key={section}
            to={section}
            spy={true}
            smooth={true}
            offset={-50}
            duration={500}
            activeClass="!border-[#ff5a43] !bg-[#1c1013]"
            onClick={onClose}
            className="nav-mobile-card p-3.5 border border-[#ff5a43]/35 bg-[#0f1419]/95 hover:border-[#ff5a43] transition-colors flex flex-col items-center justify-center gap-1.5 cursor-pointer"
          >
            <div className="flex items-center gap-1.5">
              <Icon icon={sectionIcons[section]} width="16" className="text-[#ff5a43]" />
              <span className="text-[11px] font-extrabold tracking-widest uppercase text-white">
                {section}
              </span>
            </div>
            <ModularDigits
              value={idx + 1}
              digitColor="#f2ece9"
              shardColor="#ff5a43"
              blendMode="normal"
              className="w-[58px] h-[33px]"
            />
            <span className="text-[8px] font-mono tracking-wider text-[#ff5a43]/70 uppercase">
              {SECTION_SUBLABELS[section] || 'NODE'}
            </span>
          </Link>
        ))}
      </div>

      {/* Bottom Essentials: Large Cyberpunk Scroll-Menu-Style Badges for Email, Location & Socials */}
      <div className="nav-tree-meta pt-4 border-t border-[#ff5a43]/25 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 relative z-20 shrink-0">
        {/* Email & Location Badges */}
        <div className="flex flex-wrap items-center gap-3">
          <NavBadgeLink
            href="mailto:iamsudippan@gmail.com"
            tag="CONTACT_SYS"
            label="iamsudippan@gmail.com"
            icon="carbon:email"
            external={false}
          />
          <div
            style={{ clipPath: OUTER_BADGE_CLIP }}
            className="hidden sm:inline-block p-[1.5px] bg-[#ff5a43]/30"
          >
            <div
              style={{ clipPath: INNER_BADGE_CLIP }}
              className="px-4 py-2.5 bg-[#0f1419] flex items-center gap-2.5"
            >
              <Icon icon="carbon:location" width="16" className="text-[#ff5a43] shrink-0" />
              <div className="flex flex-col leading-tight">
                <span className="text-[8px] font-mono tracking-[0.2em] text-[#ff5a43]/65 uppercase font-bold">
                  // LOCATION
                </span>
                <span className="text-[11px] font-bold tracking-wider text-white/90 uppercase">
                  WEST BENGAL, INDIA
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Social Media Chamfered Badges */}
        <div className="flex flex-wrap items-center gap-3">
          {SOCIAL_BADGES.map((social) => (
            <NavBadgeLink
              key={social.label}
              href={social.href}
              tag={social.tag}
              label={social.label}
              icon={social.icon}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default NavNodeTreeModal;
