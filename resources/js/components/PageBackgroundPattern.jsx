import React, { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useFinePointer, usePrefersReducedMotion } from '../hooks/useMotionPreferences';

function PolkaHalfCircle({ className = '', flip = false }) {
    const dots = [];
    const rows = [
        { radius: 96, count: 13, size: 3.3 },
        { radius: 76, count: 10, size: 3.0 },
        { radius: 56, count: 7, size: 2.8 },
        { radius: 36, count: 5, size: 2.5 },
        { radius: 18, count: 3, size: 2.2 },
    ];

    rows.forEach((row, rIdx) => {
        for (let i = 0; i < row.count; i++) {
            const angle = (i / Math.max(row.count - 1, 1)) * Math.PI;
            const cx = 110 + Math.cos(angle) * row.radius;
            const cy = 110 - Math.sin(angle) * row.radius;
            dots.push(
                <circle
                    key={`${rIdx}-${i}`}
                    cx={cx}
                    cy={cy}
                    r={row.size}
                    fill="currentColor"
                    opacity={0.52 - rIdx * 0.06}
                />
            );
        }
    });

    return (
        <svg
            viewBox="0 0 220 120"
            fill="none"
            aria-hidden="true"
            className={`${className} ${flip ? 'rotate-180' : ''}`}
        >
            {dots}
        </svg>
    );
}

export function RepeatingStorePattern({ svgRef, className = '', style }) {
    return (
        <svg
            ref={svgRef}
            aria-hidden="true"
            className={className}
            style={style}
        >
            <defs>
                <pattern
                    id="dsm-store-repeat-pattern"
                    width="280"
                    height="280"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(-18) scale(1.25)"
                >
                    <g transform="translate(20, 20)">
                        <g transform="translate(18, 18) rotate(-10)" stroke="currentColor" strokeWidth="1.35" fill="none" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M5 7h14l-1.6 12.5a1.8 1.8 0 0 1-1.8 1.5H8.4a1.8 1.8 0 0 1-1.8-1.5L5 7z" />
                            <path d="M3.5 7h17" />
                            <path d="M8.5 7A3.5 3.5 0 0 1 15.5 7" />
                            <path d="M12 3.5V1l3.2-.8" />
                        </g>
                        <g transform="translate(96, 22) rotate(8)" stroke="currentColor" strokeWidth="1.35" fill="none" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M5 8h14l1 12H4L5 8z" />
                            <path d="M8.5 8V6a3.5 3.5 0 0 1 7 0v2" />
                        </g>
                        <g transform="translate(178, 18) rotate(-6)" stroke="currentColor" strokeWidth="1.35" fill="none" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="12 3 21 7.5 12 12 3 7.5 12 3" />
                            <polyline points="3 12 12 16.5 21 12" />
                            <polyline points="3 16.5 12 21 21 16.5" />
                        </g>
                        <g transform="translate(46, 94) rotate(7)" stroke="currentColor" strokeWidth="1.35" fill="none" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 12a5.5 5.5 0 0 1 5.5-5.5h5A5.5 5.5 0 0 1 20 12v5.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5V12z" />
                            <path d="M8 9.5l1.8 2.4" />
                            <path d="M12 9.5l1.8 2.4" />
                            <path d="M16 9.5l1.4 2" />
                        </g>
                        <g transform="translate(132, 92) rotate(-12)" stroke="currentColor" strokeWidth="1.35" fill="none" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 2.5l8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3L12 2.5z" />
                            <path d="M12 21.5v-9.4" />
                            <path d="M20.5 7.3L12 12.1 3.5 7.3" />
                            <path d="M16.2 4.9L7.8 9.7" />
                        </g>
                        <g transform="translate(196, 102) rotate(12)" stroke="currentColor" strokeWidth="1.35" fill="none" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="6" width="18" height="3" rx="1" />
                            <path d="M4.5 9l1.2 8.5a1.5 1.5 0 0 0 1.5 1.3h9.6a1.5 1.5 0 0 0 1.5-1.3L19.5 9" />
                        </g>
                        <g transform="translate(18, 168) rotate(-8)" stroke="currentColor" strokeWidth="1.35" fill="none" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4.5 15.5c1.2-4.8 4.8-7.5 7.5-7.5s6.3 2.7 7.5 7.5c-2.2 1.2-5 1.7-7.5 1.7s-5.3-.5-7.5-1.7z" />
                            <path d="M9.5 8.5l-.8 8.3" />
                            <path d="M14.5 8.5l.8 8.3" />
                        </g>
                        <g transform="translate(96, 174) rotate(5)" stroke="currentColor" strokeWidth="1.35" fill="none" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M8.5 6.5L7 4h10l-1.5 2.5" />
                            <path d="M8.5 6.5h7c2 2.5 3 5.5 2.5 9.5a2.5 2.5 0 0 1-2.5 2.2H8.5A2.5 2.5 0 0 1 6 16c-.5-4 .5-7 2.5-9.5z" />
                            <path d="M9.5 12.5h5" />
                        </g>
                        <g transform="translate(174, 174) rotate(-6)" stroke="currentColor" strokeWidth="1.35" fill="none" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="2" y="6" width="12" height="9" rx="1.2" />
                            <path d="M14 9h4l3 3v3h-7V9z" />
                            <circle cx="6.5" cy="17.5" r="1.8" />
                            <circle cx="17.5" cy="17.5" r="1.8" />
                        </g>
                        <circle cx="70" cy="48" r="1.6" fill="currentColor" opacity="0.55" />
                        <circle cx="152" cy="56" r="1.6" fill="currentColor" opacity="0.55" />
                        <circle cx="222" cy="64" r="1.6" fill="currentColor" opacity="0.55" />
                        <circle cx="22" cy="134" r="1.6" fill="currentColor" opacity="0.55" />
                        <circle cx="156" cy="150" r="1.6" fill="currentColor" opacity="0.55" />
                        <circle cx="72" cy="218" r="1.6" fill="currentColor" opacity="0.55" />
                    </g>
                </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#dsm-store-repeat-pattern)" />
        </svg>
    );
}

export default function PageBackgroundPattern() {
    const patternRef = useRef(null);
    const isFinePointer = useFinePointer();
    const reducedMotion = usePrefersReducedMotion();
    const { scrollY } = useScroll();
    const orbSlowY = useTransform(scrollY, [0, 2400], [0, -70]);
    const orbMidY = useTransform(scrollY, [0, 2400], [0, -110]);

    // Pergeseran sangat tipis (maksimal 4px) mengikuti mouse di desktop
    useEffect(() => {
        if (!isFinePointer || reducedMotion || !patternRef.current) {
            return undefined;
        }

        const target = { x: 0, y: 0 };
        const current = { x: 0, y: 0 };
        let rafId = 0;

        const tick = () => {
            current.x += (target.x - current.x) * 0.06;
            current.y += (target.y - current.y) * 0.06;

            if (patternRef.current) {
                patternRef.current.style.transform = `translate3d(${current.x.toFixed(2)}px, ${current.y.toFixed(2)}px, 0)`;
            }

            if (Math.abs(target.x - current.x) > 0.02 || Math.abs(target.y - current.y) > 0.02) {
                rafId = requestAnimationFrame(tick);
            } else {
                rafId = 0;
            }
        };

        const handlePointerMove = (event) => {
            const nx = event.clientX / window.innerWidth - 0.5;
            const ny = event.clientY / window.innerHeight - 0.5;
            target.x = nx * 4;
            target.y = ny * 4;
            if (!rafId) {
                rafId = requestAnimationFrame(tick);
            }
        };

        const handlePointerLeave = () => {
            target.x = 0;
            target.y = 0;
            if (!rafId) {
                rafId = requestAnimationFrame(tick);
            }
        };

        window.addEventListener('pointermove', handlePointerMove, { passive: true });
        document.addEventListener('mouseleave', handlePointerLeave);

        return () => {
            window.removeEventListener('pointermove', handlePointerMove);
            document.removeEventListener('mouseleave', handlePointerLeave);
            if (rafId) {
                cancelAnimationFrame(rafId);
            }
        };
    }, [isFinePointer, reducedMotion]);

    return (
        <div
            aria-hidden="true"
            className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-gradient-to-b from-[#EFF6FF] via-[#F6FAFF] to-[#EBF3FF]"
        >
            {/* Ambient radial blue mesh glows */}
            <div
                className="absolute inset-0"
                style={{
                    backgroundImage:
                        'radial-gradient(circle at 12% 14%, rgba(37, 99, 235, 0.11) 0%, transparent 42%), radial-gradient(circle at 86% 24%, rgba(59, 130, 246, 0.10) 0%, transparent 45%), radial-gradient(circle at 22% 72%, rgba(96, 165, 250, 0.10) 0%, transparent 45%), radial-gradient(circle at 84% 85%, rgba(37, 99, 235, 0.09) 0%, transparent 45%)',
                }}
            />

            {/* 1. Seamless Repeating Store Icon Pattern di seluruh halaman */}
            <RepeatingStorePattern
                svgRef={patternRef}
                className="absolute -inset-2 h-[calc(100%+16px)] w-[calc(100%+16px)] text-[#1E40AF] opacity-[0.13] will-change-transform"
            />

            {/* 2. Pola Polkadot & Elemen Setengah Lingkaran dengan parallax scroll halus */}
            <motion.div
                style={{ y: reducedMotion ? 0 : orbSlowY }}
                className="absolute -top-6 left-[4%] w-48 sm:w-64 text-blue-300/70 will-change-transform"
            >
                <PolkaHalfCircle flip />
            </motion.div>

            <motion.div
                style={{ y: reducedMotion ? 0 : orbMidY }}
                className="absolute bottom-[-80px] -left-24 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-gradient-to-tr from-[#DBEAFE]/75 via-[#EFF6FF]/65 to-transparent will-change-transform"
            />
            <motion.div
                style={{ y: reducedMotion ? 0 : orbSlowY }}
                className="absolute bottom-[6%] left-[2%] w-44 sm:w-56 text-[#60A5FA]/50 will-change-transform"
            >
                <PolkaHalfCircle />
            </motion.div>

            <motion.div
                style={{ y: reducedMotion ? 0 : orbMidY }}
                className="absolute top-[48%] -right-12 w-52 sm:w-72 text-[#3B82F6]/35 -rotate-90 will-change-transform"
            >
                <PolkaHalfCircle />
            </motion.div>

            <motion.div
                style={{ y: reducedMotion ? 0 : orbSlowY }}
                className="hidden lg:block absolute top-[72%] -left-16 w-64 text-blue-300/50 rotate-90 will-change-transform"
            >
                <PolkaHalfCircle />
            </motion.div>
        </div>
    );
}
