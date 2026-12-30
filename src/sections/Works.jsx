import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useMediaQuery } from 'react-responsive';
import { useLenis } from 'lenis/react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Icon } from '@iconify/react';
import { BlenderProjects, UnrealProjects, CodingProjects, VLSIProjects } from '../constants';
import PdfModal from '../componnts/PdfModal.jsx';
import { SchematicScrollBox, SchematicItem } from '../componnts/SchematicList.jsx';
import { ModularDigits } from '../componnts/ModularCounter.jsx';
import {
  computeBentoLayout,
  BENTO_COL_SPAN,
  BENTO_ROW_SPAN,
  animateBentoModalOpen,
  animateBentoModalClose,
} from '../utils/bentoLayout';
import { lockPageScroll } from '../utils/scrollLock';

gsap.registerPlugin(ScrollTrigger);

// Helper component to handle smooth image transitions and loading state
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
        className={`w-full h-full object-contain p-2 transition-opacity duration-500 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
        onLoad={() => setLoadedSrc(activeSrc)}
      />
      {imageList.length > 1 && (
        <div className="absolute bottom-2 right-2 flex items-center gap-1.5 z-10 bg-black/70 px-2 py-1 rounded-full border border-white/10">
          {imageList.map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === currentIndex ? 'w-4 bg-orange-500' : 'w-1.5 bg-white/40'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Helper component to handle smooth iframe transitions and loading state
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
        title="Project Demo Preview"
        className={`w-full h-full border-none pointer-events-none transition-opacity duration-500 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
        onLoad={() => setLoadedId(videoId)}
      />
    </div>
  );
};

const TypewriterInner = ({
  text = '',
  msPerChar = 24,
  startDelayMs = 0,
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

  useEffect(() => {
    if (!text || prefersReducedMotion) {
      isTypingRef.current = false;
      return;
    }

    isTypingRef.current = true;
    let timer = null;
    const startTimer = setTimeout(() => {
      timer = setInterval(() => {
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
    }, startDelayMs);

    return () => {
      isTypingRef.current = false;
      clearTimeout(startTimer);
      if (timer) clearInterval(timer);
    };
  }, [text, msPerChar, startDelayMs, prefersReducedMotion]);

  // Synchronize closest scrollable host seamlessly with newly typed overflow lines
  useEffect(() => {
    if (!syncScroll) return;
    const el = anchorRef.current?.closest('[data-typewriter-scroll]');
    if (!el) return;

    floatScrollRef.current = 0;
    el.scrollTop = 0;

    let rafId = null;
    let loopPhase = 'typing';
    let phaseTimer = 0;
    let lastTime = null;

    const tick = (now) => {
      if (lastTime === null) lastTime = now;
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
          if (phaseTimer >= 2.5) loopPhase = 'rewinding';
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
          if (phaseTimer >= 1.6) loopPhase = 'reading';
        } else if (loopPhase === 'reading') {
          floatScrollRef.current = Math.min(maxScroll, floatScrollRef.current + dt * 20);
          el.scrollTop = floatScrollRef.current;
          if (floatScrollRef.current >= maxScroll - 0.5) {
            loopPhase = 'paused-bottom';
            phaseTimer = 0;
          }
        }
      } else if (!isTypingRef.current) {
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

const getProjectMetadata = (project) => {
  if (!project) return { typeStr: 'UNKNOWN', dateStr: 'N/A' };
  const name = project.name.toLowerCase();
  if (project.type === 'blender') {
    if (name.includes('perfume')) return { typeStr: 'GLASS / POLY', dateStr: '2023.11.22' };
    if (name.includes('house')) return { typeStr: 'CARTOON / POLY', dateStr: '2023.11.25' };
    if (name.includes('rounded') || name.includes('bottle'))
      return { typeStr: 'GLASS / POLY', dateStr: '2023.11.27' };
    if (name.includes('bulb')) return { typeStr: 'REALISTIC / EMISSION', dateStr: '2023.11.29' };
    if (name.includes('rifle')) return { typeStr: 'WEAPON / HARD', dateStr: '2023.12.16' };
    if (name.includes('speaker')) return { typeStr: 'ELECTRONIC / HARD', dateStr: '2023.12.22' };
    if (name.includes('katana') || name.includes('knife'))
      return { typeStr: 'MELEE / WEAPON', dateStr: '2024.04.10' };
    return { typeStr: '3D ASSET / POLY', dateStr: '2023.12.20' };
  }
  if (project.type === 'unreal') {
    if (name.includes('combat')) return { typeStr: 'BLUEPRINT / COMPONENT', dateStr: '2024.12.20' };
    if (name.includes('optimization')) return { typeStr: 'UE5 / RENDER', dateStr: '2025.01.05' };
    if (name.includes('enemy')) return { typeStr: 'AI / PATHFINDING', dateStr: '2025.01.12' };
    if (name.includes('target')) return { typeStr: 'CAMERA / TRACE', dateStr: '2025.01.20' };
    return { typeStr: 'UE5 / LEVEL DESIGN', dateStr: '2024.12.15' };
  }
  if (project.type === 'coding') {
    if (name.includes('re-plotter') || name.includes('replotter'))
      return { typeStr: 'PYTHON / ANALYSIS', dateStr: '2024.06.10' };
    if (name.includes('forge')) return { typeStr: 'C++ / TERMINAL', dateStr: '2024.08.15' };
    return { typeStr: `${project.category || 'SOFTWARE'} / DEV`, dateStr: '2024.07.18' };
  }
  if (project.type === 'vlsi') {
    return { typeStr: '90NM CMOS / CADENCE', dateStr: '2024.09.05' };
  }
  return { typeStr: 'ARCHIVED_DATA', dateStr: '2024.01.01' };
};

const getProjectIndexTag = (project) => {
  if (!project) return 'SYS_00';
  return project.tag || 'SYS_01';
};

const getButtonText = (project) => {
  if (!project) return 'INSPECT';
  if (project.type === 'unreal') return 'WATCH_GAMEPLAY';
  if (project.type === 'coding') return 'VIEW_REPO';
  if (project.type === 'vlsi') return 'OPEN_PDF';
  return 'VIEW_RENDER';
};

const Works = () => {
  const [activeProject, setActiveProject] = useState(() =>
    BlenderProjects.length > 0 ? { type: 'blender', ...BlenderProjects[0] } : null
  );
  const [hoveredProject, setHoveredProject] = useState(null);
  const [displayProject, setDisplayProject] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedCell, setSelectedCell] = useState(null);
  const [renderedCell, setRenderedCell] = useState(null);
  const [previewPdf, setPreviewPdf] = useState(null);

  const isDesktopLg = useMediaQuery({ minWidth: 1024 });
  const lenis = useLenis();

  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const lineRef = useRef(null);
  const subRef = useRef(null);
  const subRef2 = useRef(null);
  const dashboardRef = useRef(null);
  const floatingRef = useRef(null);
  const floatingCardRef = useRef(null);
  const floatingDescriptionRef = useRef(null);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const isPreviewOpenRef = useRef(false);
  const drawerRef = useRef(null);
  const drawerContentRef = useRef(null);
  const hoverTimeoutRef = useRef(null);
  const mobileOriginRectRef = useRef(null);
  const mobileBackdropRef = useRef(null);
  const mobilePopupCardRef = useRef(null);
  const isClosingMobileRef = useRef(false);

  const [animatedCounts, setAnimatedCounts] = useState({
    blender: 0,
    unreal: 0,
    coding: 0,
    vlsi: 0,
    total: 0,
  });

  const total =
    BlenderProjects.length + UnrealProjects.length + CodingProjects.length + VLSIProjects.length;

  const categories = useMemo(
    () => ['All', ...new Set(CodingProjects.map((p) => p.category).filter(Boolean))],
    []
  );
  const filteredCodingProjects = useMemo(
    () => CodingProjects.filter((p) => selectedCategory === 'All' || p.category === selectedCategory),
    [selectedCategory]
  );

  const closeMobilePopup = () => {
    if (!selectedCell || isClosingMobileRef.current) return;
    isClosingMobileRef.current = true;
    animateBentoModalClose(
      mobileBackdropRef.current,
      mobilePopupCardRef.current,
      mobileOriginRectRef.current,
      () => {
        isClosingMobileRef.current = false;
        setSelectedCell(null);
      }
    );
  };

  const handleSelectCell = (cellId, cardEl) => {
    if (!isDesktopLg) {
      isClosingMobileRef.current = false;
      mobileOriginRectRef.current = cardEl ? cardEl.getBoundingClientRect() : null;
      if (selectedCell === cellId) {
        closeMobilePopup();
        return;
      }
      setRenderedCell(cellId);
      setSelectedCell(cellId);
      return;
    }

    setSelectedCell((prev) => {
      const next = prev === cellId ? null : cellId;
      if (next) setRenderedCell(next);
      return next;
    });
  };

  // Desktop drawer entrance transition
  useEffect(() => {
    if (!isDesktopLg || !selectedCell || !drawerContentRef.current) return;
    gsap.fromTo(
      drawerContentRef.current,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out', overwrite: 'auto' }
    );
  }, [selectedCell, isDesktopLg]);

  // Mobile pop-up Bento-to-front morph animation
  useLayoutEffect(() => {
    if (isDesktopLg || !selectedCell) return;
    animateBentoModalOpen(
      mobileBackdropRef.current,
      mobilePopupCardRef.current,
      mobileOriginRectRef.current
    );
  }, [selectedCell, isDesktopLg]);

  // Mobile pop-up background scroll lock & Escape handler
  useEffect(() => {
    if (isDesktopLg || !selectedCell) return;
    const unlockScroll = lockPageScroll(lenis);

    const onKeyDown = (e) => {
      if (e.key !== 'Escape' || previewPdf || isClosingMobileRef.current) return;
      isClosingMobileRef.current = true;
      animateBentoModalClose(
        mobileBackdropRef.current,
        mobilePopupCardRef.current,
        mobileOriginRectRef.current,
        () => {
          isClosingMobileRef.current = false;
          setSelectedCell(null);
        }
      );
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      unlockScroll();
    };
  }, [selectedCell, isDesktopLg, previewPdf, lenis]);

  const handleProjectHover = (project) => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => {
      setHoveredProject(project);
      setActiveProject(project);
    }, 120);
  };

  const handleProjectLeave = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setHoveredProject(null);
  };

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    };
  }, []);

  const getPreviewCoords = (clientX, clientY) => {
    const winW = window.innerWidth;
    const winH = window.innerHeight;
    const previewW = floatingRef.current?.offsetWidth || (winW >= 1280 ? 490 : 460);
    const previewH = floatingRef.current?.offsetHeight || 620;
    const offset = 24;

    let targetX = clientX - previewW - offset;
    if (targetX < 20) {
      targetX = clientX + offset;
    }
    if (targetX + previewW > winW - 20) {
      targetX = winW - previewW - 20;
    }

    let targetY = clientY - previewH / 2;
    if (targetY < 20) targetY = 20;
    if (targetY + previewH > winH - 20) {
      targetY = Math.max(20, winH - previewH - 20);
    }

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
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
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
      ease: 'power2.in',
      overwrite: 'auto',
      onComplete: () => {
        if (!isPreviewOpenRef.current) {
          setDisplayProject(null);
        }
      },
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
      { opacity: 1, x: 0, duration: 0.3, stagger: 0.05, ease: 'power2.out' }
    );
  }, [selectedCategory, renderedCell]);

  /* ================= GSAP ANIMATIONS ================= */
  useGSAP(
    () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#works',
          start: 'top 90%',
        },
      });

      if (headingRef.current) {
        const headerBlock = headingRef.current.querySelector('.header-block');
        const headerChars = headingRef.current.querySelectorAll('.header-char');

        if (headerBlock) {
          tl.from(headerBlock, {
            duration: 0.5,
            scaleX: 0,
            opacity: 0,
            transformOrigin: 'right center',
            ease: 'power2.out',
          });
        }
        if (headerChars.length) {
          tl.from(
            headerChars,
            {
              duration: 0.6,
              opacity: 0,
              y: 30,
              rotateX: -90,
              stagger: 0.03,
              ease: 'back.out(1.7)',
            },
            '-=0.2'
          );
        }
        if (lineRef.current) {
          tl.from(
            lineRef.current,
            {
              duration: 0.8,
              scaleX: 0,
              transformOrigin: 'right center',
              ease: 'power3.out',
            },
            '-=0.4'
          );
        }
      }

      const isMobile = window.innerWidth < 768;
      const subToAnimate = isMobile ? subRef2.current : subRef.current;
      if (subToAnimate?.children?.length) {
        tl.from(
          subToAnimate.children,
          {
            duration: 0.6,
            opacity: 0,
            y: 30,
            ease: 'circ.out',
          },
          '-=0.3'
        );
      }

      if (dashboardRef.current) {
        tl.from(
          dashboardRef.current,
          {
            y: 50,
            opacity: 0,
            duration: 0.8,
            ease: 'power2.out',
          },
          '-=0.4'
        );

        const bentoTiles = dashboardRef.current.querySelectorAll('.gsap-works-bento-tile');
        if (bentoTiles.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          gsap.fromTo(
            bentoTiles,
            { opacity: 0, y: 18, scale: 0.96 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.5,
              stagger: 0.07,
              ease: 'power3.out',
              clearProps: 'opacity,transform',
              scrollTrigger: {
                trigger: dashboardRef.current,
                start: 'top 84%',
                toggleActions: 'play none none none',
              },
            }
          );
        }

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

      const watermarks = gsap.utils.toArray('.works-watermark');
      if (watermarks.length) {
        gsap.fromTo(
          watermarks,
          { xPercent: -8 },
          {
            xPercent: 8,
            scrollTrigger: {
              trigger: '#works',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.5,
            },
          }
        );
      }
    },
    { scope: sectionRef }
  );

  const archiveNodes = useMemo(
    () => [
      {
        id: 'all',
        title: 'ALL WORKS',
        archiveTitle: 'ALL_ARCHIVES_DB',
        sublabel: 'FULL INDEX',
        description:
          'Complete catalog spanning 3D modeling, Unreal Engine gameplay, software tools, and VLSI circuit design.',
        count: animatedCounts.total,
        actualCount: total,
        icon: 'mdi:database-outline',
        iconClass: 'text-[#111111]',
      },
      {
        id: 'unreal',
        title: 'UNREAL',
        archiveTitle: 'UNREAL ARCHIVE',
        sublabel: 'DEMO VIDEOS',
        description:
          'Modular gameplay mechanics, AI behavior trees, combat systems, and level optimizations in UE5.',
        count: animatedCounts.unreal,
        actualCount: UnrealProjects.length,
        icon: 'simple-icons:unrealengine',
        iconClass: 'text-[#111111]',
      },
      {
        id: 'blender',
        title: 'BLENDER',
        archiveTitle: 'BLENDER ARCHIVE',
        sublabel: '3D ASSETS',
        description:
          'Hard-surface models, stylized scenes, and realistic product renders crafted in Blender.',
        count: animatedCounts.blender,
        actualCount: BlenderProjects.length,
        icon: 'logos:blender',
      },
      {
        id: 'coding',
        title: 'CODING',
        archiveTitle: 'CODING ARCHIVE',
        sublabel: 'SOFT INDEX',
        description:
          'Python visualization tools, C++ terminal applications, and custom engineering software.',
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
        description:
          '90nm CMOS circuit designs, schematic verification, and microelectronic layout studies.',
        count: animatedCounts.vlsi,
        actualCount: VLSIProjects.length,
        icon: 'mdi:chip',
        iconClass: 'text-[#111111]',
      },
    ],
    [animatedCounts, total]
  );

  const { rows: bentoRows, cells: bentoCells } = useMemo(
    () => computeBentoLayout(archiveNodes, 'wide'),
    [archiveNodes]
  );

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
      return filteredCodingProjects
        .map((p, idx) => ({
          ...p,
          type: 'coding',
          tag: `DEV_${String(idx + 1).padStart(2, '0')}`,
          url: p.Link,
        }))
        .reverse();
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
    <section
      id="works"
      ref={sectionRef}
      className="relative z-10 min-h-screen flex flex-col py-20 overflow-hidden bg-[#eae8e4] text-[#111111]"
    >
      {/* Background Light Text Watermark */}
      <div className="works-watermark absolute left-0 top-10 select-none pointer-events-none text-[16vw] font-black uppercase leading-none text-[#111111]/[0.02] z-0 tracking-tighter">
        WORKS
      </div>

      {/* Header */}
      <div
        className="flex items-center gap-2 sm:gap-4 mb-10 px-4 sm:px-6 md:px-10 select-none w-full max-w-full overflow-hidden"
        ref={headingRef}
        style={{ perspective: '1000px' }}
      >
        <div ref={lineRef} className="flex-1 min-w-[12px] h-[1px] bg-[#cfccb8]" />
        <h1 className="text-xs xs:text-base sm:text-2xl md:text-4xl lg:text-5xl font-bold uppercase tracking-wider sm:tracking-widest overflow-hidden flex flex-nowrap whitespace-nowrap py-1 shrink-0">
          {'[ SYS.WORKS_DB ]'.split('').map((char, index) => (
            <span key={index} className="header-char inline-block origin-bottom text-[#111111]">
              {char === ' ' ? '\u00A0' : char}
            </span>
          ))}
        </h1>
        <div className="header-block w-8 sm:w-12 h-1.5 sm:h-2 bg-orange-600/60 shrink-0" />
      </div>

      <div
        ref={subRef}
        className="hidden lg:flex flex-col text-end mt-5 md:mt-0 px-5 md:px-10 text-xl font-light tracking-widest uppercase text-neutral-500"
      >
        <p>// A curated collection of my creative projects.</p>
        <p>// Blending 3D design and immersive interactive systems.</p>
        <p>// Currently focusing on Unreal Engine and VLSI circuit design.</p>
      </div>

      <div
        ref={subRef2}
        className="text-end m-5 text-[0.7rem] md:text-sm text-neutral-500 md:hidden flex flex-col tracking-widest uppercase"
      >
        <p>// Creative projects.</p>
        <p>// 3D and Unreal Engine.</p>
        <p>// VLSI design.</p>
      </div>

      {/* ══════════ BENTO BOX CATEGORY SELECTOR + RIGHT SCROLL WINDOW ══════════ */}
      <div className="px-4 sm:px-6 md:px-10 mt-10 relative z-10">
        <div
          ref={dashboardRef}
          className={`rounded-2xl border border-[#cfccb8]/80 bg-[#111111]/[0.02] p-3 sm:p-5 md:p-6 flex flex-col lg:flex-row items-stretch justify-center transition-[gap] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isDrawerOpen ? 'lg:gap-6' : 'lg:gap-0'
          } relative overflow-hidden`}
        >
          {/* Subtle 16px architectural grid watermark */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(17,17,17,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(17,17,17,0.025)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />

          {/* Left: 5-Box Liquid Glass Bento Category Grid (auto-sizes as scroll box opens/closes) */}
          <div className="relative z-10 flex-1 min-w-0 flex flex-col justify-between gap-4 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]">
            <div className="flex flex-wrap items-center justify-between gap-2 select-none">
              <span className="font-mono text-[10px] sm:text-xs tracking-[0.2em] uppercase text-neutral-500 font-semibold">
                // SELECT A DOMAIN BOX TO OPEN ARCHIVE
              </span>
              <span
                className={`px-3 py-1 rounded-full font-mono text-[10px] tracking-[0.16em] uppercase font-bold border ${
                  activeMeta
                    ? 'border-orange-500/40 bg-orange-500/12 text-orange-600'
                    : 'border-[#cfccb8] bg-white/60 text-neutral-600'
                }`}
              >
                {activeMeta ? `ACTIVE // ${activeMeta.title}` : '05 MODULES READY'}
              </span>
            </div>

            <div
              className="w-full flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 lg:grid-flow-dense lg:[grid-template-rows:repeat(var(--bento-rows),minmax(0,1fr))] gap-2.5 sm:gap-3 min-h-[440px] lg:min-h-[560px] xl:min-h-[600px]"
              style={{ '--bento-rows': bentoRows }}
            >
              {bentoCells.map(({ item: node, colSpan, rowSpan }, idx) => {
                const isActive = selectedCell === node.id;
                const isTallHero = rowSpan >= 2;
                const isWideTile = colSpan >= 4;
                const iconPx = isTallHero ? 84 : isWideTile ? 64 : 52;

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={(e) => handleSelectCell(node.id, e.currentTarget)}
                    className={`gsap-works-bento-tile group relative rounded-xl p-4 sm:p-5 flex flex-col justify-between text-left cursor-pointer active:scale-[0.985] overflow-hidden gap-3 ${
                      BENTO_COL_SPAN[colSpan] || 'lg:col-span-3'
                    } ${BENTO_ROW_SPAN[rowSpan] || 'lg:row-span-1'} ${
                      node.id === 'all' ? 'sm:col-span-2 lg:col-span-3' : ''
                    } ${isActive ? 'liquid-glass-btn-accent' : 'liquid-glass-btn'}`}
                    style={{ fontFamily: '"Michroma", sans-serif' }}
                  >
                    {/* Subtle Oversized Corner Icon Watermark */}
                    <Icon
                      icon={node.icon}
                      width={isTallHero ? '190' : '130'}
                      height={isTallHero ? '190' : '130'}
                      aria-hidden="true"
                      className={`pointer-events-none absolute -right-5 -bottom-5 transition-all duration-500 ${
                        isActive
                          ? 'opacity-[0.14] text-white scale-105'
                          : 'opacity-[0.06] group-hover:opacity-[0.12] group-hover:scale-105'
                      }`}
                    />

                    {/* Top Row: Index + Action Indicator */}
                    <div className="relative z-10 w-full flex items-center justify-between gap-2 shrink-0">
                      <span
                        className={`font-mono text-[9px] sm:text-[10px] tracking-[0.18em] font-bold uppercase ${
                          isActive ? 'text-white/85' : 'text-neutral-500 group-hover:text-orange-600'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')} // {node.sublabel}
                      </span>
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${
                          isActive
                            ? 'bg-white/20 text-white border border-white/30'
                            : 'bg-white/75 text-orange-600 border border-[#111111]/10 group-hover:translate-x-0.5'
                        }`}
                      >
                        <Icon icon="carbon:arrow-right" width="15" height="15" />
                      </span>
                    </div>

                    {/* Center Stage: Large Prominent Icon + Animated Counter */}
                    <div
                      className={`relative z-10 w-full my-auto flex items-center justify-between gap-3 py-1 ${
                        isTallHero ? 'flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center lg:items-start xl:items-center' : ''
                      }`}
                    >
                      <div
                        className={`rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${
                          isTallHero
                            ? 'w-28 h-28 sm:w-32 sm:h-32 xl:w-36 xl:h-36'
                            : isWideTile
                            ? 'w-20 h-20 sm:w-24 sm:h-24'
                            : 'w-16 h-16 sm:w-20 sm:h-20'
                        } ${
                          isActive
                            ? 'bg-white/20 text-white border border-white/35 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)]'
                            : 'bg-white/80 border border-[#111111]/10 shadow-[0_10px_24px_-8px_rgba(17,17,17,0.14),inset_0_1px_1px_rgba(255,255,255,0.95)]'
                        }`}
                      >
                        <Icon
                          icon={node.icon}
                          width={iconPx}
                          height={iconPx}
                          className={isActive ? 'text-white' : node.iconClass || ''}
                        />
                      </div>

                      <div className="flex flex-col items-end ml-auto">
                        <span
                          className={`font-mono text-[8.5px] tracking-[0.2em] uppercase font-bold mb-1 ${
                            isActive ? 'text-white/75' : 'text-neutral-400'
                          }`}
                        >
                          INDEXED
                        </span>
                        <ModularDigits
                          value={node.count}
                          digitColor={isActive ? '#ffffff' : '#1a1a1a'}
                          blendMode={isActive ? 'screen' : 'multiply'}
                          className={
                            isTallHero
                              ? 'w-[120px] h-[68px] sm:w-[144px] sm:h-[82px]'
                              : 'w-[86px] h-[48px] sm:w-[100px] sm:h-[56px]'
                          }
                        />
                      </div>
                    </div>

                    {/* Bottom Title + Description */}
                    <div className="relative z-10 flex flex-col gap-1 min-w-0">
                      <h3
                        className={`font-black uppercase tracking-wider leading-tight ${
                          isTallHero ? 'text-lg sm:text-2xl' : 'text-sm sm:text-base lg:text-lg'
                        } ${isActive ? 'text-white' : 'text-[#111111]'}`}
                      >
                        {node.title}
                      </h3>

                      <p
                        className={`font-sans text-xs leading-relaxed ${
                          isTallHero ? 'line-clamp-3' : 'line-clamp-2'
                        } ${isActive ? 'text-white/90' : 'text-neutral-600'}`}
                      >
                        {node.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right-Hand Smoothly Sliding Scroll Window (Desktop lg+) */}
          {isDesktopLg && (
            <div
              ref={drawerRef}
              aria-hidden={!isDrawerOpen}
              className={`relative z-10 shrink-0 overflow-hidden transition-[opacity,width,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isDrawerOpen
                  ? 'opacity-100 w-[400px] xl:w-[460px] translate-x-0 pointer-events-auto'
                  : 'opacity-0 w-0 translate-x-6 pointer-events-none'
              }`}
            >
              <div className="min-h-0 overflow-hidden">
                {activeMeta && (
                  <div
                    className="w-[400px] xl:w-[460px] h-[680px] xl:h-[720px] rounded-2xl border border-white/75 backdrop-blur-2xl backdrop-saturate-[1.85] flex flex-col overflow-hidden relative shadow-[0_18px_42px_-12px_rgba(17,17,17,0.18),inset_0_1px_1px_rgba(255,255,255,0.92)]"
                    style={{
                      background:
                        'linear-gradient(145deg, rgba(255, 255, 255, 0.72) 0%, rgba(244, 242, 238, 0.64) 100%)',
                    }}
                  >
                    {/* Top Orange Accent Bar */}
                    <div className="h-[3px] w-full bg-orange-600 shrink-0" />

                    <div ref={drawerContentRef} className="flex flex-col flex-1 min-h-0 overflow-hidden">
                      {/* Scroll Window Header */}
                      <div className="p-5 border-b border-[#111111]/10 flex flex-col gap-2 bg-white/45 shrink-0">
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
                                className={`rounded-full px-3.5 py-1 text-[10px] tracking-widest uppercase cursor-pointer active:scale-95 ${
                                  selectedCategory === category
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
                                setActiveProject(project);
                                if (project.type === 'vlsi' && project.url) {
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
          )}
        </div>
      </div>

      {/* Mobile / Tablet Scroll Box Pop-up Modal (< lg) */}
      {!isDesktopLg &&
        selectedCell &&
        activeMeta &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={mobileBackdropRef}
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label={activeMeta.archiveTitle}
            onClick={closeMobilePopup}
            className="fixed inset-0 z-[10050] bg-black/72 md:bg-black/62 md:backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          >
            <div
              ref={mobilePopupCardRef}
              data-lenis-prevent
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg h-[80vh] max-h-[660px] rounded-2xl border border-white/80 bg-[#f6f4f0] flex flex-col overflow-hidden relative shadow-2xl"
            >
              {/* Top Orange Accent Bar */}
              <div className="h-[3px] w-full bg-orange-600 shrink-0" />

              {/* Pop-up Scroll Window Header */}
              <div className="p-4 sm:p-5 border-b border-[#111111]/10 flex flex-col gap-2 bg-white/55 shrink-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm sm:text-base font-black tracking-[0.16em] text-[#111111] uppercase">
                      {activeMeta.archiveTitle}
                    </h3>
                    <span className="text-[10px] font-mono tracking-[0.2em] text-orange-600 font-bold uppercase mt-1 block">
                      // COUNT {String(activeMeta.actualCount).padStart(2, '0')} · {activeMeta.sublabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={closeMobilePopup}
                    className="liquid-glass-btn rounded-full px-3.5 py-1 text-[10px] font-mono font-bold tracking-widest uppercase cursor-pointer shrink-0 active:scale-95"
                  >
                    CLOSE [ × ]
                  </button>
                </div>

                <p className="text-[11px] text-neutral-600 leading-relaxed min-h-[2.2em]">
                  <TypewriterText
                    text={activeMeta.description}
                    restartKey={renderedCell}
                    msPerChar={20}
                    startDelayMs={300}
                    cursorClassName="bg-orange-600"
                  />
                </p>

                {/* Coding Category Filter Tabs */}
                {renderedCell === 'coding' && (
                  <div className="flex flex-wrap gap-2 pt-1.5 select-none">
                    {categories.map((category) => (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setSelectedCategory(category)}
                        className={`rounded-full px-3.5 py-1 text-[10px] tracking-widest uppercase cursor-pointer active:scale-95 ${
                          selectedCategory === category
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

              {/* Scrollable Project List (Isolated Scroll inside Pop-up) */}
              <SchematicScrollBox>
                {activeList.map((project, index) => {
                  const isActive =
                    activeProject &&
                    activeProject.type === project.type &&
                    activeProject.name === project.name;
                  return (
                    <SchematicItem
                      key={`mobile-${project.type}-${project.name}-${index}`}
                      index={index}
                      tag={project.tag}
                      title={project.name}
                      badge={project.badge}
                      isActive={Boolean(isActive)}
                      onClick={() => {
                        setActiveProject(project);
                        if (project.type === 'vlsi' && project.url) {
                          setPreviewPdf(project.url);
                        } else if (project.url) {
                          window.open(project.url, '_blank', 'noopener,noreferrer');
                        }
                      }}
                    />
                  );
                })}
              </SchematicScrollBox>

              {/* Bottom Prompt Bar */}
              <div className="px-4 sm:px-5 py-2.5 border-t border-[#111111]/10 bg-white/45 flex items-center justify-between text-[9px] font-mono tracking-[0.16em] text-neutral-500 uppercase shrink-0">
                <span>SCROLL LIST ABOVE</span>
                <span className="text-orange-600 font-bold">[ TAP TO LAUNCH ]</span>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Floating Preview Window */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={floatingRef}
            className="works-floating-preview fixed top-0 left-0 pointer-events-none z-[100000] w-[460px] xl:w-[490px] hidden lg:block"
            style={{ transform: 'translate3d(-1000px, -1000px, 0)' }}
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
                    <div className="preview-pop-item px-4 pt-3.5 pb-2.5 flex flex-col gap-0.5">
                      <span className="text-base font-black tracking-wider uppercase leading-tight text-[#0a0a0a]">
                        {displayProject.name}
                      </span>
                      <span className="text-[11px] font-bold tracking-[0.16em] uppercase text-neutral-500">
                        {typeStr}
                      </span>
                    </div>

                    <div className="preview-pop-bar bg-red-600 px-4 py-1 flex items-center justify-between">
                      <span className="bg-[#0a0a0a] text-white px-2 py-0.5 text-[9px] font-mono font-bold tracking-widest uppercase">
                        {indexTag}
                      </span>
                      <span className="text-white text-[9px] font-mono font-bold tracking-[0.18em] uppercase">
                        SUDIP_TECH // DB
                      </span>
                    </div>

                    <div className="w-full aspect-video overflow-hidden relative bg-[#0a0a0a] border-y border-[#0a0a0a]/15 shrink-0">
                      {displayProject.type === 'unreal' ? (
                        (() => {
                          const videoId = displayProject.Link
                            ? displayProject.Link.split('/').pop().split('?')[0]
                            : '';
                          return <PreviewIframe videoId={videoId} />;
                        })()
                      ) : (
                        <PreviewImage
                          src={displayProject.image}
                          images={displayProject.images}
                          alt={displayProject.name}
                        />
                      )}
                    </div>

                    <div className="preview-pop-item grid grid-cols-3 divide-x divide-[#0a0a0a]/15 border-t border-[#0a0a0a]/15 text-center bg-white">
                      <div className="py-2 px-1 flex flex-col items-center">
                        <span className="text-[9px] font-mono tracking-widest text-neutral-500 uppercase">IDX</span>
                        <span className="text-base font-black text-[#0a0a0a] leading-tight tabular-nums">
                          {numCode}
                        </span>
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
    </section>
  );
};

export default Works;
