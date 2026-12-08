import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, MessageCircle, Phone, ShieldCheck, X } from 'lucide-react';
import { ANNOUNCEMENT_ITEMS, DSM_CONTACT, NAV_LINKS } from '../constants/dsm';
import { usePrefersReducedMotion } from '../hooks/useMotionPreferences';

const DSM_EASE = [0.22, 1, 0.36, 1];

export default function Navbar({ activeSection = 'beranda', onNavigate, adminAuthenticated = false }) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [hideTopBar, setHideTopBar] = useState(false);
    const reducedMotion = usePrefersReducedMotion();

    useEffect(() => {
        let lastY = window.scrollY;
        let rafId = 0;

        const updateOnScroll = () => {
            const currentY = window.scrollY;
            setIsScrolled(currentY > 40);

            // Sembunyikan top bar hanya saat scroll ke bawah melewati 40px
            if (currentY > 40 && currentY > lastY) {
                setHideTopBar(true);
            } else if (currentY <= 40 || currentY < lastY - 8) {
                setHideTopBar(false);
            }

            lastY = currentY;
            rafId = 0;
        };

        const handleScroll = () => {
            if (!rafId) {
                rafId = requestAnimationFrame(updateOnScroll);
            }
        };

        updateOnScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', handleScroll);
            if (rafId) {
                cancelAnimationFrame(rafId);
            }
        };
    }, []);

    useEffect(() => {
        if (!mobileMenuOpen) {
            return undefined;
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setMobileMenuOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [mobileMenuOpen]);

    const handleNavClick = (event, item) => {
        event.preventDefault();
        setMobileMenuOpen(false);

        if (onNavigate) {
            onNavigate(item.id);
        } else {
            const target = document.getElementById(item.id);
            if (target) {
                const offset = 76;
                const top = target.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        }
    };

    return (
        <>
            {/* Header Fixed: pakai transform translateY untuk sembunyikan top bar tanpa layout shift */}
            <header
                className="fixed top-0 left-0 right-0 z-50 w-full transition-transform duration-300"
                style={{
                    transform: hideTopBar ? 'translate3d(0, -36px, 0)' : 'translate3d(0, 0, 0)',
                    transitionTimingFunction: 'var(--dsm-ease-out)',
                }}
            >
                <motion.div
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.52, ease: DSM_EASE }}
                >
                    {/* Top Announcement Bar */}
                    <div
                        className={`h-9 bg-[#081633] text-slate-200 border-b border-white/10 transition-opacity duration-200 ${
                            hideTopBar ? 'opacity-0 pointer-events-none' : 'opacity-100'
                        }`}
                    >
                        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-20 h-full flex items-center justify-center gap-4">
                            <div className="flex items-center justify-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs font-medium tracking-wide overflow-hidden">
                                <span
                                    aria-hidden="true"
                                    className="dsm-live-dot inline-flex rounded-full h-1.5 w-1.5 sm:h-2 sm:w-2 bg-emerald-400 shrink-0"
                                />
                                <p className="flex items-center justify-center gap-x-1.5 sm:gap-x-2 text-slate-100 whitespace-nowrap truncate">
                                    {ANNOUNCEMENT_ITEMS.map((item, index) => (
                                        <span key={item} className="inline-flex items-center gap-2">
                                            {index > 0 && (
                                                <span className="text-slate-400" aria-hidden="true">
                                                    •
                                                </span>
                                            )}
                                            <span>{item}</span>
                                        </span>
                                    ))}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Main Navigation Bar */}
                    <nav
                        aria-label="Navigasi Utama"
                        className={`w-full transition-all duration-300 border-b ${
                            isScrolled
                                ? 'bg-white/92 backdrop-blur-md border-slate-200/90 shadow-[0_10px_28px_-14px_rgba(8,22,51,0.16)]'
                                : 'bg-white/95 backdrop-blur-sm border-slate-100 shadow-[0_1px_3px_0_rgba(8,22,51,0.03)]'
                        }`}
                    >
                        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-20">
                            <div
                                className={`grid grid-cols-[1fr_auto] md:grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-4 transition-transform duration-300 ${
                                    isScrolled ? 'h-[60px] sm:h-[64px]' : 'h-[64px] sm:h-[72px]'
                                }`}
                                style={{ transitionTimingFunction: 'var(--dsm-ease-out)' }}
                            >
                                {/* Left: Brand Identity */}
                                <div className="flex items-center justify-start">
                                    <a
                                        href="#beranda"
                                        onClick={(e) => handleNavClick(e, NAV_LINKS[0])}
                                        className="group inline-flex flex-col justify-center shrink-0 focus:outline-none"
                                    >
                                        <span className="flex flex-col lg:flex-row lg:gap-[0.3em] font-display text-sm sm:text-[17px] lg:text-[19px] xl:text-[21px] font-extrabold tracking-[0.07em] leading-tight whitespace-nowrap">
                                            <span className="text-[#081633]">DISTRIBUTOR</span>
                                            <span className="text-[#2563EB]">SUKSES MAKMUR</span>
                                        </span>
                                    </a>
                                </div>

                                {/* Center: Desktop Navigation Links dengan indikator spring aktif */}
                                <div className="hidden md:flex items-center justify-center gap-1 lg:gap-2 xl:gap-4">
                                    {NAV_LINKS.map((item) => {
                                        const isActive = activeSection === item.id;
                                        return (
                                            <a
                                                key={item.id}
                                                href={item.href}
                                                onClick={(e) => handleNavClick(e, item)}
                                                className={`relative px-3 lg:px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-colors duration-150 ${
                                                    isActive
                                                        ? 'text-[#081633] font-semibold'
                                                        : 'dsm-nav-link text-slate-500 font-medium hover:text-[#081633]'
                                                }`}
                                            >
                                                <span>{item.label}</span>
                                                {isActive && (
                                                    <motion.span
                                                        layoutId="dsm-nav-indicator"
                                                        transition={{
                                                            type: 'spring',
                                                            stiffness: 380,
                                                            damping: 32,
                                                        }}
                                                        aria-hidden="true"
                                                        className="absolute left-3 right-3 -bottom-[1px] h-[2.5px] rounded-full bg-gradient-to-r from-[#2563EB] to-[#3B82F6]"
                                                    />
                                                )}
                                            </a>
                                        );
                                    })}

                                    {adminAuthenticated && (
                                        <a
                                            href="/dsm-admin"
                                            onClick={(event) => {
                                                event.preventDefault();
                                                window.location.replace('/dsm-admin');
                                            }}
                                            className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold text-[#2563EB] bg-blue-50/80 border border-blue-100 hover:bg-blue-100 hover:text-[#1D4ED8] whitespace-nowrap transition-colors"
                                        >
                                            <ShieldCheck className="w-3.5 h-3.5 stroke-[2.2]" />
                                            <span>Admin Panel</span>
                                        </a>
                                    )}
                                </div>

                                {/* Right: CTA Button & Mobile Toggle */}
                                <div className="flex items-center justify-end gap-2.5 sm:gap-3">
                                    <a
                                        href={DSM_CONTACT.whatsappUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        title={`Hubungi WhatsApp ${DSM_CONTACT.phoneDisplay}`}
                                        className="dsm-btn-primary hidden sm:inline-flex items-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold px-4 lg:px-5 py-2.5 rounded-xl shadow-sm shadow-blue-600/25 whitespace-nowrap"
                                    >
                                        <MessageCircle className="w-4 h-4 stroke-[2.2] shrink-0" />
                                        <span>Hubungi Kami</span>
                                    </a>

                                    <button
                                        type="button"
                                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                                        aria-expanded={mobileMenuOpen}
                                        aria-label={
                                            mobileMenuOpen
                                                ? 'Tutup menu navigasi'
                                                : 'Buka menu navigasi'
                                        }
                                        className="md:hidden inline-flex items-center justify-center p-2.5 rounded-xl text-slate-700 hover:text-[#081633] hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
                                    >
                                        {mobileMenuOpen ? (
                                            <X className="w-5 h-5" />
                                        ) : (
                                            <Menu className="w-5 h-5" />
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </nav>
                </motion.div>
            </header>

            {/* Mobile Side Navigation Drawer (slide dari samping kanan) */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <>
                        <motion.div
                            initial={reducedMotion ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: reducedMotion ? 0.1 : 0.2, ease: DSM_EASE }}
                            onClick={() => setMobileMenuOpen(false)}
                            aria-hidden="true"
                            className="fixed inset-0 z-[60] bg-[#081633]/45 backdrop-blur-xs md:hidden"
                        />

                        <motion.aside
                            role="dialog"
                            aria-modal="true"
                            aria-label="Menu navigasi mobile"
                            initial={reducedMotion ? false : { x: '100%' }}
                            animate={{ x: 0 }}
                            exit={reducedMotion ? { opacity: 0 } : { x: '100%' }}
                            transition={
                                reducedMotion
                                    ? { duration: 0.1 }
                                    : { type: 'spring', stiffness: 360, damping: 34, mass: 0.8 }
                            }
                            className="fixed top-0 right-0 bottom-0 z-[70] flex w-[min(88vw,360px)] flex-col rounded-l-[28px] border-l border-slate-200 bg-white shadow-2xl md:hidden"
                        >
                            <div className="px-5 h-[72px] border-b border-slate-100 flex items-center justify-between shrink-0">
                                <div className="font-display text-[17px] font-extrabold tracking-[0.07em] leading-tight whitespace-nowrap">
                                    <span className="text-[#081633]">DISTRIBUTOR</span>{' '}
                                    <span className="text-[#2563EB]">SUKSES MAKMUR</span>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setMobileMenuOpen(false)}
                                    aria-label="Tutup menu navigasi"
                                    className="inline-flex items-center justify-center p-2 rounded-xl text-slate-600 hover:text-[#081633] hover:bg-slate-100 transition-colors cursor-pointer"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto px-4 py-5 space-y-1.5">
                                <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                    Navigasi
                                </p>
                                {NAV_LINKS.map((item) => {
                                    const isActive = activeSection === item.id;
                                    return (
                                        <a
                                            key={item.id}
                                            href={item.href}
                                            onClick={(e) => handleNavClick(e, item)}
                                            className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-sm transition-colors ${
                                                isActive
                                                    ? 'bg-blue-50 text-[#081633] font-semibold border border-blue-100'
                                                    : 'text-slate-600 font-medium hover:bg-slate-50 hover:text-[#081633]'
                                            }`}
                                        >
                                            <span>{item.label}</span>
                                            {isActive && (
                                                <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                                            )}
                                        </a>
                                    );
                                })}

                                {adminAuthenticated && (
                                    <a
                                        href="/dsm-admin"
                                        onClick={(event) => {
                                            event.preventDefault();
                                            window.location.replace('/dsm-admin');
                                        }}
                                        className="flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-semibold text-[#2563EB] bg-blue-50 border border-blue-100 hover:bg-blue-100 transition-colors"
                                    >
                                        <span className="inline-flex items-center gap-2">
                                            <ShieldCheck className="w-4 h-4" />
                                            Admin Panel
                                        </span>
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-500">
                                            Kelola
                                        </span>
                                    </a>
                                )}

                                <div className="mt-6 mx-1 p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                                    <div className="flex items-center gap-2 text-xs font-semibold text-[#081633]">
                                        <span className="dsm-live-dot w-2 h-2 rounded-full bg-emerald-400" />
                                        <span>Layanan Distributor DSM</span>
                                    </div>
                                    <p className="text-xs text-slate-500 leading-relaxed">
                                        Harga distributor langsung, MOQ fleksibel, dan respon cepat
                                        kurang dari 5 menit.
                                    </p>
                                </div>
                            </div>

                            <div className="p-4 border-t border-slate-100 bg-slate-50/60 shrink-0">
                                <a
                                    href={DSM_CONTACT.whatsappUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full inline-flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold px-4 py-3 rounded-xl shadow-sm shadow-blue-600/20 transition-colors"
                                >
                                    <MessageCircle className="w-4 h-4 stroke-[2.2]" />
                                    <span>Hubungi Kami</span>
                                    <span className="text-blue-100 font-normal inline-flex items-center gap-1 ml-1">
                                        <Phone className="w-3.5 h-3.5" />
                                        {DSM_CONTACT.phoneDisplay}
                                    </span>
                                </a>
                            </div>
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}
