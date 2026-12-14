import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import Navbar from './components/Navbar';
import PageBackgroundPattern from './components/PageBackgroundPattern';
import HeroSection from './components/HeroSection';
import TrustHighlightsBar from './components/TrustHighlightsBar';
import CatalogSection from './components/CatalogSection';
import OrderAndFaqSection from './components/OrderAndFaqSection';
import { NAV_LINKS } from './constants/dsm';
import { useLenis } from './hooks/useLenis';
import { usePrefersReducedMotion } from './hooks/useMotionPreferences';

const DSM_EASE = [0.22, 1, 0.36, 1];

const adminAuthenticated =
    document.querySelector('meta[name="dsm-admin-authenticated"]')?.getAttribute('content') === '1';

export default function App() {
    const [activeSection, setActiveSection] = useState('beranda');
    const [selectedCategory, setSelectedCategory] = useState('Semua');
    const [showBackToTop, setShowBackToTop] = useState(false);
    const reducedMotion = usePrefersReducedMotion();
    const { scrollToSection } = useLenis();

    // Jika halaman landing tampil dari cache/back setelah admin login,
    // kembalikan admin ke panel. Signed preview dari navbar admin tetap diizinkan.
    useEffect(() => {
        if (adminAuthenticated) {
            return undefined;
        }

        let cancelled = false;

        const redirectIfAdmin = () => {
            if (new URLSearchParams(window.location.search).has('signature')) {
                return;
            }

            fetch('/dsm-admin/session', {
                headers: { Accept: 'application/json' },
                credentials: 'same-origin',
            })
                .then((response) => (response.ok ? response.json() : null))
                .then((data) => {
                    if (!cancelled && data?.authenticated) {
                        window.location.replace('/dsm-admin');
                    }
                })
                .catch(() => {});
        };

        redirectIfAdmin();
        window.addEventListener('pageshow', redirectIfAdmin);

        return () => {
            cancelled = true;
            window.removeEventListener('pageshow', redirectIfAdmin);
        };
    }, []);

    // Scroll-spy otomatis mengikuti section yang sedang dilihat
    useEffect(() => {
        const sections = NAV_LINKS.map((item) => document.getElementById(item.id)).filter(Boolean);
        if (!sections.length) {
            return undefined;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

                if (visible[0]?.target?.id) {
                    setActiveSection(visible[0].target.id);
                }
            },
            {
                rootMargin: '-25% 0px -55% 0px',
                threshold: [0.1, 0.25, 0.5],
            }
        );

        sections.forEach((sec) => observer.observe(sec));
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const onScroll = () => {
            setShowBackToTop(window.scrollY > 600);
        };

        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const handleNavigate = useCallback(
        (sectionId) => {
            setActiveSection(sectionId);
            if (!reducedMotion) {
                scrollToSection(sectionId);
                return;
            }
            const target = document.getElementById(sectionId);
            if (target) {
                const top = Math.max(target.getBoundingClientRect().top + window.scrollY - 88, 0);
                window.scrollTo({ top, behavior: 'auto' });
            }
        },
        [reducedMotion, scrollToSection]
    );

    const handleBackToTop = () => {
        if (!reducedMotion) {
            scrollToSection('beranda');
            return;
        }
        window.scrollTo({ top: 0, behavior: 'auto' });
    };

    return (
        <MotionConfig reducedMotion="user">
            <div className="relative min-h-screen bg-[#FAFCFF] text-[#081633] flex flex-col">
                <PageBackgroundPattern />

                <Navbar
                    activeSection={activeSection}
                    onNavigate={handleNavigate}
                    adminAuthenticated={adminAuthenticated}
                />

                {/* Spacer atas setinggi header fixed (36px top bar + 72px navbar) agar nol layout shift */}
                <main className="relative z-10 flex-1 pt-[100px] pb-28 sm:pt-[108px] md:pb-0">
                    <HeroSection onExploreCatalog={() => handleNavigate('katalog-pertama')} />

                    <TrustHighlightsBar />

                    <CatalogSection
                        selectedCategory={selectedCategory}
                        onSelectCategory={setSelectedCategory}
                    />

                    <OrderAndFaqSection onNavigate={handleNavigate} />
                </main>

                {/* Tombol Kembali ke Atas (fade setelah scroll > 600px) */}
                <AnimatePresence>
                    {showBackToTop && (
                        <motion.button
                            type="button"
                            onClick={handleBackToTop}
                            aria-label="Kembali ke atas"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 12 }}
                            transition={{ duration: 0.25, ease: DSM_EASE }}
                            className="dsm-btn-secondary fixed bottom-6 right-5 sm:right-8 z-40 w-11 h-11 rounded-full bg-white/95 backdrop-blur-md border border-slate-200 text-[#081633] shadow-lg shadow-[#081633]/10 flex items-center justify-center cursor-pointer"
                        >
                            <ArrowUp className="w-4 h-4 stroke-[2.2]" />
                        </motion.button>
                    )}
                </AnimatePresence>
            </div>
        </MotionConfig>
    );
}
