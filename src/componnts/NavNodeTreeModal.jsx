import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-scroll';
import { Icon } from '@iconify/react';
import gsap from 'gsap';
import { sectionsList, sectionIcons } from '../constants';

const WIDE_CHAMFER_CLIP =
  'polygon(21% 0%, 79% 0%, 100% 38%, 100% 62%, 79% 100%, 21% 100%, 0% 62%, 0% 38%)';
const OUTER_BADGE_CLIP =
  'polygon(0 0, 100% 0, 100% 100%, 14px 100%, 0 calc(100% - 14px))';
const INNER_BADGE_CLIP =
  'polygon(0 0, 100% 0, 100% 100%, 13px 100%, 0 calc(100% - 13px))';

const NAV_POSITIONS = {
  home: { left: '50%', top: '14.85%', conduit: 'M 580 226 L 580 184' },
  about: { left: '20.52%', top: '31.52%', conduit: 'M 526 276 L 462 212 L 420 212' },
  works: { left: '79.48%', top: '31.52%', conduit: 'M 634 276 L 698 212 L 740 212' },
  experience: { left: '20.52%', top: '68.48%', conduit: 'M 526 384 L 462 448 L 420 448' },
  achievements: { left: '79.48%', top: '68.48%', conduit: 'M 634 384 L 698 448 L 740 448' },
  contact: { left: '50%', top: '85.15%', conduit: 'M 580 434 L 580 476' },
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

const NavHexNode = ({ section, isHovered, onHover, onLeave, onNavigate }) => {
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
      style={{ width: '34.48cqw', height: '15.52cqw', clipPath: WIDE_CHAMFER_CLIP }}
      className="nav-tree-hex group relative block cursor-pointer outline-none focus:outline-none focus-visible:outline-none transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98]"
    >
      <svg
        viewBox="0 0 400 180"
        className="absolute inset-0 w-full h-full pointer-events-none"
        fill="none"
      >
        <polygon
          points="84,4 316,4 396,68 396,112 316,176 84,176 4,112 4,68"
          fill={isHovered ? '#1a1114' : '#0f1419'}
          stroke={isHovered ? '#ff5a43' : 'rgba(255, 90, 67, 0.45)'}
          strokeWidth={isHovered ? '3.5' : '2'}
          className="transition-colors duration-300 group-hover:stroke-[#ff5a43] group-[.nav-hex-active]:stroke-[#ff5a43] group-[.nav-hex-active]:fill-[#1c1013]"
        />
        <polygon
          points="88,12 312,12 388,72 388,108 312,168 88,168 12,108 12,72"
          fill="none"
          stroke={isHovered ? '#ff5a43' : 'rgba(255, 90, 67, 0.28)'}
          strokeWidth="1"
          className="group-hover:stroke-[#ff5a43] group-[.nav-hex-active]:stroke-[#ff5a43]"
        />
        <line x1="150" y1="16" x2="250" y2="16" stroke="#ff5a43" strokeWidth="2.2" opacity={isHovered ? 0.95 : 0.35} />
        <line x1="150" y1="164" x2="250" y2="164" stroke="#ff5a43" strokeWidth="1.6" opacity="0.25" />
      </svg>

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center gap-[8%] px-[14%] py-[8%] select-none">
        <Icon
          icon={sectionIcons[section]}
          style={{ width: 'clamp(20px, 2.75cqw, 36px)', height: 'clamp(20px, 2.75cqw, 36px)' }}
          className="shrink-0 text-[#ff5a43] transition-all duration-300 group-hover:scale-110"
        />

        <span
          style={{ fontSize: 'clamp(11px, 1.35cqw, 18px)' }}
          className={`font-extrabold tracking-[0.18em] uppercase leading-none text-center whitespace-nowrap transition-colors duration-300 ${
            isHovered
              ? 'text-[#ff5a43]'
              : 'text-[#f2ece9] group-hover:text-[#ff5a43] group-[.nav-hex-active]:text-[#ff5a43]'
          }`}
        >
          {section}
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

      {/* Desktop / Tablet Spread Wide 6-Cell Chamfered Node Tree */}
      <div className="hidden md:flex flex-1 items-center justify-center py-2 min-h-0 relative z-20">
        <div
          style={{
            containerType: 'inline-size',
            width: 'min(90vw, calc((100vh - 205px) * 1.7575), 1260px)',
          }}
          className="relative aspect-[1160/660] mx-auto"
        >
          {/* Conduit Circuit Tracks */}
          <svg
            viewBox="0 0 1160 660"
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
                    strokeWidth="18"
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                    className="nav-conduit-path"
                  />
                  <path
                    d={pos.conduit}
                    stroke={isHighlighted ? '#ff5a43' : 'rgba(255, 90, 67, 0.45)'}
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
            style={{ width: '13.8cqw', height: '13.8cqw' }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
          >
            <Link
              to="home"
              smooth={true}
              duration={450}
              onClick={onClose}
              className="nav-tree-center group block w-full h-full cursor-pointer outline-none focus:outline-none focus-visible:outline-none"
            >
              <div className="w-full h-full rotate-45 border-2 border-[#ff5a43]/70 group-hover:border-[#ff5a43] bg-[#0e1419] group-hover:bg-[#ff5a43] transition-all duration-300 flex items-center justify-center relative overflow-hidden shadow-[0_0_24px_rgba(255,90,67,0.16)]">
                <div className="absolute inset-y-0 left-1/2 w-[1px] -translate-x-1/2 -rotate-45 scale-150 bg-[#ff5a43]/35 group-hover:bg-[#140909]/30" />
                <div className="-rotate-45 flex flex-col items-center justify-center text-center gap-0.5 text-white group-hover:text-[#140909] transition-colors">
                  <span
                    style={{ fontSize: 'clamp(10px, 1.25cqw, 16px)' }}
                    className="font-black tracking-[0.16em] uppercase leading-none"
                  >
                    SUDIP.DEV
                  </span>
                  <span
                    style={{ fontSize: 'clamp(7px, 0.85cqw, 11px)' }}
                    className="font-mono tracking-[0.18em] text-[#ff5a43] group-hover:text-[#140909] font-bold uppercase mt-1"
                  >
                    NAV_HUB
                  </span>
                </div>
              </div>
            </Link>
          </div>

          {/* 6 Radial Hex Navigation Cells */}
          {sectionsList.map((section) => {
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
        {sectionsList.map((section) => (
          <Link
            key={section}
            to={section}
            spy={true}
            smooth={true}
            offset={-50}
            duration={500}
            activeClass="!border-[#ff5a43] !bg-[#1c1013]"
            onClick={onClose}
            className="nav-mobile-card py-4 px-3 border border-[#ff5a43]/35 bg-[#0f1419]/95 hover:border-[#ff5a43] transition-colors flex flex-col items-center justify-center gap-2 cursor-pointer"
          >
            <Icon icon={sectionIcons[section]} width="22" className="text-[#ff5a43]" />
            <span className="text-xs font-extrabold tracking-widest uppercase text-white">
              {section}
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
