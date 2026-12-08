import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useFinePointer, usePrefersReducedMotion } from '../hooks/useMotionPreferences';

const DSM_EASE = [0.22, 1, 0.36, 1];

const PRIMARY_CARDS = [
    {
        id: 'kemasan-plastik',
        title: 'Kemasan Plastik',
        count: '480+ produk',
        tag: 'Fokus Utama • Food-grade',
        image: '/images/category-plastik.jpg',
        secondaryImage: '/images/category-plastik-2.jpg',
        alt: 'Kemasan plastik cup dan kantong takeaway food-grade',
    },
    {
        id: 'bahan-roti',
        title: 'Bahan Roti',
        count: '210+ produk',
        tag: 'Fokus Utama • Kualitas bakery',
        image: '/images/category-roti.jpg',
        alt: 'Bahan roti tepung, gandum, dan olahan bakery',
    },
];

const SUPPORTING_CARD = {
    id: 'kemasan-kertas',
    title: 'Kemasan Kertas',
    count: '320+ produk',
    tag: 'Lini Tambahan',
    description: 'Pilihan pelengkap seperti paper cup, lunch box kraft, dan kemasan kertas pendukung usaha kuliner Anda.',
    image: '/images/category-kertas.jpg',
    alt: 'Kemasan kertas paper cup dan wadah takeaway',
};

function PrimaryCategoryCard({ card, index, isInView, isFinePointer, reducedMotion }) {
    const cardRef = useRef(null);
    const [isHovered, setIsHovered] = useState(false);

    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const springConfig = { stiffness: 260, damping: 24, mass: 0.6 };
    const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [5.5, -5.5]), springConfig);
    const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-5.5, 5.5]), springConfig);
    const sheenX = useSpring(useTransform(mouseX, [-0.5, 0.5], [15, 85]), springConfig);
    const sheenY = useSpring(useTransform(mouseY, [-0.5, 0.5], [15, 85]), springConfig);

    const sheenBackground = useTransform(
        [sheenX, sheenY],
        ([x, y]) =>
            `radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.04) 40%, transparent 72%)`
    );

    // Pergeseran garis diagonal penuh dari tepi kiri ke tepi kanan agar tiap gambar sempat terbuka penuh
    const splitShift = useMotionValue(-60);
    const leftClip = useTransform(
        splitShift,
        (s) => `polygon(0% 0%, ${58 + s}% 0%, ${44 + s}% 100%, 0% 100%)`
    );
    const rightClip = useTransform(
        splitShift,
        (s) => `polygon(${58 + s}% 0%, 100% 0%, 100% 100%, ${44 + s}% 100%)`
    );
    const lineX1 = useTransform(splitShift, (s) => 58 + s);
    const lineX2 = useTransform(splitShift, (s) => 44 + s);
    const leftPanX = useTransform(splitShift, [-60, 58], [-6, 6]);
    const rightPanX = useTransform(splitShift, [-60, 58], [6, -6]);

    useEffect(() => {
        if (!card.secondaryImage || reducedMotion) {
            splitShift.set(0);
            return undefined;
        }
        const controls = animate(splitShift, [-60, 58], {
            duration: 3.2,
            repeat: Infinity,
            repeatType: 'mirror',
            repeatDelay: 0.75,
            ease: [0.45, 0.05, 0.55, 0.95],
        });
        return () => controls.stop();
    }, [card.secondaryImage, reducedMotion, splitShift]);

    const handlePointerMove = (event) => {
        if (!isFinePointer || reducedMotion || !cardRef.current) {
            return;
        }
        const rect = cardRef.current.getBoundingClientRect();
        if (!rect.width || !rect.height) {
            return;
        }
        mouseX.set((event.clientX - rect.left) / rect.width - 0.5);
        mouseY.set((event.clientY - rect.top) / rect.height - 0.5);
    };

    const handlePointerLeave = () => {
        setIsHovered(false);
        mouseX.set(0);
        mouseY.set(0);
    };

    return (
        <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 22 }}
            animate={
                isInView || reducedMotion
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 22 }
            }
            transition={{
                duration: 0.54,
                delay: reducedMotion ? 0 : index * 0.1,
                ease: DSM_EASE,
            }}
            style={{ perspective: '950px' }}
        >
            <motion.button
                ref={cardRef}
                type="button"
                onClick={(e) => e.preventDefault()}
                onPointerEnter={() => setIsHovered(true)}
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
                style={{
                    rotateX: isFinePointer && !reducedMotion ? rotateX : 0,
                    rotateY: isFinePointer && !reducedMotion ? rotateY : 0,
                    transformStyle: 'preserve-3d',
                }}
                className="group relative w-full h-[250px] sm:h-[285px] rounded-[24px] overflow-hidden text-left cursor-pointer bg-slate-900 border border-slate-200/80 shadow-[0_20px_44px_-24px_rgba(8,22,51,0.35)] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
            >
                {/* Foto latar kategori (single atau kolase split diagonal 2 gambar bergerak lambat) */}
                {card.secondaryImage ? (
                    <div className="absolute inset-0 overflow-hidden select-none">
                        {/* Sisi kiri diagonal: gambar utama */}
                        <motion.div
                            className="absolute inset-0 overflow-hidden will-change-transform"
                            style={{ clipPath: leftClip }}
                        >
                            <motion.img
                                src={card.image}
                                alt={card.alt}
                                loading="lazy"
                                draggable={false}
                                style={{ x: reducedMotion ? 0 : leftPanX }}
                                className={`w-full h-full object-cover object-[42%_45%] transition-transform duration-700 ease-out ${
                                    isHovered && !reducedMotion
                                        ? 'scale-[1.09]'
                                        : 'scale-[1.03]'
                                }`}
                            />
                        </motion.div>

                        {/* Sisi kanan diagonal: gambar kedua */}
                        <motion.div
                            className="absolute inset-0 overflow-hidden will-change-transform"
                            style={{ clipPath: rightClip }}
                        >
                            <motion.img
                                src={card.secondaryImage}
                                alt={`${card.title} varian kemasan`}
                                loading="lazy"
                                draggable={false}
                                style={{ x: reducedMotion ? 0 : rightPanX }}
                                className={`w-full h-full object-cover object-[40%_62%] transition-transform duration-700 ease-out ${
                                    isHovered && !reducedMotion
                                        ? 'scale-[1.1]'
                                        : 'scale-[1.03]'
                                }`}
                            />
                        </motion.div>

                        {/* Garis pemisah diagonal bercahaya halus bergerak sinkron */}
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 100 100"
                            preserveAspectRatio="none"
                            className="pointer-events-none absolute inset-0 w-full h-full z-10"
                        >
                            <motion.line
                                x1={lineX1}
                                y1="0"
                                x2={lineX2}
                                y2="100"
                                stroke="rgba(255, 255, 255, 0.78)"
                                strokeWidth={isHovered ? '2.2' : '1.5'}
                                vectorEffect="non-scaling-stroke"
                                className="transition-[stroke-width] duration-300"
                            />
                        </svg>
                    </div>
                ) : (
                    <img
                        src={card.image}
                        alt={card.alt}
                        loading="lazy"
                        draggable={false}
                        className={`absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out select-none ${
                            isHovered && !reducedMotion ? 'scale-[1.04]' : 'scale-100'
                        }`}
                    />
                )}

                {/* Kilau cahaya interaktif mengikuti posisi kursor */}
                {isFinePointer && !reducedMotion && (
                    <motion.div
                        aria-hidden="true"
                        style={{ background: sheenBackground }}
                        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                            isHovered ? 'opacity-100' : 'opacity-0'
                        }`}
                    />
                )}

                {/* Gradasi gelap di bawah agar teks putih selalu terbaca jelas */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081633]/85 via-[#081633]/25 to-black/15"
                />

                {/* Tag fokus utama di kiri atas */}
                <div className="relative z-10 p-5 sm:p-6">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide text-white bg-black/30 backdrop-blur-md border border-white/20">
                        {card.tag}
                    </span>
                </div>

                {/* Judul kategori, jumlah produk & tombol panah di bawah */}
                <div
                    style={{ transform: 'translateZ(18px)' }}
                    className="absolute inset-x-0 bottom-0 z-20 p-5 sm:p-6 flex items-end justify-between gap-3"
                >
                    <div>
                        <h3 className="font-display text-2xl sm:text-[26px] font-bold text-white leading-tight tracking-[-0.015em] drop-shadow-xs">
                            {card.title}
                        </h3>
                        <p className="mt-1 text-xs sm:text-sm font-medium text-white/85">
                            {card.count}
                        </p>
                    </div>

                    <span
                        aria-hidden="true"
                        className={`w-10 h-10 shrink-0 rounded-full border flex items-center justify-center transition-all duration-300 ${
                            isHovered
                                ? 'bg-white border-white text-[#081633] scale-105'
                                : 'bg-white/15 border-white/35 text-white backdrop-blur-md'
                        }`}
                    >
                        <ArrowRight
                            className={`w-4 h-4 stroke-[2.2] transition-transform duration-300 ${
                                isHovered ? 'translate-x-0.5' : ''
                            }`}
                        />
                    </span>
                </div>
            </motion.button>
        </motion.div>
    );
}

function SupportingCategoryStrip({ card, isInView, reducedMotion }) {
    const [isHovered, setIsHovered] = useState(false);

    return (
        <motion.button
            type="button"
            onClick={(e) => e.preventDefault()}
            onPointerEnter={() => setIsHovered(true)}
            onPointerLeave={() => setIsHovered(false)}
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={
                isInView || reducedMotion
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 18 }
            }
            transition={{
                duration: 0.52,
                delay: reducedMotion ? 0 : 0.22,
                ease: DSM_EASE,
            }}
            className="group relative w-full mt-5 lg:mt-6 rounded-[22px] bg-gradient-to-r from-white/95 via-[#F4F8FF]/95 to-[#EFF6FF]/90 backdrop-blur-xs border border-blue-200/75 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left cursor-pointer shadow-[0_14px_34px_-24px_rgba(37,99,235,0.22)] hover:border-blue-300/90 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
        >
            <div className="flex items-center gap-4 sm:gap-5 min-w-0">
                {/* Thumbnail foto Kemasan Kertas */}
                <div className="relative w-20 h-20 sm:w-24 sm:h-20 shrink-0 rounded-2xl overflow-hidden bg-blue-50 border border-blue-200/60">
                    <img
                        src={card.image}
                        alt={card.alt}
                        loading="lazy"
                        draggable={false}
                        className={`w-full h-full object-cover transition-transform duration-500 ease-out select-none ${
                            isHovered && !reducedMotion ? 'scale-108' : 'scale-100'
                        }`}
                    />
                </div>

                {/* Konten teks lini tambahan */}
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-[#2563EB] border border-blue-200/80">
                            {card.tag}
                        </span>
                        <span className="text-xs font-medium text-slate-400">
                            {card.count}
                        </span>
                    </div>

                    <h3 className="mt-1.5 font-display text-lg sm:text-xl font-bold text-[#081633] leading-snug tracking-[-0.01em] group-hover:text-[#2563EB] transition-colors duration-200">
                        {card.title}
                    </h3>
                    <p className="mt-0.5 text-xs sm:text-sm text-slate-500 line-clamp-2 sm:line-clamp-1">
                        {card.description}
                    </p>
                </div>
            </div>

            {/* Tombol panah kanan */}
            <div className="flex items-center justify-end sm:pr-2 shrink-0">
                <span
                    aria-hidden="true"
                    className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-300 ${
                        isHovered
                            ? 'bg-[#2563EB] border-[#2563EB] text-white scale-105'
                            : 'bg-slate-50 border-slate-200 text-[#081633]'
                    }`}
                >
                    <ArrowRight
                        className={`w-4 h-4 stroke-[2.2] transition-transform duration-300 ${
                            isHovered ? 'translate-x-0.5' : ''
                        }`}
                    />
                </span>
            </div>
        </motion.button>
    );
}

export default function CategoryShowcaseSection() {
    const sectionRef = useRef(null);
    const isInView = useInView(sectionRef, { once: true, amount: 0.2 });
    const isFinePointer = useFinePointer();
    const reducedMotion = usePrefersReducedMotion();
    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ['start end', 'end start'],
    });
    const cardsScrollY = useTransform(scrollYProgress, [0, 1], [14, -14]);

    return (
        <section
            ref={sectionRef}
            aria-label="Kategori Produk Unggulan"
            className="relative py-12 sm:py-16 bg-gradient-to-b from-transparent via-[#EAF2FF]/55 to-transparent"
        >
            <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-20">
                <div className="max-w-[1440px] mx-auto">
                    {/* Header Kategori Produk */}
                    <motion.div
                        initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                        animate={
                            isInView || reducedMotion
                                ? { opacity: 1, y: 0 }
                                : { opacity: 0, y: 16 }
                        }
                        transition={{ duration: 0.5, ease: DSM_EASE }}
                        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-9"
                    >
                        <div>
                            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[#2563EB]">
                                Kategori Produk
                            </p>
                            <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-[-0.025em] text-[#081633] leading-tight">
                                Temukan kebutuhan kemasan Anda
                            </h2>
                            <p className="mt-1.5 text-sm sm:text-base text-slate-600">
                                Fokus utama pada kemasan plastik dan bahan roti, dilengkapi pilihan kemasan kertas.
                            </p>
                        </div>

                        {/* Tautan non-redirect (akan dihubungkan terakhir) */}
                        <button
                            type="button"
                            onClick={(e) => e.preventDefault()}
                            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] transition-colors self-start sm:self-auto cursor-pointer"
                        >
                            <span>Lihat semua kategori</span>
                            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                        </button>
                    </motion.div>

                    {/* 2 Kartu Utama (Kemasan Plastik & Bahan Roti) dengan parallax scroll ringan */}
                    <motion.div
                        style={{ y: reducedMotion ? 0 : cardsScrollY }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6 will-change-transform"
                    >
                        {PRIMARY_CARDS.map((card, index) => (
                            <PrimaryCategoryCard
                                key={card.id}
                                card={card}
                                index={index}
                                isInView={isInView}
                                isFinePointer={isFinePointer}
                                reducedMotion={reducedMotion}
                            />
                        ))}
                    </motion.div>

                    {/* 1 Strip Pelengkap di bawahnya (Kemasan Kertas - Lini Tambahan) */}
                    <SupportingCategoryStrip
                        card={SUPPORTING_CARD}
                        isInView={isInView}
                        reducedMotion={reducedMotion}
                    />
                </div>
            </div>
        </section>
    );
}
