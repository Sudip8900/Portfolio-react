import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import AutoType from '../componnts/autotype.jsx';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import DrawText from '../componnts/DrawText';
import { Canvas } from '@react-three/fiber';
import { Helmet } from '../componnts/helmet';
import { SciFiGrid } from '../componnts/SciFiGrid.jsx';
import { Environment, Lightformer } from '@react-three/drei';
import { useMediaQuery } from 'react-responsive';
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link } from 'react-scroll';
import { ModularDigits } from '../componnts/ModularCounter.jsx';
import SegmentedSP from '../componnts/SegmentedSP.jsx';
import { Icon } from '@iconify/react';
import { BlenderProjects, UnrealProjects, CodingProjects, VLSIProjects, heroCarouselItems } from '../constants';

gsap.registerPlugin(ScrollTrigger);

const HERO_SOCIAL_LINKS = [
    { href: "https://github.com/Sudip8900", icon: "mdi:github", label: "GitHub" },
    { href: "https://www.linkedin.com/in/sudip-pan-7a3946253", icon: "mdi:linkedin", label: "LinkedIn" },
    { href: "https://www.instagram.com/sudip_pan00/", icon: "mdi:instagram", label: "Instagram" },
    { href: "https://www.facebook.com/sudip.pan.792/", icon: "mdi:facebook", label: "Facebook" },
];

const Hero = ({ IsReady }) => {
    const isMobile = useMediaQuery({ maxWidth: 767 });
    const isDesktopLg = useMediaQuery({ minWidth: 1024 });
    const [activeCarousel, setActiveCarousel] = useState(0);
    const [isBtnHovered, setIsBtnHovered] = useState(false);
    const [isHelmetExploded, setIsHelmetExploded] = useState(false);
    const [isHeroVisible, setIsHeroVisible] = useState(true);
    const [animatedTotal, setAnimatedTotal] = useState(0);
    const [isSocialPillHidden, setIsSocialPillHidden] = useState(false);
    const heroRef = useRef(null);
    const lastScrollYRef = useRef(0);

    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                setIsHeroVisible(entry.isIntersecting);
            });
        }, { threshold: 0.05 });
        const currentHero = heroRef.current;
        if (currentHero) {
            observer.observe(currentHero);
        }
        return () => {
            if (currentHero) observer.unobserve(currentHero);
        };
    }, []);

    // Hide the mobile floating social pill when scrolling down, reveal on scroll up or near top
    useEffect(() => {
        let rafId = null;

        const evaluateScroll = () => {
            rafId = null;
            if (!isMobile) {
                setIsSocialPillHidden(false);
                return;
            }

            const currentY = window.scrollY;
            const lastY = lastScrollYRef.current;

            if (currentY <= 50) {
                setIsSocialPillHidden(false);
                lastScrollYRef.current = currentY;
            } else if (currentY - lastY > 12 && currentY > 100) {
                setIsSocialPillHidden(true);
                lastScrollYRef.current = currentY;
            } else if (lastY - currentY > 12) {
                setIsSocialPillHidden(false);
                lastScrollYRef.current = currentY;
            }
        };

        const scheduleEvaluate = () => {
            if (rafId !== null) return;
            rafId = requestAnimationFrame(evaluateScroll);
        };

        scheduleEvaluate();
        window.addEventListener('scroll', scheduleEvaluate, { passive: true });
        return () => {
            if (rafId !== null) cancelAnimationFrame(rafId);
            window.removeEventListener('scroll', scheduleEvaluate);
        };
    }, [isMobile]);

    const totalProjectsCount = BlenderProjects.length + UnrealProjects.length + CodingProjects.length + VLSIProjects.length;

    // Carousel items for the right column
    const carouselItems = heroCarouselItems;

    // GSAP Entrance Animations
    useGSAP(() => {
        const gridCells = gsap.utils.toArray(".grid-cell");
        const bgLogos = gsap.utils.toArray(".bg-logo-text");
        const scrollBtns = gsap.utils.toArray(".scroll-circle-btn");
        const watermarks = gsap.utils.toArray(".hero-watermark");

        if (gridCells.length) gsap.set(gridCells, { opacity: 0, y: 30 });
        if (bgLogos.length) gsap.set(bgLogos, { opacity: 0 });
        if (scrollBtns.length) gsap.set(scrollBtns, { scale: 0, opacity: 0 });

        // Parallax scroll animation for background watermark
        if (watermarks.length) {
            gsap.fromTo(watermarks,
                { xPercent: 8 },
                {
                    xPercent: -8,
                    scrollTrigger: {
                        trigger: "#home",
                        start: "top bottom",
                        end: "bottom top",
                        scrub: 0.5,
                    }
                }
            );
        }
    }, []);

    useGSAP(() => {
        if (!IsReady) return;

        const tl = gsap.timeline();
        const gridCells = gsap.utils.toArray(".grid-cell");
        const bgLogos = gsap.utils.toArray(".bg-logo-text");
        const scrollBtns = gsap.utils.toArray(".scroll-circle-btn");

        // Stagger grid cells in
        if (gridCells.length) {
            tl.to(gridCells, {
                opacity: 1,
                y: 0,
                duration: 1,
                stagger: 0.08,
                ease: "power3.out"
            });
        }

        // Background monogram container visibility (piece assembly runs inside SegmentedSP)
        if (bgLogos.length) {
            tl.to(bgLogos, {
                opacity: 1,
                duration: 0.25,
                ease: "power2.out"
            }, "<0.15");
        }

        // Floating scroll button scale up
        if (scrollBtns.length) {
            tl.to(scrollBtns, {
                scale: 1,
                opacity: 1,
                duration: 0.8,
                ease: "back.out(1.7)"
            }, "-=0.8");
        }

        // Count up home project metric
        const countObj = { val: 0 };
        tl.to(countObj, {
            val: totalProjectsCount,
            duration: 1.6,
            ease: "power2.out",
            onUpdate: () => {
                const rounded = Math.round(countObj.val);
                setAnimatedTotal(prev => (prev === rounded ? prev : rounded));
            }
        }, 0.2);

    }, [IsReady, totalProjectsCount]);

    const handleNextCarousel = () => {
        gsap.timeline()
            .to(".carousel-content", {
                opacity: 0, y: -10, duration: 0.2, onComplete: () => {
                    setActiveCarousel((prev) => (prev + 1) % carouselItems.length);
                }
            })
            .to(".carousel-content", { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" });
    };

    const handlePrevCarousel = () => {
        gsap.timeline()
            .to(".carousel-content", {
                opacity: 0, y: 10, duration: 0.2, onComplete: () => {
                    setActiveCarousel((prev) => (prev - 1 + carouselItems.length) % carouselItems.length);
                }
            })
            .to(".carousel-content", { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" });
    };

    return (
        <section id="home" ref={heroRef} className="relative w-full min-h-screen md:h-screen md:min-h-[650px] md:max-h-[1080px] bg-[#eae8e4] text-[#111111] font-sans overflow-hidden border-b border-[#cfccb8] noise-bg">

            {/* Background Light Text Watermark */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
                <div
                    className="hero-watermark absolute right-0 top-2 md:top-10 select-none text-[16vw] font-black uppercase leading-none text-[#111111]/[0.02] tracking-tighter"
                >
                    SUDIP
                </div>
            </div>

            {/* Grid Container */}
            <div className="w-full min-h-screen md:h-full md:min-h-0 grid grid-cols-1 md:grid-cols-4 select-none">

                {/* Column 1 (Left) */}
                <div className="flex flex-col border-b md:border-b-0 md:border-r border-[#cfccb8] justify-between h-full z-10 order-2 md:order-1">

                    {/* Box 1.1: Title Info */}
                    <div className="grid-cell border-b border-[#cfccb8] p-5 md:p-6 flex flex-col justify-center flex-grow min-h-[140px] md:min-h-[200px] lg:min-h-[230px] xl:min-h-[280px] lg:pt-16 md:pt-12 pt-6">
                        <div className="flex flex-row md:flex-col items-center md:items-start justify-between md:justify-center gap-4 md:gap-6 w-full">
                            <h1 className="text-[13px] sm:text-lg md:text-2xl lg:text-3xl xl:text-4xl font-extrabold tracking-tight text-[#111111] leading-tight shrink-0" style={{ fontFamily: '"Michroma", sans-serif' }}>
                                SUDIP PAN<br />PORTFOLIO
                            </h1>

                            {/* Divider line: vertical on mobile, horizontal on desktop */}
                            <div className="h-10 md:h-[1.5px] w-[1.5px] md:w-20 bg-orange-600/60 shrink-0" />

                            {/* AutoType Component integration */}
                            <div className="flex-grow md:flex-grow-0 min-h-[50px] md:min-h-[90px] md:w-full flex items-center md:items-start" style={{ fontFamily: '"Michroma", sans-serif' }}>
                                <AutoType
                                    subTitle="I am a passionate"
                                    text={["Game Developer", "Level Designer", "Unreal Engine Developer", "Electronics Engineer", "VLSI Designer"]}
                                    Ntextcolor="text-[#111111]/70 tracking-wider font-semibold"
                                    AnimTextcolor="text-orange-600 font-extrabold block mt-1 md:mt-2"
                                    NtextSize="text-[10px] sm:text-xs md:text-sm"
                                    AnimTextSize="text-[13px] sm:text-base md:text-lg lg:text-xl xl:text-2xl"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Box 1.2: Metrics */}
                    <div className="grid-cell group border-b border-[#cfccb8] p-5 md:p-6 flex items-center md:items-start lg:items-center justify-between md:flex-col lg:flex-row gap-4 min-h-[90px] md:min-h-[110px] lg:min-h-[120px] xl:min-h-[140px]">
                        <div className="flex flex-col shrink-0">
                            <ModularDigits
                                value={animatedTotal}
                                className="w-[104px] h-[60px] sm:w-[120px] sm:h-[68px] md:w-[110px] md:h-[64px] xl:w-[138px] xl:h-[80px]"
                            />
                        </div>
                        <span className="text-[10px] md:text-xs text-neutral-500 tracking-wider text-right md:text-left lg:text-right max-w-[160px] md:max-w-none lg:max-w-[200px] leading-relaxed font-semibold" style={{ fontFamily: '"Michroma", sans-serif' }}>
                            GAMEPLAY DEMOS, 3D MODELS, COADING & HARDWARE PROJECTS
                        </span>
                    </div>

                    {/* Box 1.3: Call to Action (Step into...) */}
                    <div className="grid-cell p-5 md:p-6 flex flex-col justify-end min-h-[120px] md:min-h-[140px] lg:min-h-[160px] xl:min-h-[200px] relative">
                        <span className="absolute top-6 right-6 text-neutral-400 font-light text-sm md:text-base">+</span>
                        <span className="absolute bottom-6 left-6 text-neutral-400 font-light text-sm md:text-base">+</span>
                        <h3 className="text-xs md:text-sm lg:text-base font-bold tracking-widest leading-relaxed text-[#111111] uppercase max-w-[220px] md:max-w-none lg:max-w-[300px]" style={{ fontFamily: '"Michroma", sans-serif' }}>
                            Step into the future of <DrawText text="interactive art" color="#ea580c" fontSize={16} />
                        </h3>
                    </div>

                </div>

                {/* Column 2 (Center) - Spans 2 cols on tablet/desktop */}
                <div className="col-span-1 md:col-span-2 border-b md:border-b-0 md:border-r border-[#cfccb8] flex flex-col justify-between h-[62vh] sm:h-[66vh] min-h-[430px] md:min-h-0 md:h-full relative z-20 order-1 md:order-2 pt-2 md:pt-0">

                    {/* 3D Helmet Viewport - spans the full height */}
                    <div className="grid-cell flex-grow relative flex items-center justify-center overflow-hidden h-full">

                        {/* Massive segmented background monogram (Cyberpunk sliced SP spanning full column width) */}
                        <div className="bg-logo-text absolute inset-0 select-none flex items-center justify-center pointer-events-none z-0 -translate-y-5 md:translate-y-0">
                            <SegmentedSP IsReady={IsReady} className="w-full" />
                        </div>

                        {/* Technological Reticle & Glow Background to make the Helmet stand out */}
                        <div className="absolute top-[45%] md:top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[260px] h-[260px] sm:w-[340px] sm:h-[340px] md:w-[450px] md:h-[450px] rounded-full border border-[#cfccb8]/20 flex items-center justify-center pointer-events-none z-0">
                            {/* Outer dashed rotating ring */}
                            <div className="absolute inset-0 rounded-full border border-dashed border-orange-600/20 animate-spin-slow" />
                            {/* Inner rotating ring */}
                            <div className="absolute w-[90%] h-[90%] rounded-full border border-double border-[#cfccb8]/15 animate-spin-slow-reverse" />
                            {/* Technical Grid Crosshairs */}
                            <div className="absolute w-full h-[1px] bg-gradient-to-r from-transparent via-[#cfccb8]/20 to-transparent" />
                            <div className="absolute h-full w-[1px] bg-gradient-to-b from-transparent via-[#cfccb8]/20 to-transparent" />
                            {/* Strong Ambient Glow */}
                            <div className="absolute w-[80%] h-[80%] rounded-full bg-[radial-gradient(circle,_rgba(255,106,0,0.18)_0%,_rgba(207,204,184,0.35)_45%,_transparent_75%)] blur-3xl animate-pulse-slow" />
                        </div>

                        {/* Interactive Canvas */}
                        <div
                            className="absolute inset-0 w-full h-full z-10 pointer-events-auto"
                            style={{ cursor: 'pointer' }}
                            onMouseEnter={() => !isMobile && setIsHelmetExploded(true)}
                            onMouseLeave={() => !isMobile && setIsHelmetExploded(false)}
                            onClick={() => isMobile && setIsHelmetExploded(!isHelmetExploded)}
                        >
                            <Canvas frameloop={isHeroVisible ? "always" : "never"} shadows={!isMobile} dpr={[1, 1.5]} gl={{ localClippingEnabled: true, powerPreference: "high-performance" }} camera={{ position: [0, 0, 10], fov: 17.5, near: 1, far: 20 }} className="w-full h-full">
                                <ambientLight intensity={1.5} />
                                <Environment resolution={256}>
                                    <group rotation={[-Math.PI / 3, 4, 1]}>
                                        <Lightformer form="circle" intensity={5} color="#ff6a00" position={[0, 5, -9]} scale={10} />
                                        <Lightformer form="circle" intensity={3} color="#ffffff" position={[0, 3, 1]} scale={10} />
                                        <Lightformer form="circle" intensity={4} color="#ff6a00" position={[-5, -1, -1]} scale={10} />
                                        <Lightformer form="circle" intensity={2} color="#ffffff" position={[10, 1, 0]} scale={16} />
                                    </group>
                                </Environment>
                                <SciFiGrid IsReady={IsReady} />
                                <Helmet IsReady={IsReady} isMobile={isMobile} isExploded={isHelmetExploded} position={isMobile ? [0, -2.55, 0] : [0, -2.9, 0.5]} shadows scale={isMobile ? 0.85 : 0.82} />
                            </Canvas>
                        </div>

                        {/* Circular View Button (overlapping the canvas bottom) */}
                        <div
                            className="absolute bottom-5 sm:bottom-8 md:bottom-12 left-1/2 -translate-x-1/2 z-20 pointer-events-auto flex items-center justify-center"
                            onMouseEnter={() => setIsBtnHovered(true)}
                            onMouseLeave={() => setIsBtnHovered(false)}
                        >
                            {/* Orbiting Icons Ring (Floating Category Bubbles) */}
                            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-0">
                                <div className="absolute left-1/2 top-1/2 w-0 h-0 animate-orbit-ring">
                                    {[
                                        { label: 'UE5', icon: 'simple-icons:unrealengine', targetId: 'works' },
                                        { label: '3D', icon: 'logos:blender', targetId: 'works' },
                                        { label: 'VLSI', icon: 'mdi:chip', targetId: 'works' },
                                        { label: 'CODE', icon: 'mdi:code-braces', targetId: 'works' }
                                    ].map((bubble, i, arr) => {
                                        const angle = i * (360 / arr.length) + 45; // Offset by 45deg for a clean diamond shape
                                        return (
                                            <Link
                                                key={i}
                                                to={bubble.targetId}
                                                smooth={true}
                                                duration={600}
                                                offset={-50}
                                                className="absolute left-1/2 top-1/2 pointer-events-auto cursor-pointer"
                                                style={{
                                                    transform: `translate(-50%, -50%) rotate(${angle}deg) translate(${isBtnHovered ? (isMobile ? '105px' : '135px') : '0px'}) rotate(-${angle}deg) scale(${isBtnHovered ? 1 : 0})`,
                                                    opacity: isBtnHovered ? 1 : 0,
                                                    transition: `transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) ${i * 0.08}s, opacity 0.5s ease ${i * 0.08}s`
                                                }}
                                            >
                                                {/* Counter-rotating wrapper to keep bubble content upright */}
                                                <div className="liquid-glass-btn w-12 h-12 md:w-16 md:h-16 rounded-full flex flex-col items-center justify-center hover:scale-110 group animate-counter-orbit">
                                                    <Icon
                                                        icon={bubble.icon}
                                                        width={isMobile ? "18" : "24"}
                                                        height={isMobile ? "18" : "24"}
                                                        className="text-[#111111] group-hover:text-orange-600 transition-colors duration-300"
                                                    />
                                                    <span
                                                        className="text-[7px] md:text-[9px] font-black tracking-widest text-neutral-500 group-hover:text-orange-600 transition-colors duration-300 uppercase mt-0.5 leading-none"
                                                        style={{ fontFamily: '"Michroma", sans-serif' }}
                                                    >
                                                        {bubble.label}
                                                    </span>
                                                </div>
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>

                            <Link to="works" smooth={true} duration={600} offset={-50}>
                                <button className="scroll-circle-btn liquid-glass-btn w-32 h-32 md:w-36 md:h-36 rounded-full font-extrabold text-xs md:text-sm tracking-[0.2em] uppercase flex items-center justify-center cursor-pointer transform hover:scale-105 active:scale-95 z-10 relative" style={{ fontFamily: '"Michroma", sans-serif' }}>
                                    View Works
                                </button>
                            </Link>
                        </div>
                    </div>

                </div>

                {/* Column 3 (Right) */}
                <div className="flex flex-col justify-between h-full z-10 order-3">

                    {/* Box 3.0: Wireframe rotating helmet (Large displays only) */}
                    <div className="hidden lg:flex grid-cell border-b border-[#cfccb8] p-5 justify-center items-center h-[20vh] lg:h-[22vh] xl:h-[300px] min-h-[160px] max-h-[340px] relative overflow-hidden pointer-events-auto bg-[#f4f2ee]/40">
                        {/* Subtle atmospheric gradient behind */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] rounded-full bg-[radial-gradient(circle,_rgba(255,106,0,0.06)_0%,_rgba(207,204,184,0.15)_45%,_transparent_75%)] blur-2xl pointer-events-none z-0" />

                        {isDesktopLg && (
                            <div className="absolute inset-0 w-full h-full z-10">
                                <Canvas frameloop={isHeroVisible ? "always" : "never"} dpr={[1, 1.5]} gl={{ localClippingEnabled: true, powerPreference: "high-performance" }} camera={{ position: [0, 0, 10], fov: 17.5, near: 1, far: 20 }} className="w-full h-full">
                                    <Helmet IsReady={IsReady} wireframeOnly={true} position={[0, -4.0, 0.5]} scale={1.05} />
                                </Canvas>
                            </div>
                        )}
                    </div>

                    {/* Box 3.1: Mini Carousel (Skill Showcase) */}
                    <div className="grid-cell border-b border-[#cfccb8] p-5 md:p-6 flex flex-col items-center justify-center gap-3 md:gap-4 flex-grow min-h-[220px] md:min-h-[260px] lg:min-h-[280px] xl:min-h-[320px] pointer-events-auto">
                        <div className="flex items-center justify-between w-full gap-4">
                            <button
                                onClick={handlePrevCarousel}
                                className="liquid-glass-btn w-9 h-9 md:w-10 md:h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center cursor-pointer active:scale-95"
                            >
                                <Icon icon="lucide:arrow-left" width="18" height="18" />
                            </button>

                            <div className="w-24 h-24 md:w-28 md:h-28 lg:w-32 lg:h-32 rounded-full border border-[#cfccb8] bg-white/50 flex items-center justify-center shadow-inner relative overflow-hidden transition-transform duration-300 hover:scale-105">
                                <div className="carousel-content flex items-center justify-center text-[#111111] text-3xl md:text-4xl">
                                    <Icon icon={carouselItems[activeCarousel].icon} />
                                </div>
                            </div>

                            <button
                                onClick={handleNextCarousel}
                                className="liquid-glass-btn w-9 h-9 md:w-10 md:h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center cursor-pointer active:scale-95"
                            >
                                <Icon icon="lucide:arrow-right" width="18" height="18" />
                            </button>
                        </div>

                        <div className="carousel-content text-center max-w-[220px] md:max-w-[260px]">
                            <h4 className="text-[10px] md:text-xs lg:text-base font-bold tracking-[0.25em] text-[#111111] uppercase" style={{ fontFamily: '"Michroma", sans-serif' }}>
                                {carouselItems[activeCarousel].title}
                            </h4>
                            <p className="text-[10px] md:text-xs text-neutral-500 leading-relaxed mt-2" style={{ fontFamily: '"Michroma", sans-serif' }}>
                                {carouselItems[activeCarousel].desc}
                            </p>
                        </div>
                    </div>

                    {/* Box 3.2: Social Links Row (Desktop & Tablet only; replaced by left-center floating vertical pill on mobile) */}
                    <div className="hidden md:flex grid-cell border-b border-orange-700/35 bg-gradient-to-r from-orange-500 to-orange-600 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)] py-3 md:py-4 px-4 md:px-5 justify-center gap-2.5 sm:gap-3 md:gap-4 items-center min-h-[50px] md:min-h-[60px] xl:min-h-[70px] pointer-events-auto">
                        {HERO_SOCIAL_LINKS.map((social) => (
                            <a
                                key={social.label}
                                href={social.href}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={social.label}
                                className="group h-8 md:h-9 lg:h-11 px-[7px] md:px-2 lg:px-[11px] hover:px-3 md:hover:px-3.5 lg:hover:px-4 rounded-full flex items-center justify-center bg-white/20 hover:bg-white text-white hover:text-orange-600 border border-white/45 backdrop-blur-md shadow-[0_6px_16px_-4px_rgba(124,45,18,0.35),inset_0_1px_1px_rgba(255,255,255,0.55)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 shrink-0"
                                style={{ fontFamily: '"Michroma", sans-serif' }}
                            >
                                <Icon
                                    icon={social.icon}
                                    className="shrink-0 w-[18px] h-[18px] md:w-5 md:h-5 lg:w-[22px] lg:h-[22px]"
                                />
                                <span className="grid grid-cols-[0fr] group-hover:grid-cols-[1fr] group-focus-visible:grid-cols-[1fr] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-[grid-template-columns,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
                                    <span className="min-w-0 overflow-hidden whitespace-nowrap text-[9px] md:text-[10px] lg:text-[11px] font-extrabold tracking-wider uppercase pl-0 group-hover:pl-1.5 md:group-hover:pl-2 group-focus-visible:pl-2 transition-[padding] duration-300">
                                        {social.label}
                                    </span>
                                </span>
                            </a>
                        ))}
                    </div>

                    {/* Box 3.3: Description Block */}
                    <div className="grid-cell p-5 md:p-6 xl:p-8 flex flex-col justify-center gap-3 md:gap-4 min-h-[120px] md:min-h-[140px] lg:min-h-[160px] xl:min-h-[200px]">
                        <h4 className="text-[10px] md:text-xs lg:text-sm font-bold tracking-wider text-[#111111] uppercase" style={{ fontFamily: '"Michroma", sans-serif' }}>
                            Immersive Virtual Worlds
                        </h4>
                        <p className="text-[10px] md:text-xs text-neutral-500 leading-relaxed font-sans" style={{ fontFamily: '"Michroma", sans-serif' }}>
                            Showcasing high-fidelity mechanics, systems architecture, and digital experiences crafted in Unreal Engine.
                        </p>
                    </div>

                </div>

            </div>

            {/* Mobile Left-Center Floating Vertical Social Media Pill Bar */}
            {IsReady &&
                typeof document !== 'undefined' &&
                createPortal(
                    <div className="md:hidden fixed left-2.5 top-1/2 -translate-y-1/2 z-40 pointer-events-none select-none">
                        <aside
                            aria-label="Social media links"
                            aria-hidden={isSocialPillHidden}
                            className={`relative flex flex-col items-center gap-1.5 p-1.5 rounded-full bg-gradient-to-b from-orange-500/90 to-orange-600/92 backdrop-blur-2xl backdrop-saturate-[1.85] border border-white/60 shadow-[0_14px_32px_-8px_rgba(234,88,12,0.5),0_4px_14px_rgba(17,17,17,0.16),inset_0_1px_1px_rgba(255,255,255,0.65)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isSocialPillHidden
                                ? '-translate-x-[calc(100%+1.5rem)] opacity-0 scale-90 pointer-events-none'
                                : 'translate-x-0 opacity-100 scale-100 pointer-events-auto'
                                }`}
                        >
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute top-2 bottom-2 left-[1px] w-[1px] rounded-full bg-gradient-to-b from-transparent via-white/75 to-transparent"
                            />
                            {HERO_SOCIAL_LINKS.map((social) => (
                                <a
                                    key={social.label}
                                    href={social.href}
                                    target="_blank"
                                    rel="noreferrer"
                                    tabIndex={isSocialPillHidden ? -1 : 0}
                                    aria-label={social.label}
                                    title={social.label}
                                    className="w-8 h-8 rounded-full flex items-center justify-center bg-white/20 hover:bg-white active:bg-white text-white hover:text-orange-600 active:text-orange-600 border border-white/45 backdrop-blur-md shadow-[0_4px_12px_-3px_rgba(124,45,18,0.35),inset_0_1px_1px_rgba(255,255,255,0.55)] transition-all duration-200 active:scale-90"
                                >
                                    <Icon icon={social.icon} width="17" height="17" />
                                </a>
                            ))}
                        </aside>
                    </div>,
                    document.body
                )}

        </section>
    );
};

export default Hero;