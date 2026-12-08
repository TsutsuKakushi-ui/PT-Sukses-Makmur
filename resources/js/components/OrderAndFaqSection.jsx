import React, { useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { Clock, MessageCircle, PhoneCall } from 'lucide-react';
import { DSM_CONTACT, NAV_LINKS, ORDER_STEPS } from '../constants/dsm';
import { usePrefersReducedMotion } from '../hooks/useMotionPreferences';
import OrderScene3D, { detectWebGLSupport } from './order3d/OrderScene3D';
import { useOrderScrollSync } from './order3d/ScrollSync';

const DSM_EASE = [0.22, 1, 0.36, 1];

export default function OrderAndFaqSection({ onNavigate }) {
    const sectionRef = useRef(null);
    const noteAnchorRef = useRef(null);
    const reducedMotion = usePrefersReducedMotion();
    const webglSupported = useMemo(() => detectWebGLSupport(), []);
    const use3D = webglSupported && !reducedMotion;

    const { progressRef, isInView } = useOrderScrollSync(sectionRef, use3D);

    return (
        <>
            {/* Section: Cara Pemesanan */}
            <section
                id="cara-pesan"
                ref={sectionRef}
                className="relative py-14 sm:py-20 lg:py-24 bg-gradient-to-b from-[#EAF2FF]/75 via-[#F3F8FF]/85 to-[#EBF3FF]/70 border-t border-blue-100/90"
            >
                {/* Canvas 3D terjangkar di section sehingga kertas & pin tidak pernah menghilang saat scroll */}
                {use3D && (
                    <OrderScene3D
                        progressRef={progressRef}
                        anchorRef={noteAnchorRef}
                        isInView={isInView}
                        reducedMotion={reducedMotion}
                    />
                )}

                <div className="relative z-10 w-full px-3.5 sm:px-6 lg:px-10 xl:px-14 2xl:px-20">
                    <div className="max-w-[1440px] mx-auto">
                        {/* Header Proses Pemesanan */}
                        <div className="text-center max-w-2xl mx-auto mb-9 sm:mb-14">
                            {use3D ? (
                                <div
                                    ref={noteAnchorRef}
                                    className="relative inline-flex items-center justify-center w-[280px] sm:w-[320px] h-[64px] mx-auto mb-5"
                                >
                                    <span className="sr-only">Proses Pemesanan Tanpa Ribet</span>
                                </div>
                            ) : (
                                <div className="relative inline-flex mb-5 -rotate-1 select-none">
                                    <div
                                        className="relative inline-flex items-center min-h-12 pl-9 pr-6 py-2.5 bg-[#FEFDF9] border border-slate-200/90 shadow-[0_8px_18px_-10px_rgba(8,22,51,0.28)]"
                                        style={{
                                            backgroundImage:
                                                'repeating-linear-gradient(to bottom, transparent 0px, transparent 13px, rgba(148,163,184,0.2) 13px, rgba(148,163,184,0.2) 14px)',
                                            clipPath:
                                                'polygon(0% 0%, 97% 0%, 100% 18%, 97% 36%, 100% 54%, 97% 72%, 100% 86%, 97% 100%, 0% 100%)',
                                        }}
                                    >
                                        <span
                                            aria-hidden="true"
                                            className="absolute left-2 inset-y-1.5 flex flex-col justify-between pointer-events-none"
                                        >
                                            {[0, 1, 2].map((hole) => (
                                                <span
                                                    key={hole}
                                                    className="w-1.5 h-1.5 rounded-full bg-slate-200 shadow-[inset_0_1px_2px_rgba(8,22,51,0.25)]"
                                                />
                                            ))}
                                        </span>
                                        <span
                                            aria-hidden="true"
                                            className="absolute left-6 inset-y-0 w-px bg-rose-300/50 pointer-events-none"
                                        />
                                        <span
                                            className="relative text-lg sm:text-xl font-bold text-[#0F2A66] leading-none"
                                            style={{ fontFamily: "'Caveat', cursive" }}
                                        >
                                            Proses Pemesanan Tanpa Ribet
                                        </span>
                                    </div>
                                    <svg
                                        aria-hidden="true"
                                        viewBox="0 0 36 36"
                                        className="absolute -top-3 left-1 z-10 w-5 h-5 drop-shadow-[0_2px_3px_rgba(8,22,51,0.25)] pointer-events-none"
                                    >
                                        <ellipse cx="18" cy="31" rx="5" ry="1.8" fill="#081633" opacity="0.18" />
                                        <path d="M17.5 20 L18.5 31" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
                                        <path d="M10 17 C10 14, 26 14, 26 17 L24 21 C24 22.5, 12 22.5, 12 21 Z" fill="#1D4ED8" />
                                        <ellipse cx="18" cy="14" rx="7.5" ry="3.2" fill="#2563EB" />
                                        <path d="M13 7 L23 7 L21.5 14 L14.5 14 Z" fill="#2563EB" />
                                        <ellipse cx="18" cy="7" rx="6.5" ry="3" fill="#3B82F6" />
                                    </svg>
                                </div>
                            )}

                            <motion.div
                                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{ duration: 0.45, ease: DSM_EASE }}
                            >
                                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#081633]">
                                    Cara Pesan di Sukses Makmur
                                </h2>
                                <p className="mt-2.5 sm:mt-3 text-xs sm:text-base text-slate-600 leading-relaxed">
                                    Tanpa perlu daftar akun. Seluruh konsultasi stok, negosiasi harga grosir, hingga
                                    pengiriman ditangani langsung oleh tim kami melalui WhatsApp.
                                </p>
                            </motion.div>
                        </div>

                        {/* 4 Langkah Pemesanan (selalu tampil stabil & beranimasi once saat masuk viewport) */}
                        <div className="relative">
                            <motion.span
                                aria-hidden="true"
                                initial={reducedMotion ? false : { scaleX: 0 }}
                                whileInView={{ scaleX: 1 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{ duration: 0.75, delay: 0.15, ease: DSM_EASE }}
                                style={{ transformOrigin: 'left center' }}
                                className="hidden lg:block pointer-events-none absolute top-11 left-12 right-12 h-[2px] bg-gradient-to-r from-[#93C5FD]/40 via-[#2563EB]/45 to-[#93C5FD]/40"
                            />

                            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6">
                                {ORDER_STEPS.map((item, idx) => (
                                    <motion.div
                                        key={item.step}
                                        initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true, amount: 0.2 }}
                                        transition={{
                                            duration: 0.45,
                                            delay: reducedMotion ? 0 : idx * 0.08,
                                            ease: DSM_EASE,
                                        }}
                                        className="group relative rounded-2xl bg-white/95 backdrop-blur-xs border border-blue-100/90 p-4 sm:p-6 shadow-[0_14px_30px_-22px_rgba(37,99,235,0.2)] hover:shadow-[0_18px_36px_-20px_rgba(37,99,235,0.26)] hover:border-blue-300 hover:-translate-y-0.5 transition-[box-shadow,border-color,transform] duration-200"
                                    >
                                        <div className="flex items-center justify-between mb-3 sm:mb-4">
                                            <span className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] text-[#2563EB] group-hover:from-[#2563EB] group-hover:to-[#1D4ED8] group-hover:text-white font-extrabold text-xs sm:text-sm border border-blue-200/80 transition-colors duration-200">
                                                {item.step}
                                            </span>
                                            <span className="h-px flex-1 ml-3 bg-gradient-to-r from-blue-200 to-transparent" />
                                        </div>
                                        <h3 className="text-base sm:text-lg font-bold text-[#081633] group-hover:text-[#1D4ED8] transition-colors">
                                            {item.title}
                                        </h3>
                                        <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                                            {item.description}
                                        </p>
                                    </motion.div>
                                ))}
                            </div>
                        </div>

                        {/* Direct WhatsApp Consultation Banner */}
                        <motion.div
                            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.5, ease: DSM_EASE }}
                            className="relative overflow-hidden mt-8 sm:mt-12 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#081633] via-[#0F2A66] to-[#1D4ED8] text-white p-5 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5 sm:gap-6 shadow-xl shadow-blue-900/25 border border-blue-400/20"
                        >
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0"
                            >
                                <div
                                    className="absolute inset-0 opacity-30 mix-blend-screen"
                                    style={{
                                        backgroundImage: "url('/images/order-banner-doodle-blue.png')",
                                        backgroundRepeat: 'repeat',
                                        backgroundSize: '1050px 1050px',
                                        maskImage:
                                            'linear-gradient(90deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0.34) 48%, #000 100%)',
                                        WebkitMaskImage:
                                            'linear-gradient(90deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0.34) 48%, #000 100%)',
                                    }}
                                />
                                <div className="absolute inset-0 bg-gradient-to-r from-[#081633]/75 via-[#0F2A66]/40 to-[#1D4ED8]/25" />
                            </div>
                            <div className="relative z-10 space-y-2 max-w-2xl">
                                <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-300">
                                    <Clock className="w-4 h-4" />
                                    <span>Respon Cepat &lt; 5 Menit • Harga Distributor Langsung</span>
                                </div>
                                <h3 className="text-xl sm:text-3xl font-extrabold tracking-tight">
                                    Butuh Penawaran Partai Besar atau Suplai Rutin?
                                </h3>
                                <p className="text-xs sm:text-base text-slate-300 leading-relaxed">
                                    Hubungi WhatsApp resmi Sukses Makmur untuk cek stok dan negosiasi harga terbaik.
                                </p>
                            </div>

                            <motion.a
                                href={DSM_CONTACT.whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{ duration: 0.42, delay: 0.14, ease: DSM_EASE }}
                                className="group relative z-10 overflow-hidden dsm-btn-primary inline-flex items-center gap-2.5 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] hover:from-[#1D4ED8] hover:to-[#2563EB] text-white font-semibold px-6 py-3.5 rounded-xl shadow-lg shadow-blue-600/35 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                            >
                                <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-y-0 -left-full w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent -skew-x-12 group-hover:left-[140%] transition-[left] duration-700 ease-out"
                                />
                                <MessageCircle className="relative w-5 h-5" />
                                <span className="relative">Chat WhatsApp</span>
                            </motion.a>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Footer dengan reveal sederhana & focus-visible konsisten */}
            <motion.footer
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.46, ease: DSM_EASE }}
                className="bg-gradient-to-b from-[#081633] to-[#050F24] text-slate-300 border-t border-blue-400/15"
            >
                <div className="w-full px-3.5 sm:px-6 lg:px-10 xl:px-14 2xl:px-20 py-10 sm:py-14">
                    <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-7 sm:gap-10">
                        <div>
                            <div className="inline-flex flex-col">
                                <span className="text-2xl font-extrabold tracking-tight text-white">
                                    Sukses Makmur<span className="text-[#2563EB]">.</span>
                                </span>
                                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                                    {DSM_CONTACT.companyName}
                                </span>
                            </div>
                            <p className="mt-4 text-sm text-slate-400 max-w-sm leading-relaxed">
                                Mitra distributor terpercaya untuk kebutuhan kemasan plastik, kemasan kertas,
                                dan bahan roti berkualitas dengan harga kompetitif.
                            </p>
                        </div>

                        <div>
                            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
                                Navigasi
                            </h4>
                            <ul className="space-y-2.5 text-sm">
                                {NAV_LINKS.map((item) => (
                                    <li key={item.id}>
                                        <a
                                            href={item.href}
                                            onClick={(e) => {
                                                e.preventDefault();
                                                onNavigate?.(item.id);
                                            }}
                                            className="inline-block rounded text-slate-400 hover:text-white hover:translate-x-0.5 transition-[color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]/60 focus-visible:text-white"
                                        >
                                            {item.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
                                Kontak Resmi
                            </h4>
                            <p className="text-sm text-slate-400 mb-4">
                                Konsultasi produk, cek stok, dan negosiasi harga distributor:
                            </p>
                            <a
                                href={DSM_CONTACT.whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="dsm-btn-primary inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-[#2563EB] text-white text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]/60"
                            >
                                <PhoneCall className="w-4 h-4 text-emerald-400" />
                                <span>{DSM_CONTACT.phoneDisplay}</span>
                            </a>
                        </div>
                    </div>

                    <div className="max-w-[1440px] mx-auto mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
                        <span>
                            &copy; {new Date().getFullYear()} {DSM_CONTACT.companyName}. All rights
                            reserved.
                        </span>
                        <span>Kemasan Plastik • Kemasan Kertas • Bahan Roti</span>
                    </div>
                </div>
            </motion.footer>
        </>
    );
}
