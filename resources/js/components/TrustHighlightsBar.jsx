import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Package, ShieldCheck, Tag, Truck } from 'lucide-react';
import { usePrefersReducedMotion } from '../hooks/useMotionPreferences';

const DSM_EASE = [0.22, 1, 0.36, 1];

const TRUST_ITEMS = [
    {
        id: 'shipping',
        title: 'Pengiriman Cepat',
        subtitle: 'Same-day Surabaya',
        Icon: Truck,
        hoverIconAnim: { x: [0, 3, 0], transition: { duration: 0.48, ease: DSM_EASE } },
    },
    {
        id: 'food-grade',
        title: 'Food Grade',
        subtitle: 'Aman untuk makanan',
        Icon: ShieldCheck,
        hoverIconAnim: { scale: [1, 1.12, 1.04], transition: { duration: 0.42, ease: DSM_EASE } },
    },
    {
        id: 'wholesale-price',
        title: 'Harga Distributor',
        subtitle: 'Diskon grosir bertingkat',
        Icon: Tag,
        hoverIconAnim: { rotate: [0, -11, 0], transition: { duration: 0.44, ease: DSM_EASE } },
    },
    {
        id: 'full-stock',
        title: 'Stok Lengkap',
        subtitle: 'SKU tersedia',
        countTarget: 1200,
        Icon: Package,
        hoverIconAnim: { y: [0, -2.5, 0], transition: { duration: 0.42, ease: DSM_EASE } },
    },
];

export default function TrustHighlightsBar() {
    const reducedMotion = usePrefersReducedMotion();
    const sectionRef = useRef(null);
    const isInView = useInView(sectionRef, { once: true, amount: 0.25 });
    const [skuCount, setSkuCount] = useState(reducedMotion ? 1200 : 0);
    const [hoveredId, setHoveredId] = useState(null);

    // Count-up halus untuk angka 1.200+ SKU saat strip mulai terlihat
    useEffect(() => {
        if (reducedMotion) {
            setSkuCount(1200);
            return undefined;
        }
        if (!isInView) {
            return undefined;
        }

        let rafId = 0;
        const duration = 850;
        const start = performance.now();

        const tick = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setSkuCount(Math.round(1200 * eased));
            if (progress < 1) {
                rafId = requestAnimationFrame(tick);
            }
        };

        const timer = setTimeout(() => {
            rafId = requestAnimationFrame(tick);
        }, 260);

        return () => {
            clearTimeout(timer);
            if (rafId) {
                cancelAnimationFrame(rafId);
            }
        };
    }, [isInView, reducedMotion]);

    const formattedSku = new Intl.NumberFormat('id-ID').format(skuCount);

    return (
        <section
            ref={sectionRef}
            aria-label="Keunggulan Layanan DSM"
            className="relative py-4 sm:py-7 px-3.5 sm:px-6 lg:px-10 xl:px-14 2xl:px-20"
        >
            <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                animate={
                    isInView || reducedMotion
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0, y: 16 }
                }

                tra
               transition={{ duration: 0.48, delay: reducedMotion ? 0 : 0.08, ease: DSM_EASE }}
                className="relative max-w-[1440px] mx-auto rounded-3xl bg-gradient-to-r from-white/95 via-[#F4F8FF]/95 to-white/95 backdrop-blur-md border border-blue-200/75 shadow-[0_22px_54px_-28px_rgba(37,99,235,0.22),inset_0_1px_0_rgba(255,255,255,0.95)] overflow-hidden"
            >
                {/* Kilau cahaya halus sekali sapu saat kartu muncul */}
                {!reducedMotion && (
                    <motion.div
                        aria-hidden="true"
                        initial={{ x: '-100%', opacity: 0 }}
                        animate={
                            isInView
                                ? { x: '220%', opacity: [0, 0.55, 0] }
                                : { x: '-100%', opacity: 0 }
                        }
                        transition={{ duration: 1.25, delay: 0.32, ease: DSM_EASE }}
                        className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-blue-100/80 to-transparent -skew-x-12"
                    />
                )}

                {/* Garis aksen atas sangat tipis sebagai sentuhan editorial */}
                <div
                    aria-hidden="true"
                    className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#2563EB]/45 to-transparent pointer-events-none"
                />

                <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-1.5 sm:gap-3 lg:gap-0 p-2 sm:p-4 lg:p-3">
                    {TRUST_ITEMS.map((item, index) => {
                        const { Icon } = item;
                        const isHovered = hoveredId === item.id;

                        return (
                            <motion.div
                                key={item.id}
                                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                                animate={
                                    isInView || reducedMotion
                                        ? { opacity: 1, y: 0 }
                                        : { opacity: 0, y: 12 }
                                }
                                transition={{
                                    duration: 0.48,
                                    delay: reducedMotion ? 0 : 0.08 + index * 0.08,
                                    ease: DSM_EASE,
                                }}
                                onMouseEnter={() => setHoveredId(item.id)}
                                onMouseLeave={() => setHoveredId(null)}
                                className="group relative flex items-center gap-2.5 sm:gap-4 px-2.5 py-2.5 sm:px-5 sm:py-3.5 lg:px-6 xl:px-8 rounded-xl sm:rounded-2xl"
                            >
                                {/* Pemisah vertikal gradasi halus antar item di desktop */}
                                {index > 0 && (
                                    <span
                                        aria-hidden="true"
                                        className="hidden lg:block absolute left-0 top-1/2 -translate-y-1/2 w-px h-10 bg-gradient-to-b from-transparent via-blue-200/80 to-transparent pointer-events-none"
                                    />
                                )}

                                {/* Ikon 3D dengan transisi warna gradasi hanya pada elemen di dalamnya */}
                                <div className="shrink-0" style={{ perspective: '600px' }}>
                                    <motion.div
                                        initial={reducedMotion ? false : { scale: 0.86, opacity: 0 }}
                                        animate={
                                            isInView || reducedMotion
                                                ? isHovered && !reducedMotion
                                                    ? {
                                                          scale: 1.08,
                                                          opacity: 1,
                                                          y: -2,
                                                          rotateX: -12,
                                                          rotateY: 14,
                                                      }
                                                    : {
                                                          scale: 1,
                                                          opacity: 1,
                                                          y: 0,
                                                          rotateX: 0,
                                                          rotateY: 0,
                                                      }
                                                : { scale: 0.86, opacity: 0 }
                                        }
                                        transition={{
                                            duration: isInView ? 0.34 : 0.42,
                                            delay: reducedMotion || isHovered ? 0 : 0.14 + index * 0.08,
                                            ease: DSM_EASE,
                                        }}
                                        style={{ transformStyle: 'preserve-3d' }}
                                        className="relative w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center bg-gradient-to-br from-[#EFF6FF] via-[#F8FAFF] to-[#E0EDFF]/80 ring-1 ring-blue-100/90 overflow-hidden"
                                    >
                                        {/* Lapisan gradasi biru aktif saat hover agar transisi warna mulus */}
                                        <span
                                            aria-hidden="true"
                                            className={`pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-[#3B82F6] via-[#2563EB] to-[#1D4ED8] transition-opacity duration-300 ${
                                                isHovered ? 'opacity-100' : 'opacity-0'
                                            }`}
                                        />

                                        <motion.div
                                            animate={
                                                isHovered && !reducedMotion
                                                    ? item.hoverIconAnim
                                                    : { x: 0, y: 0, scale: 1, rotate: 0 }
                                            }
                                            style={{ transform: 'translateZ(10px)' }}
                                            className="relative z-10"
                                        >
                                            <Icon
                                                className={`w-4 h-4 sm:w-[20px] sm:h-[20px] stroke-[1.9] transition-colors duration-300 ${
                                                    isHovered ? 'text-white' : 'text-[#2563EB]'
                                                }`}
                                            />
                                        </motion.div>
                                    </motion.div>
                                </div>

                                {/* Judul & subjudul dengan hirarki rapi */}
                                <div className="relative min-w-0 transition-transform duration-300 ease-out group-hover:translate-x-0.5">
                                    <p className="font-display text-xs sm:text-base font-bold text-[#081633] leading-snug tracking-[-0.015em] group-hover:text-[#2563EB] transition-colors duration-200">
                                        {item.title}
                                    </p>
                                    <p className="text-[11px] sm:text-[13.5px] font-medium text-slate-500 mt-0.5 leading-snug tabular-nums">
                                        {item.countTarget ? (
                                            <>
                                                <span className="font-semibold text-[#2563EB]">
                                                    {formattedSku}+
                                                </span>{' '}
                                                {item.subtitle}
                                            </>
                                        ) : (
                                            item.subtitle
                                        )}
                                    </p>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </motion.div>
        </section>
    );
}
