import React, { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLenis } from 'lenis/react';
import { Icon } from '@iconify/react';
import gsap from 'gsap';
import { lockPageScroll } from '../utils/scrollLock';

const PdfModal = ({ pdfUrl, onClose }) => {
    const backdropRef = useRef(null);
    const modalRef = useRef(null);
    const isClosingRef = useRef(false);
    const lenis = useLenis();

    const handleClose = useCallback(() => {
        if (isClosingRef.current) return;
        isClosingRef.current = true;

        if (!backdropRef.current || !modalRef.current) {
            onClose();
            return;
        }

        const tl = gsap.timeline({
            onComplete: () => {
                isClosingRef.current = false;
                onClose();
            },
        });
        gsap.set(modalRef.current, { willChange: 'transform, opacity', force3D: true });
        tl.to(modalRef.current, {
            opacity: 0,
            scale: 0.93,
            y: 16,
            duration: 0.18,
            ease: 'power2.in',
            force3D: true,
        }).to(
            backdropRef.current,
            {
                opacity: 0,
                duration: 0.16,
                ease: 'power2.out',
            },
            '-=0.1'
        );
    }, [onClose]);

    useEffect(() => {
        if (!pdfUrl) return;
        isClosingRef.current = false;

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                handleClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        const unlockScroll = lockPageScroll(lenis);

        if (backdropRef.current && modalRef.current) {
            gsap.set(backdropRef.current, { willChange: 'opacity' });
            gsap.fromTo(
                backdropRef.current,
                { opacity: 0 },
                { opacity: 1, duration: 0.2, ease: 'power2.out', clearProps: 'willChange' }
            );
            gsap.set(modalRef.current, { willChange: 'transform, opacity', force3D: true });
            gsap.fromTo(
                modalRef.current,
                { opacity: 0, scale: 0.92, y: 18, force3D: true },
                {
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    duration: 0.3,
                    ease: 'power3.out',
                    force3D: true,
                    clearProps: 'transform,willChange',
                }
            );
        }

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            unlockScroll();
        };
    }, [pdfUrl, handleClose, lenis]);

    if (!pdfUrl || typeof document === 'undefined') return null;

    // Remove forced toolbar params to prevent browser PDF viewers from displaying white/grey toolbar bars at the bottom
    const formattedUrl = pdfUrl.includes('#') ? pdfUrl : `${pdfUrl}#toolbar=0&navpanes=0`;

    return createPortal(
        <div
            ref={backdropRef}
            data-lenis-prevent
            className="fixed inset-0 z-[10100] flex items-center justify-center bg-black/84 md:bg-black/78 md:backdrop-blur-sm p-2 sm:p-4 md:p-8"
            onClick={handleClose}
        >
            <div
                ref={modalRef}
                data-lenis-prevent
                className="scroll-container overscroll-contain w-full max-w-6xl h-[94vh] sm:h-[90vh] border-2 border-orange-600/40 bg-[#111111] flex flex-col relative shadow-2xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header Control Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 sm:p-4 border-b border-white/10 bg-[#181818] text-[#eae8e4] shrink-0 select-none">
                    <div className="text-[#eae8e4] uppercase tracking-widest text-xs sm:text-sm font-bold flex items-center gap-2 sm:gap-3 truncate max-w-[45%] sm:max-w-none">
                        <span className="w-2.5 h-2.5 bg-orange-600 rounded-full animate-pulse shrink-0" />
                        <span className="truncate">[ DOCUMENT.PREVIEW ]</span>
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
                        {/* Open in New Tab Button (Best for Mobile Browsers) */}
                        <a
                            href={pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="liquid-glass-btn-dark rounded-full text-[10px] sm:text-xs px-3 sm:px-3.5 py-1.5 uppercase tracking-wider font-bold flex items-center gap-1 sm:gap-1.5 cursor-pointer active:scale-95"
                            title="Open full PDF in new tab"
                        >
                            <Icon icon="carbon:launch" width="14" height="14" className="shrink-0" />
                            <span className="hidden xs:inline">FULLSCREEN</span>
                        </a>

                        {/* Download Button */}
                        <a
                            href={pdfUrl}
                            download
                            className="liquid-glass-btn-accent rounded-full text-[10px] sm:text-xs px-3 sm:px-3.5 py-1.5 uppercase tracking-wider font-bold flex items-center gap-1 sm:gap-1.5 cursor-pointer active:scale-95"
                            title="Download PDF file"
                        >
                            <Icon icon="carbon:cloud-download" width="14" height="14" className="shrink-0" />
                            <span className="hidden xs:inline">DOWNLOAD</span>
                        </a>

                        {/* Close Button */}
                        <button
                            onClick={handleClose}
                            className="liquid-glass-btn-dark rounded-full text-[10px] sm:text-xs px-3 sm:px-3.5 py-1.5 uppercase tracking-wider font-bold cursor-pointer flex items-center gap-1 active:scale-95"
                            title="Close preview"
                        >
                            <Icon icon="carbon:close" width="16" height="16" className="shrink-0 sm:hidden" />
                            <span className="hidden sm:inline">CLOSE</span>
                        </button>
                    </div>
                </div>

                {/* PDF Viewer Container */}
                <div className="flex-1 w-full bg-[#141414] relative overflow-hidden flex flex-col">
                    <iframe
                        src={formattedUrl}
                        className="block w-full h-full border-none min-h-0 flex-1 bg-[#141414]"
                        title="Document Preview"
                        style={{ webkitOverflowScrolling: 'touch' }}
                    />
                </div>
            </div>
        </div>,
        document.body
    );
};

export default PdfModal;
