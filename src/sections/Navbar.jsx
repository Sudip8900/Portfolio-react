import { useEffect, useRef, useState } from 'react';
import { Link, scrollSpy } from 'react-scroll';
import Magnetic from '../componnts/Magnetic.jsx';
import NavNodeTreeModal from '../componnts/NavNodeTreeModal.jsx';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

const Navbar = ({ IsReady }) => {
    const [scrolled, setScrolled] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [isMenuMounted, setIsMenuMounted] = useState(false);
    const [visible, setVisible] = useState(true);
    const lastScrollYRef = useRef(0);
    const isOpenRef = useRef(isOpen);

    // Keep isOpenRef in sync with state to avoid re-registering scroll listener
    useEffect(() => {
        isOpenRef.current = isOpen;
    }, [isOpen]);

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            const lastScrollY = lastScrollYRef.current;

            const nextScrolled = currentScrollY > 50;

            // Determine scroll direction and visibility
            let nextVisible = true;
            if (currentScrollY <= 50) {
                nextVisible = true;
            } else if (currentScrollY > lastScrollY && currentScrollY > 120) {
                // Scrolling down - hide navbar if menu is closed
                if (!isOpenRef.current) {
                    nextVisible = false;
                }
            } else if (currentScrollY < lastScrollY) {
                // Scrolling up - show navbar
                nextVisible = true;
            }

            // Only update states if they actually changed to prevent redundant renders
            setScrolled((prev) => (prev !== nextScrolled ? nextScrolled : prev));
            setVisible((prev) => (prev !== nextVisible ? nextVisible : prev));

            lastScrollYRef.current = currentScrollY;
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        scrollSpy.update();

        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const toggleMenu = () => {
        if (isOpen) {
            setIsOpen(false);
        } else {
            setIsMenuMounted(true);
            setIsOpen(true);
        }
    };

    const closeMenu = () => {
        setIsOpen(false);
    };

    // FOUC prevention & initial setup
    useGSAP(() => {
        gsap.set(".nav-grid-cell", { y: -50, opacity: 0 });
    }, []);

    // Entrance Animation on Load Complete
    useGSAP(() => {
        if (!IsReady) return;

        gsap.to(".nav-grid-cell", {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.1,
            ease: "power3.out"
        });
    }, [IsReady]);

    return (
        <>
            {/* Desktop Navbar - Grid Layout aligned with Section Columns */}
            <nav 
                className={`hidden md:grid grid-cols-4 fixed top-0 left-0 w-full h-[64px] z-50 border-b transition-all duration-500 ${
                    scrolled 
                        ? 'bg-[#f4f2ee]/95 backdrop-blur-md border-[#111111]/80 shadow-sm' 
                        : 'bg-[#eae8e4]/90 backdrop-blur-md border-[#cfccb8] shadow-none'
                }`}
                style={{
                    transform: (visible || isOpen) ? 'translateY(0)' : 'translateY(-100%)',
                    transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.5s, border-color 0.5s, shadow 0.5s'
                }}
            >
                
                {/* Column 1: Menu Button */}
                <div className="nav-grid-cell col-span-1 h-full border-r border-[#cfccb8] transition-colors duration-500 relative">
                    <button
                        onClick={toggleMenu}
                        className="h-full w-full bg-[#111111] hover:bg-orange-600 text-[#eae8e4] hover:text-[#111111] transition-all duration-300 flex items-center justify-between px-8 cursor-pointer group"
                    >
                        <span className="text-sm lg:text-base font-black tracking-[0.35em]" style={{ fontFamily: '"Michroma", sans-serif' }}>
                            MENU
                        </span>
                        <div className="flex flex-col gap-1 w-5">
                            <span className={`h-[1.5px] w-full bg-current transition-all duration-300 ${isOpen ? 'rotate-45 translate-y-[5.5px]' : ''}`} />
                            <span className={`h-[1.5px] w-full bg-current transition-all duration-300 ${isOpen ? 'opacity-0' : ''}`} />
                            <span className={`h-[1.5px] w-full bg-current transition-all duration-300 ${isOpen ? '-rotate-45 -translate-y-[5.5px]' : ''}`} />
                        </div>
                    </button>
                </div>

                {/* Column 2: Centered branding logo */}
                <div className="nav-grid-cell col-span-2 border-r border-[#cfccb8] h-full flex items-center justify-center select-none">
                    <Link to="home" smooth={true} duration={400} className="flex items-center gap-2.5 cursor-pointer group">
                        <span className="w-2 h-2 rounded-full bg-orange-600 animate-pulse shadow-[0_0_8px_rgba(255,105,0,0.8)]" />
                        <span className="text-sm md:text-lg font-black tracking-[0.45em] uppercase font-sans group-hover:text-orange-600 transition-colors duration-300" style={{ fontFamily: '"Michroma", sans-serif' }}>
                            SUDIP.DEV
                        </span>
                    </Link>
                </div>

                {/* Column 3: Horizontal quick navigation links */}
                <div className="nav-grid-cell col-span-1 h-full flex items-center justify-around px-6">
                    {['about', 'works', 'contact'].map((section) => (
                        <Magnetic key={section}>
                            <div className="h-full flex items-center justify-center">
                                <Link
                                    spy={true}
                                    to={section}
                                    smooth={true}
                                    duration={400}
                                    offset={-50}
                                    activeClass="!text-orange-600 font-extrabold"
                                    className="relative tracking-widest text-xs md:text-sm font-black uppercase cursor-pointer py-2 text-[#111111]/70 hover:text-[#111111] transition-all duration-300 flex items-center gap-1.5 group"
                                    style={{ fontFamily: '"Michroma", sans-serif' }}
                                >
                                    {section}
                                    <span className="absolute bottom-1 w-full h-[1.5px] bg-orange-600 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
                                </Link>
                            </div>
                        </Magnetic>
                    ))}
                </div>

            </nav>

            {/* Mobile Header Bar - Grid Layout */}
            <div 
                className={`md:hidden grid grid-cols-12 fixed top-0 left-0 w-full h-[56px] z-50 border-b transition-all duration-500 ${
                    scrolled 
                        ? 'bg-[#f4f2ee]/95 backdrop-blur-md border-[#111111] shadow-sm' 
                        : 'bg-[#eae8e4]/90 backdrop-blur-md border-[#cfccb8]'
                }`}
                style={{
                    transform: (visible || isOpen) ? 'translateY(0)' : 'translateY(-100%)',
                    transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.5s, border-color 0.5s'
                }}
            >
                {/* Left side: Menu Trigger & Mobile Dropdown */}
                <div className="nav-grid-cell col-span-5 h-full border-r border-[#cfccb8] transition-colors duration-500 relative">
                    <button 
                        onClick={toggleMenu}
                        className="h-full w-full bg-[#111111] hover:bg-orange-600 text-[#eae8e4] hover:text-[#111111] transition-all duration-300 flex items-center justify-between px-5 cursor-pointer"
                    >
                        <span className="text-xs sm:text-[13px] font-black tracking-[0.25em]" style={{ fontFamily: '"Michroma", sans-serif' }}>
                            MENU
                        </span>
                        <div className="flex flex-col gap-1 w-4">
                            <span className={`h-[1.2px] w-full bg-current transition-all duration-300 ${isOpen ? 'rotate-45 translate-y-[4.5px]' : ''}`} />
                            <span className={`h-[1.2px] w-full bg-current transition-all duration-300 ${isOpen ? 'opacity-0' : ''}`} />
                            <span className={`h-[1.2px] w-full bg-current transition-all duration-300 ${isOpen ? '-rotate-45 -translate-y-[4.5px]' : ''}`} />
                        </div>
                    </button>
                </div>

                {/* Right side: Branding logo */}
                <div className="nav-grid-cell col-span-7 h-full flex items-center justify-center select-none">
                    <Link to="home" smooth={true} duration={400} className="flex items-center gap-2 cursor-pointer">
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-600 animate-pulse shadow-[0_0_8px_rgba(255,105,0,0.8)]" />
                        <span className="text-xs sm:text-[13px] font-black tracking-[0.35em] uppercase" style={{ fontFamily: '"Michroma", sans-serif' }}>
                            SUDIP.DEV
                        </span>
                    </Link>
                </div>
            </div>

            {/* Work-Tree Style Radial Navigation Menu */}
            {isMenuMounted && (
                <NavNodeTreeModal
                    isOpen={isOpen}
                    onClose={closeMenu}
                    onExitComplete={() => setIsMenuMounted(false)}
                />
            )}

            {/* Floating Burger Button when Navbar is Hidden */}
            <button
                onClick={toggleMenu}
                className="fixed top-2.5 left-4 md:left-6 z-[100] w-11 h-11 bg-[#111111] hover:bg-orange-600 text-[#eae8e4] hover:text-[#111111] transition-all duration-300 flex items-center justify-center cursor-pointer border border-[#cfccb8]/20 group shadow-md"
                style={{
                    opacity: !visible && !isOpen ? 1 : 0,
                    pointerEvents: !visible && !isOpen ? 'auto' : 'none',
                    transform: !visible && !isOpen ? 'scale(1)' : 'scale(0.8)',
                    transition: 'opacity 0.3s ease, transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.3s'
                }}
            >
                <div className="flex flex-col gap-1 w-5">
                    <span className="h-[1.5px] w-full bg-current transition-all" />
                    <span className="h-[1.5px] w-full bg-current transition-all" />
                    <span className="h-[1.5px] w-full bg-current transition-all" />
                </div>
            </button>

        </>
    );
};

export default Navbar;