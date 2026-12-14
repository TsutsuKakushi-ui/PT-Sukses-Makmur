import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ClipboardList, Home, MessageCircle, Package, ShieldCheck } from 'lucide-react';
import { ANNOUNCEMENT_ITEMS, DSM_CONTACT, NAV_LINKS } from '../constants/dsm';
import { usePrefersReducedMotion } from '../hooks/useMotionPreferences';

const DSM_EASE = [0.22, 1, 0.36, 1];

export default function Navbar({ activeSection = 'beranda', onNavigate, adminAuthenticated = false }) {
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

    const handleNavClick = (event, item) => {
        event.preventDefault();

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
                                </div>
                            </div>
                        </div>
                    </nav>
                </motion.div>
            </header>

            <nav
                aria-label="Navigasi mobile"
                className={`dsm-mobile-bottom-nav md:hidden ${
                    adminAuthenticated ? 'dsm-mobile-bottom-nav--admin' : ''
                }`}
            >
                {NAV_LINKS.map((item) => {
                    const isActive = activeSection === item.id;
                    const Icon =
                        item.id === 'beranda'
                            ? Home
                            : item.id === 'katalog'
                              ? Package
                              : ClipboardList;

                    return (
                        <React.Fragment key={item.id}>
                            <a
                                href={item.href}
                                onClick={(event) => handleNavClick(event, item)}
                                aria-current={isActive ? 'location' : undefined}
                                className={`dsm-mobile-bottom-nav__item ${
                                    isActive ? 'is-active' : ''
                                }`}
                            >
                                <Icon aria-hidden="true" className="dsm-mobile-bottom-nav__icon" />
                                <span>
                                    {item.id === 'cara-pesan'
                                        ? 'Pesan'
                                        : item.id === 'katalog'
                                          ? 'Katalog'
                                          : item.label}
                                </span>
                            </a>

                            {adminAuthenticated && item.id === 'katalog' && (
                                <motion.a
                                    href="/dsm-admin"
                                    onClick={(event) => {
                                        event.preventDefault();
                                        window.location.replace('/dsm-admin');
                                    }}
                                    aria-label="Buka Admin Panel"
                                    title="Buka Admin Panel"
                                    initial={
                                        reducedMotion
                                            ? false
                                            : { opacity: 0, y: 12, scale: 0.9 }
                                    }
                                    animate={{ opacity: 1, y: -8, scale: 1 }}
                                    transition={
                                        reducedMotion
                                            ? { duration: 0.12 }
                                            : {
                                                  type: 'spring',
                                                  stiffness: 420,
                                                  damping: 26,
                                                  mass: 0.65,
                                              }
                                    }
                                    whileHover={reducedMotion ? undefined : { y: -11, scale: 1.03 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="dsm-mobile-bottom-nav__item dsm-mobile-bottom-nav__admin"
                                >
                                    <ShieldCheck
                                        aria-hidden="true"
                                        className="dsm-mobile-bottom-nav__admin-icon"
                                    />
                                    <span>Admin Panel</span>
                                </motion.a>
                            )}
                        </React.Fragment>
                    );
                })}

                <a
                    href={DSM_CONTACT.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Hubungi kami melalui WhatsApp"
                    className="dsm-mobile-bottom-nav__item dsm-mobile-bottom-nav__contact"
                >
                    <MessageCircle aria-hidden="true" className="dsm-mobile-bottom-nav__icon" />
                    <span>WhatsApp</span>
                </a>

            </nav>
        </>
    );
}
