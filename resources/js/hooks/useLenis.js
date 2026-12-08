import { useCallback, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useLenis() {
    const lenisRef = useRef(null);

    useEffect(() => {
        const prefersReducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (prefersReducedMotion) {
            return undefined;
        }

        const lenis = new Lenis({
            duration: 1.15,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            wheelMultiplier: 0.95,
            touchMultiplier: 1.5,
        });

        lenisRef.current = lenis;

        // Sinkronkan setiap update scroll Lenis ke GSAP ScrollTrigger
        const onLenisScroll = () => {
            ScrollTrigger.update();
        };
        lenis.on('scroll', onLenisScroll);

        // Gunakan satu clock RAF melalui gsap.ticker agar Lenis & ScrollTrigger sinkron
        const onTick = (time) => {
            lenis.raf(time * 1000);
        };
        gsap.ticker.add(onTick);
        gsap.ticker.lagSmoothing(0);

        return () => {
            gsap.ticker.remove(onTick);
            lenis.off('scroll', onLenisScroll);
            lenis.destroy();
            lenisRef.current = null;
        };
    }, []);

    const scrollToSection = useCallback((sectionId) => {
        const target = document.getElementById(sectionId);
        if (!target) {
            return;
        }

        if (lenisRef.current) {
            lenisRef.current.scrollTo(target, {
                offset: -88,
                duration: 1.0,
            });
        } else {
            const top = target.getBoundingClientRect().top + window.scrollY - 88;
            window.scrollTo({ top, behavior: 'smooth' });
        }
    }, []);

    return { scrollToSection };
}
