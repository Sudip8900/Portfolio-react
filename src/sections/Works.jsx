import { useGSAP } from '@gsap/react';
import React, { useMemo, useRef, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BlenderProjects, UnrealProjects, CodingProjects, VLSIProjects } from '../constants';
import { Icon } from '@iconify/react';
import Magnetic from '../componnts/Magnetic.jsx';
import InteractiveCard from '../componnts/InteractiveCard.jsx';
import PdfModal from '../componnts/PdfModal.jsx';
import WorksNodeTree from '../componnts/WorksNodeTree.jsx';
import { SchematicScrollBox, SchematicItem } from '../componnts/SchematicList.jsx';

gsap.registerPlugin(ScrollTrigger);

// Helper component to handle smooth image transitions and show loading state
const PreviewImage = ({ src, images, alt }) => {
    const imageList = useMemo(
        () => (Array.isArray(images) && images.length > 0 ? images : src ? [src] : []),
        [images, src]
    );
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loadedSrc, setLoadedSrc] = useState(null);

    const activeSrc = imageList[currentIndex] || src;
    const loaded = loadedSrc === activeSrc;

    useEffect(() => {
        if (!activeSrc) return;
        const img = new Image();
        img.src = activeSrc;
        if (img.complete) {
            const id = requestAnimationFrame(() => setLoadedSrc(activeSrc));
            return () => cancelAnimationFrame(id);
        }
        const onImgLoad = () => setLoadedSrc(activeSrc);
        img.addEventListener('load', onImgLoad);
        return () => img.removeEventListener('load', onImgLoad);
    }, [activeSrc]);

    useEffect(() => {
        if (imageList.length <= 1) return;
        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % imageList.length);
        }, 3000);
        return () => clearInterval(interval);
    }, [imageList]);

    return (
        <div className="w-full h-full relative bg-[#0a0a0a]">
            {!loaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#0a0a0a]">
                    <div className="w-8 h-8 border border-orange-600/30 border-t-orange-600 rounded-full animate-spin" />
                </div>
            )}
            <img
                src={activeSrc}
                alt={alt}
                decoding="async"
                className={`w-full h-full object-contain p-2 transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'
                    }`}
                onLoad={() => setLoadedSrc(activeSrc)}
            />
            {imageList.length > 1 && (
                <div className="absolute bottom-2 right-2 flex items-center gap-1.5 z-10 bg-black/70 px-2 py-1 rounded-full border border-white/10">
                    {imageList.map((_, idx) => (
                        <div
                            key={idx}
                            className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentIndex ? 'w-4 bg-orange-500' : 'w-1.5 bg-white/40'}`}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

// Helper component to handle smooth iframe transitions and show loading state
const PreviewIframe = ({ videoId }) => {
    const [loadedId, setLoadedId] = useState(null);
    const loaded = loadedId === videoId;

    return (
        <div className="w-full h-full relative bg-black">
            {!loaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-black">
                    <div className="w-8 h-8 border border-orange-600/30 border-t-orange-600 rounded-full animate-spin" />
                </div>
            )}
            <iframe
                key={videoId}
                src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&modestbranding=1&playsinline=1&rel=0`}
                allow="autoplay; encrypted-media"
                className={`w-full h-full border-none pointer-events-none transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'
                    }`}
                onLoad={() => setLoadedId(videoId)}
            />
        </div>
    );
};

const TypewriterInner = ({
    text = '',
    msPerChar = 24,
    cursorClassName = 'bg-red-500',
    syncScroll = false,
}) => {
    const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const [charCount, setCharCount] = useState(() => (prefersReducedMotion ? text.length : 0));
    const anchorRef = useRef(null);
    const isTypingRef = useRef(!prefersReducedMotion && text.length > 0);
    const floatScrollRef = useRef(0);

    // Steady 1-char-at-a-time typewriter cadence so typing stays crisp and legible
    useEffect(() => {
        if (!text || prefersReducedMotion) {
            isTypingRef.current = false;
            return;
        }

        isTypingRef.current = true;
        const timer = setInterval(() => {
            setCharCount((prev) => {
                const next = prev + 1;
                if (next >= text.length) {
                    isTypingRef.current = false;
                    clearInterval(timer);
                    return text.length;
                }
                return next;
            });
        }, msPerChar);

        return () => {
            isTypingRef.current = false;
            clearInterval(timer);
        };
    }, [text, msPerChar, prefersReducedMotion]);

    // Synchronize closest scrollable host seamlessly with newly typed overflow lines, then gentle loop
    useEffect(() => {
        if (!syncScroll) return;
        const el = anchorRef.current?.closest('[data-typewriter-scroll]');
        if (!el) return;

        floatScrollRef.current = 0;
        el.scrollTop = 0;

        let rafId = null;
        let loopPhase = 'typing'; // 'typing' | 'settling' | 'paused-bottom' | 'rewinding' | 'paused-top' | 'reading'
        let phaseTimer = 0;
        let lastTime = performance.now();

        const tick = (now) => {
            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;

            const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);

            if (isTypingRef.current) {
                loopPhase = 'typing';
                if (maxScroll > 0) {
                    floatScrollRef.current += (maxScroll - floatScrollRef.current) * Math.min(1, dt * 8);
                    el.scrollTop = floatScrollRef.current;
                }
            } else if (maxScroll > 2) {
                if (loopPhase === 'typing' || loopPhase === 'settling') {
                    loopPhase = 'settling';
                    floatScrollRef.current += (maxScroll - floatScrollRef.current) * Math.min(1, dt * 8);
                    el.scrollTop = floatScrollRef.current;
                    if (Math.abs(maxScroll - floatScrollRef.current) < 0.6) {
                        floatScrollRef.current = maxScroll;
                        el.scrollTop = maxScroll;
                        loopPhase = 'paused-bottom';
                        phaseTimer = 0;
                    }
                } else if (loopPhase === 'paused-bottom') {
                    phaseTimer += dt;
                    if (phaseTimer >= 2.5) {
                        loopPhase = 'rewinding';
                    }
                } else if (loopPhase === 'rewinding') {
                    floatScrollRef.current += (0 - floatScrollRef.current) * Math.min(1, dt * 4.5);
                    el.scrollTop = floatScrollRef.current;
                    if (floatScrollRef.current < 0.6) {
                        floatScrollRef.current = 0;
                        el.scrollTop = 0;
                        loopPhase = 'paused-top';
                        phaseTimer = 0;
                    }
                } else if (loopPhase === 'paused-top') {
                    phaseTimer += dt;
                    if (phaseTimer >= 1.6) {
                        loopPhase = 'reading';
                    }
                } else if (loopPhase === 'reading') {
                    floatScrollRef.current = Math.min(maxScroll, floatScrollRef.current + dt * 20);
                    el.scrollTop = floatScrollRef.current;
                    if (floatScrollRef.current >= maxScroll - 0.5) {
                        loopPhase = 'paused-bottom';
                        phaseTimer = 0;
                    }
                }
            } else if (!isTypingRef.current) {
                // No vertical overflow once typing ends: stop idle rAF polling
                return;
            }

            rafId = requestAnimationFrame(tick);
        };

        rafId = requestAnimationFrame(tick);

        return () => {
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, [text, syncScroll]);

    const visibleText = text.slice(0, charCount);
    const isTyping = charCount < text.length;

    return (
        <span ref={anchorRef}>
            {visibleText}
            {isTyping && (
                <span
                    aria-hidden="true"
                    className={`inline-block w-[5px] h-[11px] align-middle ml-0.5 animate-pulse ${cursorClassName}`}
                />
            )}
        </span>
    );
};

const TypewriterText = ({ text = '', restartKey, ...props }) => (
    <TypewriterInner key={restartKey ?? text} text={text} {...props} />
);

const Works = () => {
    const [activeProject, setActiveProject] = useState(() =>
        BlenderProjects.length > 0 ? { type: "blender", ...BlenderProjects[0] } : null
    );
    const [hoveredProject, setHoveredProject] = useState(null);
    const [displayProject, setDisplayProject] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [selectedCell, setSelectedCell] = useState(null);
    const [renderedCell, setRenderedCell] = useState(null);
    const [previewPdf, setPreviewPdf] = useState(null);
    const floatingRef = useRef(null);
    const floatingCardRef = useRef(null);
    const floatingDescriptionRef = useRef(null);
    const lastPointerRef = useRef({ x: 0, y: 0 });
    const isPreviewOpenRef = useRef(false);
    const drawerRef = useRef(null);
    const drawerContentRef = useRef(null);

    const categories = ["All", ...new Set(CodingProjects.map(p => p.category).filter(Boolean))];
    const filteredCodingProjects = CodingProjects.filter(p => selectedCategory === "All" || p.category === selectedCategory);

    const headingRef = useRef(null);
    const lineRef = useRef(null);
    const subRef = useRef(null);
    const subRef2 = useRef(null);
    const dashboardRef = useRef(null);
    const [animatedCounts, setAnimatedCounts] = useState({
        blender: 0,
        unreal: 0,
        coding: 0,
        vlsi: 0,
        total: 0,
    });

    const total = BlenderProjects.length + UnrealProjects.length + CodingProjects.length + VLSIProjects.length;

    const handleSelectCell = (cellId) => {
        setSelectedCell((prev) => {
            const next = prev === cellId ? null : cellId;
            if (next) setRenderedCell(next);
            return next;
        });
    };

    // Smoothly animate drawer contents when opening or switching cells
    useEffect(() => {
        if (!selectedCell) return;
        if (drawerContentRef.current) {
            gsap.fromTo(
                drawerContentRef.current,
                { opacity: 0, y: 12 },
                { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out', overwrite: 'auto' }
            );
        }
        if (window.innerWidth < 1024 && drawerRef.current) {
            setTimeout(() => {
                drawerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 180);
        }
    }, [selectedCell]);

    const getProjectMetadata = (project) => {
        if (!project) return { typeStr: "UNKNOWN", dateStr: "N/A" };
        const name = project.name.toLowerCase();
        if (project.type === 'blender') {
            if (name.includes('perfume')) return { typeStr: "GLASS / POLY", dateStr: "2023.11.22" };
            if (name.includes('house')) return { typeStr: "CARTOON / POLY", dateStr: "2023.11.25" };
            if (name.includes('rounded') || name.includes('bottle')) return { typeStr: "GLASS / POLY", dateStr: "2023.11.27" };
            if (name.includes('bulb')) return { typeStr: "REALISTIC / EMISSION", dateStr: "2023.11.29" };
            if (name.includes('rifle')) return { typeStr: "WEAPON / HARD", dateStr: "2023.12.16" };
            if (name.includes('speaker')) return { typeStr: "ELECTRONIC / HARD", dateStr: "2023.12.22" };
            if (name.includes('katana') || name.includes('knife')) return { typeStr: "MELEE / WEAPON", dateStr: "2024.04.10" };
            return { typeStr: "3D ASSET / POLY", dateStr: "2023.12.20" };
        }
        if (project.type === 'unreal') {
            if (name.includes('combat')) return { typeStr: "BLUEPRINT / COMPONENT", dateStr: "2024.12.20" };
            if (name.includes('optimization')) return { typeStr: "UE5 / RENDER", dateStr: "2025.01.05" };
            if (name.includes('enemy')) return { typeStr: "AI / PATHFINDING", dateStr: "2025.01.12" };
            if (name.includes('target')) return { typeStr: "CAMERA / TRACE", dateStr: "2025.01.20" };
            return { typeStr: "UE5 / LEVEL DESIGN", dateStr: "2024.12.15" };
        }
        if (project.type === 'coding') {
            if (name.includes('re-plotter') || name.includes('replotter')) return { typeStr: "PYTHON / ANALYSIS", dateStr: "2024.06.10" };
            if (name.includes('forge')) return { typeStr: "C++ / TERMINAL", dateStr: "2024.08.15" };
            return { typeStr: "SOFTWARE / SYSTEM", dateStr: "2024.07.01" };
        }
        if (project.type === 'vlsi') {
            return { typeStr: "VLSI / 90NM CMOS", dateStr: "2024.09.15" };
        }
        return { typeStr: "PORTFOLIO / OBJ", dateStr: "2024.01.01" };
    };

    const getProjectIndexTag = (project) => {
        if (!project) return "N/A";
        let prefix = "OBJ";
        let list = [];
        if (project.type === 'blender') { prefix = "OBJ"; list = BlenderProjects; }
        else if (project.type === 'unreal') { prefix = "SIM"; list = UnrealProjects; }
        else if (project.type === 'coding') { prefix = "DEV"; list = CodingProjects; }
        else if (project.type === 'vlsi') { prefix = "FAB"; list = VLSIProjects; }

        const idx = list.findIndex(p => p.name === project.name);
        const numStr = String(idx !== -1 ? idx + 1 : 1).padStart(2, '0');
        return `${prefix}_${numStr}`;
    };

    const getButtonText = (project) => {
        if (!project) return "LAUNCH";
        if (project.type === 'unreal') return "WATCH_GAMEPLAY";
        if (project.type === 'coding') return "GITHUB_REPO";
        if (project.type === 'blender') return "VIEW_3D_POST";
        return "LAUNCH_PROJECT";
    };

    const hoverTimeoutRef = useRef(null);

    const handleProjectHover = (projectInfo) => {
        if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
        hoverTimeoutRef.current = setTimeout(() => {
            setActiveProject(projectInfo);
            setHoveredProject(projectInfo);
        }, 50);
    };

    const handleProjectLeave = () => {
        if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
        setHoveredProject(null);
    };

    // Clean up hover timeout on unmount
    useEffect(() => {
        return () => {
            if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
        };
    }, []);

    // Preload all project images for instant swapping (deferred to prioritize main page load animations)
    useEffect(() => {
        const timer = setTimeout(() => {
            const imagesToPreload = [
                ...BlenderProjects.map(p => p.image),
                ...CodingProjects.map(p => p.image),
                ...VLSIProjects.map(p => p.image)
            ].filter(Boolean);

            imagesToPreload.forEach((src) => {
                const img = new Image();
                img.src = src;
            });
        }, 1500);
        return () => clearTimeout(timer);
    }, []);

    const getPreviewCoords = (clientX, clientY) => {
        const cardWidth = floatingRef.current?.offsetWidth || 480;
        const cardHeight = floatingRef.current?.offsetHeight || 580;
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;

        let targetX = clientX + 20;
        let targetY = clientY + 20;

        if (targetX + cardWidth > viewportWidth) {
            targetX = clientX - cardWidth - 20;
        }
        if (targetY + cardHeight > viewportHeight) {
            targetY = clientY - cardHeight - 20;
        }
        if (targetX < 10) targetX = 10;
        if (targetY < 10) targetY = 10;

        return { targetX, targetY };
    };

    // Track mouse position and update floating preview coordinates
    useEffect(() => {
        const handleMouseMove = (e) => {
            lastPointerRef.current = { x: e.clientX, y: e.clientY };
            if (!floatingRef.current || !isPreviewOpenRef.current) return;

            const { targetX, targetY } = getPreviewCoords(e.clientX, e.clientY);

            gsap.to(floatingRef.current, {
                x: targetX,
                y: targetY,
                duration: 0.12,
                ease: "power2.out",
                overwrite: "auto"
            });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
        };
    }, []);

    // Handle opening and closing the floating preview card
    useEffect(() => {
        if (hoveredProject) {
            if (!isPreviewOpenRef.current && floatingRef.current) {
                const { targetX, targetY } = getPreviewCoords(
                    lastPointerRef.current.x,
                    lastPointerRef.current.y
                );
                gsap.set(floatingRef.current, { x: targetX, y: targetY });
            }
            isPreviewOpenRef.current = true;
            const rafId = requestAnimationFrame(() => setDisplayProject(hoveredProject));
            return () => cancelAnimationFrame(rafId);
        }

        isPreviewOpenRef.current = false;
        if (!floatingCardRef.current) {
            const rafId = requestAnimationFrame(() => setDisplayProject(null));
            return () => cancelAnimationFrame(rafId);
        }

        gsap.killTweensOf(floatingCardRef.current);
        gsap.to(floatingCardRef.current, {
            opacity: 0,
            scale: 0.9,
            y: 10,
            duration: 0.2,
            ease: "power2.in",
            overwrite: "auto",
            onComplete: () => {
                if (!isPreviewOpenRef.current) {
                    setDisplayProject(null);
                }
            }
        });
    }, [hoveredProject]);

    // Pop-up HUD entrance animation whenever displayProject opens or switches
    useEffect(() => {
        if (!displayProject || !floatingCardRef.current) return;

        const ctx = gsap.context(() => {
            const tl = gsap.timeline();
            tl.fromTo(
                floatingCardRef.current,
                {
                    opacity: 0,
                    scale: 0.88,
                    y: 16,
                    clipPath: 'inset(0 0 18% 0)',
                },
                {
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    clipPath: 'inset(0 0 0% 0)',
                    duration: 0.36,
                    ease: 'back.out(1.45)',
                    clearProps: 'clipPath',
                }
            )
                .fromTo(
                    '.preview-pop-bar',
                    { scaleX: 0, transformOrigin: 'left center' },
                    { scaleX: 1, duration: 0.28, ease: 'power3.out' },
                    0.06
                )
                .fromTo(
                    '.preview-pop-item',
                    { opacity: 0, y: 8 },
                    { opacity: 1, y: 0, duration: 0.24, stagger: 0.03, ease: 'power2.out' },
                    0.1
                );
        }, floatingCardRef);

        return () => ctx.revert();
    }, [displayProject]);

    // Track category switch animations for coding list (only when coding view is rendered)
    useEffect(() => {
        if (renderedCell !== 'coding') return;
        const codingRows = drawerRef.current?.querySelectorAll('.gsap-coding-row');
        if (!codingRows?.length) return;

        gsap.fromTo(
            codingRows,
            { opacity: 0, x: -10 },
            { opacity: 1, x: 0, duration: 0.3, stagger: 0.05, ease: "power2.out" }
        );
    }, [selectedCategory, renderedCell]);


    /* ================= GSAP ANIMATIONS ================= */
    useGSAP(() => {
        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: "#works",
                start: "top 90%",
            }
        });

        // Heading Reveal
        if (headingRef.current) {
            const headerBlock = headingRef.current.querySelector('.header-block');
            const headerChars = headingRef.current.querySelectorAll('.header-char');

            if (headerBlock) {
                tl.from(headerBlock, {
                    duration: 0.5,
                    scaleX: 0,
                    opacity: 0,
                    transformOrigin: "right center",
                    ease: "power2.out",
                });
            }
            if (headerChars.length) {
                tl.from(headerChars, {
                    duration: 0.6,
                    opacity: 0,
                    y: 30,
                    rotateX: -90,
                    stagger: 0.03,
                    ease: "back.out(1.7)",
                }, "-=0.2");
            }
            if (lineRef.current) {
                tl.from(lineRef.current, {
                    duration: 0.8,
                    scaleX: 0,
                    transformOrigin: "right center",
                    ease: "power3.out",
                }, "-=0.4");
            }
        }

        // Subtitles Reveal
        const isMobile = window.innerWidth < 768;
        const subToAnimate = isMobile ? subRef2.current : subRef.current;
        if (subToAnimate?.children?.length) {
            tl.from(subToAnimate.children, {
                duration: 0.6,
                opacity: 0,
                y: 30,
                ease: "circ.out",
            }, "-=0.3");
        }

        // Main Dashboard Grow Reveal
        if (dashboardRef.current) {
            tl.from(dashboardRef.current, {
                y: 50,
                opacity: 0,
                duration: 0.8,
                ease: "power2.out",
            }, "-=0.4");
        }

        // Batched single ScrollTrigger count-up across all archive counters
        if (dashboardRef.current) {
            const values = {
                blender: BlenderProjects.length,
                unreal: UnrealProjects.length,
                coding: CodingProjects.length,
                vlsi: VLSIProjects.length,
                total,
            };
            const progressObj = { p: 0 };
            gsap.to(progressObj, {
                p: 1,
                duration: 2,
                ease: 'power2.out',
                scrollTrigger: { trigger: dashboardRef.current, start: 'top 85%' },
                onUpdate: () => {
                    const p = progressObj.p;
                    setAnimatedCounts({
                        blender: Math.round(values.blender * p),
                        unreal: Math.round(values.unreal * p),
                        coding: Math.round(values.coding * p),
                        vlsi: Math.round(values.vlsi * p),
                        total: Math.round(values.total * p),
                    });
                },
            });
        }

        // Parallax scroll animation for background watermark
        const watermarks = gsap.utils.toArray(".works-watermark");
        if (watermarks.length) {
            gsap.fromTo(watermarks,
                { xPercent: -8 },
                {
                    xPercent: 8,
                    scrollTrigger: {
                        trigger: "#works",
                        start: "top bottom",
                        end: "bottom top",
                        scrub: 0.5,
                    }
                }
            );
        }

    }, [BlenderProjects.length, UnrealProjects.length, CodingProjects.length, VLSIProjects.length]);

    return (
        <section id="works" className='relative z-10 min-h-screen flex flex-col py-20 overflow-hidden bg-[#eae8e4] text-[#111111]'>
            {/* Background Light Text Watermark */}
            <div
                className="works-watermark absolute left-0 top-10 select-none pointer-events-none text-[16vw] font-black uppercase leading-none text-[#111111]/[0.02] z-0 tracking-tighter"
            >
                WORKS
            </div>

            {/* Header */}
            <div className='flex items-center gap-2 sm:gap-4 mb-10 px-4 sm:px-6 md:px-10 select-none w-full max-w-full overflow-hidden' ref={headingRef} style={{ perspective: "1000px" }}>
                <div ref={lineRef} className='flex-1 min-w-[12px] h-[1px] bg-[#cfccb8]' />
                <h1 className='text-xs xs:text-base sm:text-2xl md:text-4xl lg:text-5xl font-bold uppercase tracking-wider sm:tracking-widest overflow-hidden flex flex-nowrap whitespace-nowrap py-1 shrink-0'>
                    {(() => {
                        const headerText = "[ SYS.WORKS_DB ]";
                        return headerText.split("").map((char, index) => (
                            <span
                                key={index}
                                className="header-char inline-block origin-bottom text-[#111111]"
                            >
                                {char === " " ? "\u00A0" : char}
                            </span>
                        ));
                    })()}
                </h1>
                <div className='header-block w-8 sm:w-12 h-1.5 sm:h-2 bg-orange-600/60 shrink-0' />
            </div>

            <div
                ref={subRef}
                className='hidden lg:flex flex-col text-end mt-5 md:mt-0 px-5 md:px-10 text-xl font-light tracking-widest uppercase text-neutral-500'
            >
                <p>// A curated collection of my creative projects.</p>
                <p>// Blending 3D design and immersive interactive systems.</p>
                <p>// Currently focusing on Unreal Engine and VLSI circuit design.</p>
            </div>

            <div
                ref={subRef2}
                className='text-end m-5 text-[0.7rem] md:text-sm text-neutral-500 md:hidden flex flex-col tracking-widest uppercase'
            >
                <p>// Creative projects.</p>
                <p>// 3D and Unreal Engine.</p>
                <p>// VLSI design.</p>
            </div>

            {/* ══════════ CYBERPUNK RADIAL NODE TREE + RIGHT SCROLL WINDOW ══════════ */}
            {(() => {
                const archiveNodes = [
                    {
                        id: 'all',
                        title: 'ALL WORKS',
                        archiveTitle: 'ALL_ARCHIVES_DB',
                        sublabel: 'FULL INDEX',
                        description: 'Complete catalog spanning 3D modeling, Unreal Engine gameplay, software tools, and VLSI circuit design.',
                        count: animatedCounts.total,
                        actualCount: total,
                        icon: 'mdi:database-outline',
                        iconClass: 'text-[#111111]',
                    },
                    {
                        id: 'blender',
                        title: 'BLENDER',
                        archiveTitle: 'BLENDER ARCHIVE',
                        sublabel: '3D ASSETS',
                        description: 'Hard-surface models, stylized scenes, and realistic product renders crafted in Blender.',
                        count: animatedCounts.blender,
                        actualCount: BlenderProjects.length,
                        icon: 'logos:blender',
                    },
                    {
                        id: 'unreal',
                        title: 'UNREAL',
                        archiveTitle: 'UNREAL ARCHIVE',
                        sublabel: 'DEMO VIDEOS',
                        description: 'Modular gameplay mechanics, AI behavior trees, combat systems, and level optimizations in UE5.',
                        count: animatedCounts.unreal,
                        actualCount: UnrealProjects.length,
                        icon: 'devicon:unrealengine',
                        iconClass: 'text-[#111111]',
                    },
                    {
                        id: 'coding',
                        title: 'CODING',
                        archiveTitle: 'CODING ARCHIVE',
                        sublabel: 'SOFT INDEX',
                        description: 'Python visualization tools, C++ terminal applications, and custom engineering software.',
                        count: animatedCounts.coding,
                        actualCount: CodingProjects.length,
                        icon: 'mdi:code-braces',
                        iconClass: 'text-[#111111]',
                    },
                    {
                        id: 'vlsi',
                        title: 'VLSI',
                        archiveTitle: 'VLSI ARCHIVE',
                        sublabel: 'FAB INDEX',
                        description: '90nm CMOS circuit designs, schematic verification, and microelectronic layout studies.',
                        count: animatedCounts.vlsi,
                        actualCount: VLSIProjects.length,
                        icon: 'mdi:chip',
                        iconClass: 'text-[#111111]',
                    },
                ];

                const isDrawerOpen = Boolean(selectedCell);
                const activeMeta = archiveNodes.find((n) => n.id === renderedCell) || null;

                const getProjectsForCell = (cellId) => {
                    if (cellId === 'blender') {
                        return BlenderProjects.map((p, idx) => ({
                            ...p,
                            type: 'blender',
                            tag: `OBJ_${String(idx + 1).padStart(2, '0')}`,
                            url: p.link,
                        })).reverse();
                    }
                    if (cellId === 'unreal') {
                        return UnrealProjects.map((p, idx) => ({
                            ...p,
                            type: 'unreal',
                            tag: `SIM_${String(idx + 1).padStart(2, '0')}`,
                            url: p.Link,
                        })).reverse();
                    }
                    if (cellId === 'coding') {
                        return filteredCodingProjects.map((p, idx) => ({
                            ...p,
                            type: 'coding',
                            tag: `DEV_${String(idx + 1).padStart(2, '0')}`,
                            url: p.Link,
                        })).reverse();
                    }
                    if (cellId === 'vlsi') {
                        return VLSIProjects.map((p, idx) => ({
                            ...p,
                            type: 'vlsi',
                            tag: `FAB_${String(idx + 1).padStart(2, '0')}`,
                            badge: 'VLSI',
                            url: p.Link || p.link,
                        })).reverse();
                    }
                    if (cellId === 'all') {
                        return [
                            ...BlenderProjects.map((p, idx) => ({
                                ...p,
                                type: 'blender',
                                tag: `OBJ_${String(idx + 1).padStart(2, '0')}`,
                                badge: '3D',
                                url: p.link,
                            })),
                            ...UnrealProjects.map((p, idx) => ({
                                ...p,
                                type: 'unreal',
                                tag: `SIM_${String(idx + 1).padStart(2, '0')}`,
                                badge: 'UE5',
                                url: p.Link,
                            })),
                            ...CodingProjects.map((p, idx) => ({
                                ...p,
                                type: 'coding',
                                tag: `DEV_${String(idx + 1).padStart(2, '0')}`,
                                badge: p.category || 'CODE',
                                url: p.Link,
                            })),
                            ...VLSIProjects.map((p, idx) => ({
                                ...p,
                                type: 'vlsi',
                                tag: `FAB_${String(idx + 1).padStart(2, '0')}`,
                                badge: 'VLSI',
                                url: p.Link || p.link,
                            })),
                        ].reverse();
                    }
                    return [];
                };

                const activeList = getProjectsForCell(renderedCell);

                return (
                    <div className="px-4 sm:px-6 md:px-10 mt-10 relative z-10">
                        <div
                            ref={dashboardRef}
                            className={`border border-[#cfccb8] bg-[#eae8e4]/60 p-4 sm:p-6 md:p-8 flex flex-col lg:flex-row items-stretch justify-center transition-[gap] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${isDrawerOpen ? 'lg:gap-6' : 'lg:gap-0'
                                } relative overflow-hidden`}
                        >
                            {/* Radial Node Tree (smoothly resizes via container queries as drawer opens/closes) */}
                            <div className="flex-1 min-w-0 flex items-center justify-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]">
                                <WorksNodeTree
                                    nodes={archiveNodes}
                                    activeId={selectedCell}
                                    totalCount={animatedCounts.total}
                                    onSelect={handleSelectCell}
                                />
                            </div>

                            {/* Right-Hand Smoothly Sliding Scroll Window */}
                            <div
                                ref={drawerRef}
                                aria-hidden={!isDrawerOpen}
                                className={`grid transition-[grid-template-rows,opacity,margin,width,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:block lg:shrink-0 lg:overflow-hidden ${isDrawerOpen
                                    ? 'grid-rows-[1fr] opacity-100 mt-6 lg:mt-0 lg:w-[400px] xl:w-[460px] lg:translate-x-0 pointer-events-auto'
                                    : 'grid-rows-[0fr] opacity-0 mt-0 lg:w-0 lg:translate-x-6 pointer-events-none'
                                    }`}
                            >
                                <div className="min-h-0 overflow-hidden">
                                    {activeMeta && (
                                        <div className="w-full lg:w-[400px] xl:w-[460px] h-[540px] lg:h-[680px] xl:h-[720px] border border-[#111111]/80 bg-[#f4f2ee]/95 shadow-xl flex flex-col overflow-hidden relative">
                                            {/* Top Orange Accent Bar */}
                                            <div className="h-[3px] w-full bg-orange-600 shrink-0" />

                                            <div ref={drawerContentRef} className="flex flex-col flex-1 min-h-0 overflow-hidden">
                                                {/* Scroll Window Header (Cyberpunk Inspector Style) */}
                                                <div className="p-5 border-b border-[#cfccb8] flex flex-col gap-2 bg-[#eae8e4]/70 shrink-0">
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div>
                                                            <h3 className="text-sm sm:text-base font-black tracking-[0.18em] text-[#111111] uppercase">
                                                                {activeMeta.archiveTitle}
                                                            </h3>
                                                            <span className="text-[10px] font-mono tracking-[0.2em] text-orange-600 font-bold uppercase mt-1 block">
                                                                // COUNT {String(activeMeta.actualCount).padStart(2, '0')} · {activeMeta.sublabel}
                                                            </span>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedCell(null)}
                                                            className="liquid-glass-btn rounded-full px-3 py-1 text-[10px] font-mono tracking-widest uppercase cursor-pointer shrink-0 active:scale-95"
                                                        >
                                                            [ × ]
                                                        </button>
                                                    </div>

                                                    <p className="text-[11px] text-neutral-500 leading-relaxed min-h-[2.4em]">
                                                        <TypewriterText
                                                            text={activeMeta.description}
                                                            restartKey={renderedCell}
                                                            msPerChar={20}
                                                            cursorClassName="bg-orange-600"
                                                        />
                                                    </p>

                                                    {/* Coding Category Filter Tabs */}
                                                    {renderedCell === 'coding' && (
                                                        <div className="flex gap-2 pt-2 select-none">
                                                            {categories.map((category) => (
                                                                <button
                                                                    key={category}
                                                                    type="button"
                                                                    onClick={() => setSelectedCategory(category)}
                                                                    className={`rounded-full px-3.5 py-1 text-[10px] tracking-widest uppercase cursor-pointer active:scale-95 ${selectedCategory === category
                                                                        ? 'liquid-glass-btn-accent font-bold'
                                                                        : 'liquid-glass-btn opacity-85'
                                                                        }`}
                                                                >
                                                                    {category}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Scrollable Project Spine Content */}
                                                <SchematicScrollBox>
                                                    {activeList.map((project, index) => {
                                                        const isActive =
                                                            activeProject &&
                                                            activeProject.type === project.type &&
                                                            activeProject.name === project.name;
                                                        return (
                                                            <SchematicItem
                                                                key={`${project.type}-${project.name}-${index}`}
                                                                index={index}
                                                                tag={project.tag}
                                                                title={project.name}
                                                                badge={project.badge}
                                                                isActive={Boolean(isActive)}
                                                                className={renderedCell === 'coding' ? 'gsap-coding-row' : ''}
                                                                onMouseEnter={() => handleProjectHover(project)}
                                                                onMouseLeave={handleProjectLeave}
                                                                onClick={() => {
                                                                    if (project.url && project.url.toLowerCase().endsWith('.pdf')) {
                                                                        setPreviewPdf(project.url);
                                                                    } else if (project.url) {
                                                                        window.open(project.url, '_blank', 'noopener,noreferrer');
                                                                    }
                                                                }}
                                                            />
                                                        );
                                                    })}
                                                </SchematicScrollBox>

                                                {/* Bottom Inspector Prompt Bar */}
                                                <div className="px-5 py-2.5 border-t border-[#cfccb8] bg-[#eae8e4]/80 flex items-center justify-between text-[9px] font-mono tracking-[0.18em] text-neutral-500 uppercase shrink-0">
                                                    <span>HOVER TO PREVIEW</span>
                                                    <span className="text-orange-600 font-bold">[ CLICK TO LAUNCH ]</span>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })()}

            {/* Floating Preview Window (Cyberpunk Card rendered above custom cursor) */}
            {typeof document !== 'undefined' && createPortal(
            <div
                ref={floatingRef}
                className="works-floating-preview fixed top-0 left-0 pointer-events-none z-[100000] w-[460px] xl:w-[490px] hidden lg:block"
                style={{ transform: "translate3d(-1000px, -1000px, 0)" }}
            >
                {displayProject && (() => {
                    const { typeStr } = getProjectMetadata(displayProject);
                    const indexTag = getProjectIndexTag(displayProject);
                    const actionLabel = getButtonText(displayProject);
                    const numCode = indexTag.split('_')[1] || '01';
                    const domainCode =
                        displayProject.type === 'unreal'
                            ? 'UE5'
                            : displayProject.type === 'blender'
                                ? '3D'
                                : displayProject.type === 'coding'
                                    ? 'DEV'
                                    : 'FAB';
                    const mediaMode = displayProject.type === 'unreal' ? 'VID' : 'IMG';

                    return (
                        <div
                            ref={floatingCardRef}
                            className="flex flex-col bg-[#0a0a0a] border border-red-600/80 shadow-[0_24px_64px_rgba(0,0,0,0.7)] origin-top-left"
                        >
                            {/* UPPER WHITE SECTION */}
                            <div className="bg-white text-[#0a0a0a] flex flex-col">
                                {/* Title & Type Header */}
                                <div className="preview-pop-item px-4 pt-3.5 pb-2.5 flex flex-col gap-0.5">
                                    <span className="text-base font-black tracking-wider uppercase leading-tight text-[#0a0a0a]">
                                        {displayProject.name}
                                    </span>
                                    <span className="text-[11px] font-bold tracking-[0.16em] uppercase text-neutral-500">
                                        {typeStr}
                                    </span>
                                </div>

                                {/* Red Accent Divider Bar */}
                                <div className="preview-pop-bar bg-red-600 px-4 py-1 flex items-center justify-between">
                                    <span className="bg-[#0a0a0a] text-white px-2 py-0.5 text-[9px] font-mono font-bold tracking-widest uppercase">
                                        {indexTag}
                                    </span>
                                    <span className="text-white text-[9px] font-mono font-bold tracking-[0.18em] uppercase">
                                        SUDIP_TECH // DB
                                    </span>
                                </div>

                                {/* Media Preview Viewport */}
                                <div className="w-full aspect-video overflow-hidden relative bg-[#0a0a0a] border-y border-[#0a0a0a]/15 shrink-0">
                                    {displayProject.type === 'unreal' ? (
                                        (() => {
                                            const videoId = displayProject.Link ? displayProject.Link.split('/').pop().split('?')[0] : '';
                                            return <PreviewIframe videoId={videoId} />;
                                        })()
                                    ) : (
                                        <PreviewImage src={displayProject.image} images={displayProject.images} alt={displayProject.name} />
                                    )}
                                </div>

                                {/* 3-Column Stat Strip */}
                                <div className="preview-pop-item grid grid-cols-3 divide-x divide-[#0a0a0a]/15 border-t border-[#0a0a0a]/15 text-center bg-white">
                                    <div className="py-2 px-1 flex flex-col items-center">
                                        <span className="text-[9px] font-mono tracking-widest text-neutral-500 uppercase">IDX</span>
                                        <span className="text-base font-black text-[#0a0a0a] leading-tight tabular-nums">{numCode}</span>
                                    </div>
                                    <div className="py-2 px-1 flex flex-col items-center">
                                        <span className="text-[9px] font-mono tracking-widest text-neutral-500 uppercase">SYS</span>
                                        <span className="text-base font-black text-red-600 leading-tight">{domainCode}</span>
                                    </div>
                                    <div className="py-2 px-1 flex flex-col items-center">
                                        <span className="text-[9px] font-mono tracking-widest text-neutral-500 uppercase">MOD</span>
                                        <span className="text-base font-black text-[#0a0a0a] leading-tight">{mediaMode}</span>
                                    </div>
                                </div>
                            </div>

                            {/* LOWER BLACK SECTION */}
                            <div className="bg-[#0a0a0a] text-white p-4 flex flex-col gap-3 border-t-2 border-red-600">
                                {/* Quick Telemetry Spec Lines */}
                                <div className="preview-pop-item flex flex-col gap-1 text-[11px] font-mono">
                                    <div className="flex items-center gap-3">
                                        <span className="text-red-500 font-bold w-6">01</span>
                                        <span className="text-white/55 uppercase w-16">MODE</span>
                                        <span className="text-white font-semibold uppercase">{displayProject.type}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-red-500 font-bold w-6">02</span>
                                        <span className="text-white/55 uppercase w-16">ACTION</span>
                                        <span className="text-red-500 font-bold uppercase">{actionLabel}</span>
                                    </div>
                                </div>

                                {/* Scrollable Description Block */}
                                <div
                                    ref={floatingDescriptionRef}
                                    data-typewriter-scroll="true"
                                    className="preview-pop-item text-[11px] text-white/80 leading-relaxed max-h-[110px] overflow-hidden select-none border-l-2 border-red-600 pl-3"
                                >
                                    <span className="text-[9px] font-mono tracking-[0.18em] text-red-500 font-bold uppercase block mb-0.5">
                                        // DETAILS
                                    </span>
                                    <p>
                                        <TypewriterText
                                            text={displayProject.description || ''}
                                            restartKey={`${displayProject.type}-${displayProject.name}`}
                                            msPerChar={24}
                                            cursorClassName="bg-red-500"
                                            syncScroll={true}
                                        />
                                    </p>
                                </div>

                                {/* Bottom 4-Slot Modular Grid */}
                                <div className="preview-pop-item grid grid-cols-4 border border-red-600/45 divide-x divide-red-600/45 text-center items-center">
                                    <div className="py-2 flex items-center justify-center">
                                        <svg viewBox="0 0 24 24" className="w-5 h-5 stroke-red-500" fill="none" strokeWidth="2">
                                            <path d="M4 4 L9 9 M20 4 L15 9 M4 20 L9 15 M20 20 L15 15" />
                                            <rect x="9" y="9" width="6" height="6" />
                                        </svg>
                                    </div>
                                    <div className="py-1.5 px-1 text-[8px] font-mono uppercase tracking-wider text-white/75 leading-tight">
                                        {domainCode}<br />MODULE
                                    </div>
                                    <div className="py-1.5 px-1 text-[8px] font-mono uppercase tracking-wider text-white/75 leading-tight">
                                        {mediaMode}<br />STREAM
                                    </div>
                                    <div className="py-1.5 px-1 text-[8px] font-mono uppercase tracking-wider text-red-500 font-bold leading-tight">
                                        READY<br />STATUS
                                    </div>
                                </div>

                                {/* Micro-Footer Disclaimer */}
                                <div className="preview-pop-item text-[7px] font-mono tracking-[0.14em] text-white/45 uppercase leading-snug pt-0.5">
                                    AUTHORIZED ARCHIVE PREVIEW // INSPECTING REGISTERED BUILD — CLICK ITEM TO LAUNCH
                                </div>
                            </div>
                        </div>
                    );
                })()}
            </div>,
            document.body
            )}

            {/* Document Preview Modal */}
            <PdfModal pdfUrl={previewPdf} onClose={() => setPreviewPdf(null)} />
        </section >
    );
};

export default Works;