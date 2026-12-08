import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useFinePointer, usePrefersReducedMotion } from '../hooks/useMotionPreferences';

const DSM_EASE = [0.22, 1, 0.36, 1];

export default function HeroMediaShowcase({
    imageSrc = '/images/hero-dsm-packing.png',
    videoSrc = null,
}) {
    const stageRef = useRef(null);
    const mediaParallaxRef = useRef(null);
    const scrollParallaxRef = useRef(null);

    const isFinePointer = useFinePointer();
    const reducedMotion = usePrefersReducedMotion();

    // Parallax scroll ringan pada foto hero (±40px total), hanya GPU translate3d
    useEffect(() => {
        if (reducedMotion || !scrollParallaxRef.current) {
            return undefined;
        }

        let rafId = 0;
        const updateScrollParallax = () => {
            const progress = Math.min(window.scrollY / 700, 1);
            const offsetY = progress * 36;
            if (scrollParallaxRef.current) {
                scrollParallaxRef.current.style.transform = `translate3d(0, ${offsetY.toFixed(2)}px, 0)`;
            }
            rafId = 0;
            rafId = requestAnimationFrame(updateScrollParallax);

        };

        const onScroll = () => {
            if (!rafId) {
               
            }
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', onScroll);
            if (rafId) {
                cancelAnimationFrame(rafId);
            }
        };
    }, [reducedMotion]);

    
    useEffect(() => {
        if (!isFinePointer || reducedMotion || !stageRef.current) {
            return undefined;
        }

        const stage = stageRef.current;
        const target = { x: 0, y: 0 };
        const current = { x: 0, y: 0 };
        let rafId = 0;

        const animateLerp = () => {
            current.x += (target.x - current.x) * 0.08;
            current.y += (target.y - current.y) * 0.08;

            const mediaX = current.x * 9;
            const mediaY = current.y * 8;

            if (mediaParallaxRef.current) {
                mediaParallaxRef.current.style.transform = `translate3d(${mediaX.toFixed(2)}px, ${mediaY.toFixed(2)}px, 0)`;
            }

            if (Math.abs(target.x - current.x) > 0.005 || Math.abs(target.y - current.y) > 0.005) {
                rafId = requestAnimationFrame(animateLerp);
            } else {
                rafId = 0;
            }
        };

        const handlePointerMove = (event) => {
            const rect = stage.getBoundingClientRect();
            if (!rect.width || !rect.height) {
                return;
            }
            target.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
            target.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
            if (!rafId) {
                rafId = requestAnimationFrame(animateLerp);
            }
        };

        const handlePointerLeave = () => {
            target.x = 0;
            target.y = 0;
            if (!rafId) {
                rafId = requestAnimationFrame(animateLerp);
            }
        };

        stage.addEventListener('pointermove', handlePointerMove, { passive: true });
        stage.addEventListener('pointerleave', handlePointerLeave);

        return () => {
            stage.removeEventListener('pointermove', handlePointerMove);
            stage.removeEventListener('pointerleave', handlePointerLeave);
            if (rafId) {
                cancelAnimationFrame(rafId);
            }
        };
    }, [isFinePointer, reducedMotion]);

    return (
        <div
            ref={stageRef}
            className="relative w-full max-w-[640px] lg:max-w-[660px] lg:ml-auto py-4 sm:py-6"
        >
            {/* Lingkaran biru lembut di belakang foto: membesar halus (scale 0.9 -> 1) */}
            <motion.div
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.72, delay: 0.28, ease: DSM_EASE }}
                className="pointer-events-none absolute -top-6 right-4 sm:right-6 w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-[#E6F0FE]/75"
            />

            <svg
                aria-hidden="true"
                viewBox="0 0 180 100"
                className="pointer-events-none absolute -top-2 right-12 w-36 sm:w-44 text-[#60A5FA]/45"
            >
                {[0, 1, 2, 3].map((row) =>
                    Array.from({ length: 8 - row * 2 }).map((_, idx) => {
                        const total = 8 - row * 2;
                        const angle = (idx / Math.max(total - 1, 1)) * Math.PI;
                        const r = 74 - row * 16;
                        return (
                            <circle
                                key={`${row}-${idx}`}
                                cx={90 + Math.cos(angle) * r}
                                cy={92 - Math.sin(angle) * r}
                                r={2.5}
                                fill="currentColor"
                            />
                        );
                    })
                )}
            </svg>

            {/* Foto Hero: masuk dari kanan (x 24 -> 0, scale 0.97 -> 1) + scroll & mouse parallax */}
            <div ref={scrollParallaxRef} className="relative z-10 will-change-transform">
                <div ref={mediaParallaxRef} className="will-change-transform">
                    {videoSrc ? (
                        <div className="rounded-[28px] overflow-hidden shadow-[0_24px_60px_-24px_rgba(8,22,51,0.16)]">
                            <video
                                src={videoSrc}
                                poster={imageSrc}
                                autoPlay
                                muted
                                loop
                                playsInline
                                className="w-full h-auto aspect-[4/3] object-cover block"
                            />
                        </div>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0, x: 14 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.55, delay: 0.68, ease: DSM_EASE }}
                            className="relative overflow-hidden rounded-b-[28px]"
                            style={{
                                WebkitMaskImage:
                                    'linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%), linear-gradient(to bottom, black 0%, black 90%, transparent 100%)',
                                WebkitMaskComposite: 'source-in',
                                maskImage:
                                    'linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%), linear-gradient(to bottom, black 0%, black 90%, transparent 100%)',
                                maskComposite: 'intersect',
                            }}
                        >
                            <img
                                src={imageSrc}
                                alt="Staf Distributor Sukses Makmur (DSM) sedang mengemas pesanan kemasan plastik, kemasan kertas, dan bahan roti"
                                className="w-full h-auto aspect-[4/3] object-cover block select-none contrast-[1.02]"
                                draggable={false}
                            />
                        </motion.div>
                    )}
                </div>
            </div>

            <div className="absolute top-8 right-1 z-20 sm:top-12 sm:right-2 lg:right-0">
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.82, ease: DSM_EASE }}
                    className="dsm-float-a inline-flex items-center gap-2.5 rounded-2xl border border-blue-100/90 bg-white/95 px-4 py-2.5 shadow-[0_16px_36px_-10px_rgba(8,22,51,0.16)] backdrop-blur-md"
                >
                    <span
                        aria-hidden="true"
                        className="dsm-live-dot inline-flex h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500"
                    />
                    <span className="whitespace-nowrap text-xs font-semibold text-[#081633] sm:text-sm">
                        Stok update harian
                    </span>
                </motion.div>
            </div>
        </div>
    );
}
