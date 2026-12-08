import { motion } from 'framer-motion';
import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import HeroMediaShowcase from './HeroMediaShowcase';
import LiniUnggulanPaper from './LiniUnggulanPaper';
import { DSM_CONTACT } from '../constants/dsm';

const DSM_EASE = [0.22, 1, 0.36, 1];

const HERO_PILLS = ['Food-grade', 'MOQ fleksibel', 'Harga grosir', ];

export default function HeroSection({ onExploreCatalog }) {
    return (
        <section
            id="beranda"
            className="relative overflow-hidden border-b border-blue-200/60"
        >
            {/* Soft blue hero spotlight glow (transparan agar background pattern tetap terlihat jelas) */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                    backgroundImage:
                        'radial-gradient(ellipse 58% 52% at 18% 25%, rgba(37, 99, 235, 0.08), transparent 70%), radial-gradient(ellipse 48% 52% at 82% 45%, rgba(59, 130, 246, 0.09), transparent 70%)',
                }}
            />
            <div className="relative z-10 w-full px-3.5 sm:px-6 lg:px-10 xl:px-14 2xl:px-20 py-7 sm:py-16 lg:pt-20 lg:pb-0">
                <div className="max-w-[1440px] mx-auto grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-cols-2 xl:grid-cols-[0.95fr_1.05fr] gap-x-2.5 gap-y-5 sm:gap-x-6 sm:gap-y-7 lg:gap-8 xl:gap-10 items-start lg:items-center">
                    {/* Left Column: Urutan stagger total <= 1,4 detik */}
                    <div className="contents lg:block">
                        {/* b. Headline bertahap (fade + pergeseran kecil) */}
                        <h1 className="col-start-1 row-start-1 font-display text-[clamp(20px,6vw,32px)] sm:text-[clamp(34px,4.5vw,48px)] xl:text-[58px] font-extrabold tracking-[-0.03em] text-[#081633] leading-[1.06]">
                            <motion.span
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.44, delay: 0.06, ease: DSM_EASE }}
                                className="block"
                            >
                                Distributor Kemasan
                            </motion.span>
                            <motion.span
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.44, delay: 0.13, ease: DSM_EASE }}
                                className="block mt-1"
                            >
                                &amp; Bahan Roti{' '}
                                <span className="relative inline-block">
                                    <motion.span
                                        aria-hidden="true"
                                        initial={{ scaleX: 0 }}
                                        animate={{ scaleX: 1 }}
                                        transition={{ duration: 0.5, delay: 0.28, ease: DSM_EASE }}
                                        style={{ transformOrigin: 'left center' }}
                                        className="absolute left-0 right-0 bottom-1 sm:bottom-1.5 h-3 sm:h-4 bg-[#BFDBFE]/80 rounded-full -z-10"
                                    />
                                    <span className="relative">untuk Bisnis</span>
                                </span>
                            </motion.span>
                            <motion.span
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.44, delay: 0.2, ease: DSM_EASE }}
                                className="block mt-1"
                            >
                                yang Terus Berkembang
                                <motion.span
                                    initial={{ opacity: 0, scale: 0.85 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.28, delay: 0.36, ease: DSM_EASE }}
                                    className="inline-block text-[#2563EB]"
                                >
                                    .
                                </motion.span>
                            </motion.span>
                        </h1>

                        {/* c. Kertas catatan "Lini Unggulan" dengan animasi tulis & sobek */}
                        <div className="col-span-2 row-start-2 sm:contents lg:block">
                            <div className="sm:col-start-1 sm:row-start-2 lg:col-auto lg:row-auto">
                                <LiniUnggulanPaper />
                            </div>

                            <div className="sm:col-span-2 sm:row-start-3 lg:col-auto lg:row-auto">
                                {/* d. Paragraf deskripsi */}
                                <motion.p
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.44, delay: 0.34, ease: DSM_EASE }}
                                    className="mt-4 sm:mt-5 text-sm sm:text-xl text-slate-600 max-w-xl leading-relaxed"
                                >
                                    Distributor kemasan plastik, kertas, dan bahan roti berkualitas food-grade
                                    dengan harga grosir. Siap kirim ke seluruh Indonesia.
                                </motion.p>

                                {/* e. 2 Tombol CTA + Teks kecil */}
                                <motion.div
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.44, delay: 0.42, ease: DSM_EASE }}
                                    className="mt-5 sm:mt-7"
                                >
                                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3.5">
                                        <button
                                            type="button"
                                            onClick={onExploreCatalog}
                                            className="group relative overflow-hidden dsm-btn-primary inline-flex items-center justify-center gap-2.5 px-5 py-3 sm:px-6 sm:py-3.5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-[#2563EB] via-[#1D4ED8] to-[#1E40AF] text-white font-semibold text-sm sm:text-base shadow-lg shadow-blue-600/30 cursor-pointer"
                                        >
                                            <span
                                                aria-hidden="true"
                                                className="pointer-events-none absolute inset-y-0 -left-full w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent -skew-x-12 group-hover:left-[140%] transition-[left] duration-700 ease-out"
                                            />
                                            <span className="relative">Lihat Katalog Produk</span>
                                            <ArrowRight className="relative dsm-arrow-icon w-4 h-4" />
                                        </button>

                                        <a
                                            href={DSM_CONTACT.whatsappUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="dsm-btn-secondary inline-flex items-center justify-center gap-2.5 px-5 py-3 sm:px-6 sm:py-3.5 rounded-xl sm:rounded-2xl bg-white/95 hover:bg-white text-[#081633] font-semibold text-sm sm:text-base border border-slate-200/90 shadow-xs"
                                        >
                                            <MessageCircle className="w-4 h-4 text-emerald-500 stroke-[2.2]" />
                                            <span>Konsultasi via WhatsApp</span>
                                        </a>
                                    </div>

                                    <p className="mt-2.5 text-xs sm:text-sm text-slate-500 font-medium leading-relaxed">
                                        Gratis konsultasi • Tanpa minimum order rumit • Respon &lt; 5 menit (
                                        {DSM_CONTACT.phoneDisplay})
                                    </p>
                                </motion.div>

                                {/* f. 3 Chip Keunggulan */}
                                <div className="mt-4 sm:mt-6 flex flex-wrap items-center gap-2 sm:gap-2.5">
                                    {HERO_PILLS.map((pill, idx) => (
                                        <motion.span
                                            key={pill}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{
                                                duration: 0.38,
                                                delay: 0.5 + idx * 0.05,
                                                ease: DSM_EASE,
                                            }}
                                            className="dsm-chip inline-flex items-center gap-1.5 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-gradient-to-r from-white/95 to-[#EFF6FF]/90 backdrop-blur-xs border border-blue-200/70 text-xs sm:text-sm font-semibold text-[#081633] shadow-2xs"
                                        >
                                            <Check className="w-3.5 h-3.5 text-[#2563EB] stroke-[2.5]" />
                                            <span>{pill}</span>
                                        </motion.span>
                                    ))}
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* Right Column: Foto Hero digeser lebih rapat ke sisi kanan frame */}
                    <div className="col-start-2 row-start-1 flex self-center justify-end sm:row-span-2 sm:self-start lg:col-start-2 lg:row-auto lg:row-span-1 lg:self-center lg:translate-x-4 xl:translate-x-8">
                        <HeroMediaShowcase imageSrc="/images/hero-dsm-packing.png" />
                    </div>
                </div>
            </div>
        </section>
    );
}
