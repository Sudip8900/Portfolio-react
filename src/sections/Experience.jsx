import React, { useState, useRef } from 'react';
import { experience, resumes } from '../constants';
import { Icon } from '@iconify/react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import InteractiveCard from '../componnts/InteractiveCard.jsx';
import Magnetic from '../componnts/Magnetic.jsx';
import PdfModal from '../componnts/PdfModal.jsx';

gsap.registerPlugin(ScrollTrigger);

// Derive timeline years dynamically from experience array exported in constants/index.js
const timelineYears = Array.from(new Set(experience.map(item => item.year || 2024))).sort((a, b) => b - a);

// Chamfered & stepped Cyberdeck clip-paths matching reference UI
const DECK_FRAME_CLIP =
    'polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 18px 100%, 0 calc(100% - 18px))';
const MODULE_STEP_CLIP =
    'polygon(0 0, 100% 0, 100% calc(100% - 8px), 46% calc(100% - 8px), 38% 100%, 0 100%)';

const GlitchBarcode = ({ className = 'w-28 h-4' }) => (
    <svg viewBox="0 0 160 22" className={className} fill="currentColor" aria-hidden="true">
        <rect x="0" y="2" width="4" height="18" />
        <rect x="6" y="2" width="2" height="18" />
        <rect x="11" y="2" width="6" height="18" />
        <rect x="20" y="2" width="3" height="12" />
        <rect x="25" y="8" width="5" height="12" />
        <rect x="33" y="2" width="8" height="8" />
        <rect x="37" y="12" width="6" height="8" />
        <rect x="46" y="2" width="3" height="18" />
        <rect x="52" y="2" width="7" height="11" />
        <rect x="61" y="10" width="5" height="10" />
        <rect x="69" y="2" width="4" height="18" />
        <rect x="76" y="2" width="9" height="9" />
        <rect x="81" y="13" width="6" height="7" />
        <rect x="90" y="2" width="3" height="18" />
        <rect x="96" y="4" width="6" height="16" />
        <rect x="105" y="2" width="4" height="11" />
        <rect x="111" y="11" width="7" height="9" />
        <rect x="121" y="2" width="5" height="18" />
        <rect x="129" y="2" width="2" height="18" />
        <rect x="134" y="6" width="6" height="14" />
        <rect x="143" y="2" width="4" height="18" />
        <rect x="150" y="2" width="2" height="18" />
        <rect x="155" y="2" width="5" height="18" />
    </svg>
);

const CyberResumeCard = ({ onSelectResume }) => (
    <InteractiveCard>
        <div
            style={{ clipPath: DECK_FRAME_CLIP }}
            className="p-[1px] bg-[#ff5a43]/55 hover:bg-[#ff5a43] transition-colors duration-300 shadow-[0_0_25px_rgba(255,90,67,0.12)] relative"
        >
            {/* Protruding coral-red side accent tab */}
            <div className="absolute right-0 bottom-8 w-1 h-12 bg-[#ff5a43] z-20" />

            <div
                style={{ clipPath: DECK_FRAME_CLIP }}
                className="p-5 sm:p-6 bg-[#0f1318]/95 text-[#f2ece9] flex flex-col justify-center items-center relative overflow-hidden group"
            >
                {/* Header Strip */}
                <div className="w-full flex items-center justify-between mb-1">
                    <span className="font-mono text-[9px] tracking-[0.22em] text-[#ff5a43] uppercase font-bold">
                        // ACCESS_DECK
                    </span>
                    <span className="flex items-center gap-1.5 font-mono text-[8px] tracking-widest text-[#ff5a43]/80 uppercase">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#ff5a43] animate-pulse" />
                        ONLINE
                    </span>
                </div>

                {/* Solid CV Header */}
                <h1 className="w-full text-white font-black text-3xl xl:text-4xl uppercase tracking-widest mb-5 text-left font-sans">
                    CV<span className="text-[#ff5a43]">_DB</span>
                </h1>

                {/* Magnetic Buttons for Resumes (Cyberdeck Stepped Modules) */}
                <div className="w-full flex flex-col gap-3 relative z-10">
                    {resumes.map((resume) => (
                        <Magnetic key={resume.id} className="w-full">
                            <div className="block w-full cursor-pointer" onClick={() => onSelectResume(resume.path)}>
                                <button
                                    type="button"
                                    className="liquid-glass-btn-dark rounded-full flex flex-row items-center justify-between w-full px-4 py-3 cursor-pointer group/btn active:scale-95"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <span className="w-6 h-6 rounded-full bg-white/10 group-hover/btn:bg-white/20 flex items-center justify-center shrink-0">
                                            <Icon
                                                icon="carbon:document-view"
                                                width="15"
                                                height="15"
                                                className="text-[#ff5a43] group-hover/btn:text-white transition-colors"
                                            />
                                        </span>
                                        <span className="text-[10px] xl:text-xs tracking-widest uppercase font-bold font-sans truncate">
                                            {resume.label}
                                        </span>
                                    </div>
                                    <span className="font-mono text-[9px] opacity-70 group-hover/btn:opacity-100 shrink-0">
                                        [↗]
                                    </span>
                                </button>
                            </div>
                        </Magnetic>
                    ))}
                </div>
            </div>
        </div>
    </InteractiveCard>
);

const Experience = () => {
    const [previewPdf, setPreviewPdf] = useState(null);
    const [activeYear, setActiveYear] = useState(timelineYears[0] || 2024);
    const sectionRef = useRef(null);
    const headingRef = useRef(null);
    const lineRef = useRef(null);
    const gridRef = useRef(null);
    const leftColRef = useRef(null);

    useGSAP(() => {
        // 1. Section Header Reveal Animation
        if (headingRef.current) {
            const headerBlock = headingRef.current.querySelector('.header-block');
            const headerChars = headingRef.current.querySelectorAll('.header-char');
            const headerTl = gsap.timeline({
                scrollTrigger: {
                    trigger: headingRef.current,
                    start: "top 85%",
                }
            });

            if (headerBlock) {
                headerTl.from(headerBlock, {
                    duration: 0.5,
                    scaleX: 0,
                    opacity: 0,
                    delay: 0.2,
                    transformOrigin: "left center",
                    ease: "power2.out",
                });
            }
            if (headerChars.length) {
                headerTl.from(headerChars, {
                    duration: 0.6,
                    opacity: 0,
                    y: 30,
                    rotateX: -90,
                    stagger: 0.03,
                    ease: "back.out(1.7)",
                }, "-=0.2");
            }
            if (lineRef.current) {
                headerTl.from(lineRef.current, {
                    duration: 0.8,
                    scaleX: 0,
                    transformOrigin: "left center",
                    ease: "power3.out",
                }, "-=0.4");
            }
        }

        // 2. Parallax Scroll Animation for Background Text Watermark
        gsap.fromTo(".experience-watermark",
            { xPercent: 8 },
            {
                xPercent: -8,
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: 0.5,
                }
            }
        );

        // 3. Track which year section is currently in view
        timelineYears.forEach((yr) => {
            const el = document.getElementById(`exp-year-${yr}`);
            if (el) {
                ScrollTrigger.create({
                    trigger: el,
                    start: "top 45%",
                    end: "bottom 45%",
                    onEnter: () => setActiveYear(yr),
                    onEnterBack: () => setActiveYear(yr),
                });
            }
        });

        // 4. GSAP ScrollTrigger Pinning for Desktop Sticky Left Column
        const mm = gsap.matchMedia();
        mm.add("(min-width: 1024px)", () => {
            if (gridRef.current && leftColRef.current) {
                ScrollTrigger.create({
                    trigger: gridRef.current,
                    start: "top top+=110",
                    end: "bottom bottom-=50",
                    pin: leftColRef.current,
                    pinSpacing: false,
                    anticipatePin: 1,
                });
            }
        });

        // 5. Fade & slide in animation for experience cards
        const cards = gsap.utils.toArray('.arch-exp-card');
        cards.forEach((card) => {
            gsap.fromTo(card,
                { opacity: 0, y: 36, clipPath: 'inset(0 0 10% 0)' },
                {
                    opacity: 1,
                    y: 0,
                    clipPath: 'inset(0 0 0% 0)',
                    duration: 0.75,
                    ease: "power3.out",
                    clearProps: 'clipPath',
                    scrollTrigger: {
                        trigger: card,
                        start: "top 85%",
                        toggleActions: "play none none none"
                    }
                }
            );
        });
    }, { scope: sectionRef });

    const scrollToYear = (yr) => {
        setActiveYear(yr);
        const target = document.getElementById(`exp-year-${yr}`);
        if (target) {
            const yOffset = -100;
            const y = target.getBoundingClientRect().top + window.pageYOffset + yOffset;
            window.scrollTo({ top: y, behavior: 'smooth' });
        }
    };

    return (
        <section
            id="experience"
            ref={sectionRef}
            className="min-h-screen pt-20 pb-24 px-4 sm:px-8 md:px-10 lg:px-14 w-full bg-gradient-to-b from-[#230b0c] via-[#13090c] to-[#080d13] text-[#f2ece9] relative z-10 font-sans border-t border-[#ff5a43]/30 overflow-hidden"
        >
            {/* Background Light Text Watermark */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
                <div className="experience-watermark absolute right-0 top-12 select-none text-[16vw] font-black uppercase leading-none text-[#ff5a43]/[0.03] tracking-tighter font-sans">
                    EXPERIENCE
                </div>
            </div>

            {/* Subtle Cyberdeck Grid + Scanline Overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ff5a430c_1px,transparent_1px),linear-gradient(to_bottom,#ff5a430c_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] pointer-events-none" />

            {/* Decorative Bottom-Right Concentric Radar Arcs (from reference) */}
            <svg
                viewBox="0 0 320 320"
                className="pointer-events-none absolute -bottom-16 -right-12 w-[300px] h-[300px] sm:w-[420px] sm:h-[420px] opacity-25 text-[#2c4f5c] z-0"
                fill="none"
            >
                <circle cx="160" cy="160" r="145" stroke="currentColor" strokeWidth="10" strokeDasharray="110 45 60 35" />
                <circle cx="160" cy="160" r="112" stroke="currentColor" strokeWidth="6" strokeDasharray="75 55 95 30" />
                <circle cx="160" cy="160" r="78" stroke="currentColor" strokeWidth="8" strokeDasharray="140 60" />
                <circle cx="160" cy="160" r="46" stroke="#ff5a43" strokeWidth="2" strokeDasharray="30 20" opacity="0.5" />
            </svg>

            {/* Left Vertical Cyberdeck Ruler Rail (matching reference left spine) */}
            <div className="hidden xl:flex flex-col items-center justify-between absolute left-3 top-28 bottom-28 w-4 pointer-events-none z-10 opacity-70">
                <div className="w-[1px] flex-1 bg-gradient-to-b from-transparent via-[#ff5a43]/60 to-[#ff5a43]/40 relative">
                    {[12, 26, 40, 54, 68, 82].map((pct) => (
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

            {/* Right Hazard Slash Rail (matching reference right border) */}
            <div className="hidden xl:block absolute right-3 top-44 bottom-44 w-2 opacity-40 pointer-events-none z-10 bg-[repeating-linear-gradient(-45deg,#ff5a43,#ff5a43_2px,transparent_2px,transparent_7px)]" />

            <div className="w-full relative z-10">

                {/* Cyberdeck Top Compass & Battledeck Telemetry Strip */}
                <div className="mb-8 border-b border-[#ff5a43]/30 pb-5 select-none">
                    {/* Compass Row */}
                    <div className="flex items-center justify-between gap-4 text-[#ff5a43] mb-4">
                        <span className="font-mono text-xs sm:text-sm font-bold tracking-widest opacity-85">
                            武士 // SYS
                        </span>
                        <div className="hidden sm:flex items-center gap-3 font-mono text-[10px] tracking-[0.35em] text-[#ff5a43]/80">
                            <span>[</span>
                            <span>W</span>
                            <span className="opacity-40">· · ·</span>
                            <span className="text-white font-bold flex flex-col items-center leading-none">
                                <span className="text-[7px] text-[#ff5a43] mb-0.5">▼</span>
                                N
                            </span>
                            <span className="opacity-40">· · ·</span>
                            <span>E</span>
                            <span>]</span>
                        </div>
                        <div className="w-7 h-7 bg-[#ff5a43] text-[#140909] flex items-center justify-center shrink-0">
                            <Icon icon="mdi:cog" width="16" height="16" />
                        </div>
                    </div>

                    {/* Battledeck Model Bar + Scanning Ribbon */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            {/* Hexagonal Deck Emblem */}
                            <div className="w-10 h-10 border border-[#ff5a43]/70 bg-[#ff5a43]/10 flex items-center justify-center shrink-0">
                                <Icon icon="mdi:memory" width="20" className="text-[#ff5a43]" />
                            </div>
                            <div className="flex flex-col">
                                <span className="font-mono text-[9px] tracking-[0.2em] text-[#ff5a43]/70 uppercase">
                                    CYBERDECK V.582.322 // ADMIN ACCESS GRANTED
                                </span>
                                <span className="font-mono text-xs sm:text-sm font-bold tracking-[0.14em] text-[#ff5a43] uppercase">
                                    SUDIP_KILO MICROCYBER EXPERIENCE_DECK V02
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-col items-start md:items-end gap-1.5">
                            <div className="flex items-center gap-3 text-[#ff5a43]">
                                <GlitchBarcode className="w-36 sm:w-44 h-4 text-[#ff5a43]" />
                            </div>
                            <div
                                style={{ clipPath: 'polygon(12px 0, 100% 0, 100% 100%, 0 100%)' }}
                                className="bg-[#ff5a43] text-[#140909] px-5 py-0.5 font-mono text-[10px] font-black tracking-[0.2em] uppercase flex items-center gap-4"
                            >
                                <span>SCANNING ...</span>
                                <span>94%</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Section Header */}
                <div ref={headingRef} className='flex items-center gap-2 sm:gap-4 mb-10 sm:mb-14 select-none w-full max-w-full overflow-hidden' style={{ perspective: "1000px" }}>
                    <div className='header-block w-8 sm:w-12 h-1.5 sm:h-2 bg-[#ff5a43] shrink-0' />
                    <h1 className='text-xs xs:text-sm sm:text-2xl md:text-4xl lg:text-5xl font-bold uppercase tracking-wider sm:tracking-widest overflow-hidden flex flex-nowrap whitespace-nowrap py-1 shrink-0 font-sans'>
                        {(() => {
                            const headerText = "[ SYS.EXPERIENCE_LOGS ]";
                            return headerText.split("").map((char, index) => (
                                <span key={index} className="header-char inline-block origin-bottom text-white">
                                    {char === " " ? "\u00A0" : char}
                                </span>
                            ));
                        })()}
                    </h1>
                    <div ref={lineRef} className='flex-1 min-w-[12px] h-[1px] bg-[#ff5a43]/40' />
                    <span className="hidden sm:flex w-6 h-6 bg-[#ff5a43] text-[#140909] font-mono font-black text-sm items-center justify-center shrink-0">
                        +
                    </span>
                </div>

                {/* Mobile Sticky Timeline Header Bar */}
                <div className="lg:hidden sticky top-16 z-30 bg-[#17090b]/95 backdrop-blur-md border-y border-[#ff5a43]/40 py-3 px-4 mb-8 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-[#ff5a43] animate-pulse" />
                        <span className="font-mono text-[10px] font-bold tracking-widest text-[#ff5a43] uppercase">
                            TIMELINE_ANCHOR
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        {timelineYears.map((yr) => (
                            <button
                                key={yr}
                                type="button"
                                onClick={() => scrollToYear(yr)}
                                className={`font-mono text-xs font-bold px-3 py-1 rounded-full cursor-pointer active:scale-95 ${
                                    activeYear === yr
                                        ? 'liquid-glass-btn-accent'
                                        : 'liquid-glass-btn-dark opacity-85'
                                }`}
                            >
                                {yr}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Main 2-Column Grid: Left Sticky Column (Timeline + CV Box) + Right Experience Cards */}
                <div ref={gridRef} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 w-full relative">

                    {/* Left Sticky Column (Timeline Anchors + Cyberdeck CV Box) */}
                    <div className="col-span-1 lg:col-span-3">
                        <div ref={leftColRef} className="sticky top-28 self-start hidden lg:flex flex-col justify-between border-r border-[#ff5a43]/25 pr-6 py-2 space-y-8">

                            {/* Top Timeline Anchors inside Cyberdeck Frame */}
                            <div
                                style={{ clipPath: DECK_FRAME_CLIP }}
                                className="p-[1px] bg-[#ff5a43]/45"
                            >
                                <div
                                    style={{ clipPath: DECK_FRAME_CLIP }}
                                    className="bg-[#0e1217]/95 p-4"
                                >
                                    <div className="font-mono text-[10px] font-bold tracking-[0.22em] text-[#ff5a43] uppercase mb-4 flex items-center gap-2">
                                        <span className="w-2 h-2 bg-[#ff5a43] animate-pulse" />
                                        TIMELINE_ANCHOR
                                    </div>

                                    <div className="space-y-2.5">
                                        {timelineYears.map((yr) => {
                                            const isActive = activeYear === yr;
                                            return (
                                                <button
                                                    key={yr}
                                                    type="button"
                                                    onClick={() => scrollToYear(yr)}
                                                    className={`w-full px-4 py-3 rounded-2xl flex items-center justify-between cursor-pointer active:scale-95 ${
                                                        isActive
                                                            ? 'liquid-glass-btn-accent translate-x-1'
                                                            : 'liquid-glass-btn-dark opacity-90'
                                                    }`}
                                                >
                                                    <span className="text-2xl xl:text-3xl font-black tracking-tight leading-none font-sans tabular-nums">
                                                        {yr}
                                                    </span>
                                                    <span className="font-mono text-[9px] tracking-[0.18em] uppercase font-bold">
                                                        {isActive ? '// ACTIVE' : 'NODE'}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            {/* Full CV Box in the SAME Left Sticky Column */}
                            <div className="w-full">
                                <CyberResumeCard onSelectResume={setPreviewPdf} />
                            </div>

                        </div>
                    </div>

                    {/* Right Experience Cards Stream Column */}
                    <div className="col-span-1 lg:col-span-9 space-y-14 lg:space-y-18 w-full relative">

                        {timelineYears.map((yr) => {
                            const yearExperiences = experience.filter(item => item.year === yr);
                            if (yearExperiences.length === 0) return null;

                            return (
                                <div key={yr} id={`exp-year-${yr}`} className="space-y-10 sm:space-y-12 w-full">

                                    {yearExperiences.map((exp, index) => {
                                        const imageSrc = exp.image || exp.imageMain || "/Images/rifle.jpg";
                                        const sysId = exp.sysId || `[ SYSTEM_00${exp.id || index + 1} ]`;
                                        const phase = exp.phase || `// PHASE_0${4 - (index % 4)}`;
                                        const imageOverlayText = exp.imageOverlayText || `[ SCANNING_ARCH_${exp.id || index + 1} ]`;
                                        const imageOnRight = exp.imageOnRight !== undefined ? exp.imageOnRight : (index % 2 === 0);
                                        const bulletsList = exp.bullets && exp.bullets.length > 0 ? exp.bullets : [exp.description];
                                        const tagsList = exp.tags || ["SYSTEM", "CORE"];

                                        return (
                                            <div
                                                key={exp.id}
                                                style={{ clipPath: DECK_FRAME_CLIP }}
                                                className="arch-exp-card p-[1px] bg-[#ff5a43]/50 hover:bg-[#ff5a43] transition-colors duration-300 group w-full relative shadow-[0_12px_40px_rgba(0,0,0,0.45)]"
                                            >
                                                {/* Protruding coral-red side tab matching reference */}
                                                <div className="hidden sm:block absolute right-0 top-20 w-1 h-16 bg-[#ff5a43] z-20" />

                                                <div
                                                    style={{ clipPath: DECK_FRAME_CLIP }}
                                                    className="bg-[#0e1419]/95 relative w-full overflow-hidden"
                                                >
                                                    {/* Cyberdeck Card Telemetry Strip */}
                                                    <div className="bg-[#180a0c] px-5 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#ff5a43]/40">
                                                        <div className="flex items-center gap-3 font-mono text-[10px] sm:text-xs tracking-[0.2em] uppercase">
                                                            <span className="bg-[#ff5a43] text-[#140909] font-black px-2 py-0.5 text-[10px]">
                                                                {String(exp.id || index + 1).padStart(2, '0')}
                                                            </span>
                                                            <span className="font-bold text-[#ff5a43]">{sysId}</span>
                                                            <span className="text-[#ff5a43]/40 hidden sm:inline">//</span>
                                                            <span className="text-white/80 font-bold hidden sm:inline">{yr}</span>
                                                        </div>
                                                        <div className="flex items-center gap-3">
                                                            <GlitchBarcode className="hidden sm:block w-24 h-3 text-[#ff5a43]/65" />
                                                            <span className="font-mono text-[10px] sm:text-xs tracking-[0.2em] text-[#ff5a43] font-bold uppercase">
                                                                {phase}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Experience Content Grid */}
                                                    <div className="p-6 sm:p-8 md:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-start w-full">

                                                        {/* Text Content */}
                                                        <div className={`col-span-1 md:col-span-7 space-y-4 ${imageOnRight ? 'md:order-1' : 'md:order-2'}`}>
                                                            <div>
                                                                <h2 className="text-2xl sm:text-4xl md:text-5xl font-black text-white uppercase tracking-tight leading-tight mb-3 font-sans">
                                                                    {exp.role}
                                                                </h2>
                                                                <div
                                                                    style={{ clipPath: MODULE_STEP_CLIP }}
                                                                    className="inline-flex items-center gap-2.5 bg-[#132028] border-t border-[#ff5a43]/45 px-4 pt-2 pb-3 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#ff6b54]"
                                                                >
                                                                    <span>{exp.company}</span>
                                                                    <span className="text-white/35">·</span>
                                                                    <span className="text-white/90">{exp.duration}</span>
                                                                </div>
                                                            </div>

                                                            {/* Summary Description */}
                                                            {exp.description && (
                                                                <p className="text-xs sm:text-sm leading-relaxed text-neutral-300 font-sans border-l-2 border-[#ff5a43] pl-3.5 bg-[#132028]/50 py-2.5 pr-3">
                                                                    {exp.description}
                                                                </p>
                                                            )}

                                                            {/* Bullet Points */}
                                                            <div className="pt-4 space-y-3 border-t border-[#ff5a43]/20">
                                                                {bulletsList.map((bullet, idx) => (
                                                                    <div key={idx} className="flex items-start gap-3 text-xs sm:text-sm leading-relaxed text-[#eae8e4]/90 font-sans font-medium">
                                                                        <span className="font-mono text-[#ff5a43] font-black shrink-0 text-sm leading-5">▸</span>
                                                                        <span>{bullet}</span>
                                                                    </div>
                                                                ))}
                                                            </div>

                                                            {/* Tech Tags */}
                                                            <div className="flex flex-wrap gap-1.5 pt-4">
                                                                {tagsList.map((tag, tIdx) => (
                                                                    <span
                                                                        key={tIdx}
                                                                        className="font-mono text-[9px] sm:text-[10px] uppercase tracking-wider bg-[#132028] text-[#ff6b54] border border-[#ff5a43]/35 px-2.5 py-1 hover:bg-[#ff5a43] hover:text-[#140909] transition-colors font-semibold"
                                                                    >
                                                                        {tag}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        </div>

                                                        {/* Cyberdeck Scanner Image Box */}
                                                        <div className={`col-span-1 md:col-span-5 ${imageOnRight ? 'md:order-2' : 'md:order-1'}`}>
                                                            <div
                                                                style={{ clipPath: DECK_FRAME_CLIP }}
                                                                className="bg-[#090d11] border border-[#ff5a43]/45 group-hover:border-[#ff5a43] p-2 relative overflow-hidden group/img transition-colors duration-300"
                                                            >
                                                                {/* Top Scanner Telemetry Bar */}
                                                                <div className="flex items-center justify-between px-2.5 py-1 mb-1.5 bg-[#180a0c] border-b border-[#ff5a43]/30 font-mono text-[8px] sm:text-[9px] tracking-[0.18em] text-[#ff5a43] uppercase">
                                                                    <span>{imageOverlayText}</span>
                                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#ff5a43] animate-pulse" />
                                                                </div>

                                                                <div className="relative aspect-[4/3] overflow-hidden bg-[#11171c]">
                                                                    {exp.icon && !exp.image && !exp.imageMain ? (
                                                                        <div className="w-full h-full flex flex-col items-center justify-center bg-[#121a20] p-6 text-center">
                                                                            <Icon icon={exp.icon} width="64" height="64" className="text-[#ff5a43] mb-3 group-hover/img:scale-110 transition-transform duration-300" />
                                                                            <span className="font-mono text-xs font-bold text-white uppercase tracking-widest">
                                                                                {exp.company}
                                                                            </span>
                                                                        </div>
                                                                    ) : (
                                                                        <img
                                                                            src={imageSrc}
                                                                            alt={exp.role}
                                                                            loading="lazy"
                                                                            decoding="async"
                                                                            className="w-full h-full object-cover grayscale contrast-125 group-hover/img:grayscale-0 group-hover/img:scale-105 transition-all duration-500"
                                                                        />
                                                                    )}

                                                                    {/* Corner Scanner Reticles */}
                                                                    <div className="absolute top-2 left-2 w-3 h-3 border-t border-l border-[#ff5a43]/80 pointer-events-none" />
                                                                    <div className="absolute top-2 right-2 w-3 h-3 border-t border-r border-[#ff5a43]/80 pointer-events-none" />
                                                                    <div className="absolute bottom-2 left-2 w-3 h-3 border-b border-l border-[#ff5a43]/80 pointer-events-none" />
                                                                    <div className="absolute bottom-2 right-2 w-3 h-3 border-b border-r border-[#ff5a43]/80 pointer-events-none" />
                                                                </div>
                                                            </div>
                                                        </div>

                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}

                                </div>
                            );
                        })}

                        {/* Mobile CV Card Section */}
                        <div className="lg:hidden w-full pt-6">
                            <CyberResumeCard onSelectResume={setPreviewPdf} />
                        </div>

                    </div>

                </div>

                {/* Bottom Cyberdeck Terminal Disclaimer + Barcode Footer (matching reference bottom-left) */}
                <div className="mt-16 pt-6 border-t border-[#ff5a43]/25 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 select-none">
                    <div className="flex flex-col gap-2">
                        <p className="font-mono text-[8px] sm:text-[9px] tracking-[0.16em] text-[#ff5a43]/55 uppercase max-w-md leading-relaxed">
                            ONLY FOR CERTIFIED PERSONNEL // EXPERIENCE TELEMETRY VERIFIED AND INDEXED IN CYBERDECK LOGS
                        </p>
                        <GlitchBarcode className="w-48 sm:w-64 h-5 text-[#ff5a43]/80" />
                        <span className="font-mono text-[10px] tracking-[0.18em] text-[#ff5a43] uppercase">
                            ROOT@SUDIP-NETWATCH:~#
                        </span>
                    </div>

                    <div className="flex flex-col gap-1 items-end opacity-60">
                        <span className="w-6 h-[2px] bg-[#ff5a43]" />
                        <span className="w-6 h-[2px] bg-[#ff5a43]" />
                        <span className="w-6 h-[2px] bg-[#ff5a43]" />
                    </div>
                </div>
            </div>

            {/* Resume Preview Modal */}
            <PdfModal pdfUrl={previewPdf} onClose={() => setPreviewPdf(null)} />

        </section>
    );
};

export default Experience;
