import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PHASE_TIMINGS, SCROLL_CONFIG } from './constants';

gsap.registerPlugin(ScrollTrigger);

/**
 * Menyambungkan GSAP ScrollTrigger + Lenis ke progressRef (0-1) secara mulus
 * tanpa pin yang menyembunyikan section saat user menggulir naik/turun.
 */
export function useOrderScrollSync(sectionRef, enabled) {
    const progressRef = useRef(enabled ? 0 : 1);
    const [isInView, setIsInView] = useState(false);

    useEffect(() => {
        const el = sectionRef.current;
        if (!enabled || !el) {
            progressRef.current = 1;
            setIsInView(false);
            return undefined;
        }

        // Pause WebGL hanya saat section benar-benar jauh di luar layar
        let io = null;
        if (typeof IntersectionObserver !== 'undefined') {
            io = new IntersectionObserver(
                ([entry]) => setIsInView(entry.isIntersecting),
                { rootMargin: '320px 0px 320px 0px' }
            );
            io.observe(el);
        } else {
            setIsInView(true);
        }

        const proxy = { progress: 0 };
        const tl = gsap.timeline({
            paused: true,
            onUpdate: () => {
                progressRef.current = proxy.progress;
            },
        });
        tl.addLabel('fase1_melayang', PHASE_TIMINGS.F1_START)
            .to(proxy, { progress: PHASE_TIMINGS.F1_END, duration: 0.45, ease: 'none' }, PHASE_TIMINGS.F1_START)
            .addLabel('fase2_settle', PHASE_TIMINGS.F2_START)
            .to(proxy, { progress: PHASE_TIMINGS.F2_END, duration: 0.15, ease: 'none' }, PHASE_TIMINGS.F2_START)
            .addLabel('fase3_pinTerbang', PHASE_TIMINGS.F3_START)
            .to(proxy, { progress: PHASE_TIMINGS.F3_END, duration: 0.25, ease: 'none' }, PHASE_TIMINGS.F3_START)
            .addLabel('fase4_pinMenancap', PHASE_TIMINGS.F4_START)
            .to(proxy, { progress: PHASE_TIMINGS.F4_END, duration: 0.15, ease: 'none' }, PHASE_TIMINGS.F4_START);

        const trigger = ScrollTrigger.create({
            trigger: el,
            start: SCROLL_CONFIG.start,
            end: SCROLL_CONFIG.end,
            scrub: SCROLL_CONFIG.scrub,
            animation: tl,
        });

        progressRef.current = proxy.progress;

        return () => {
            trigger.kill();
            tl.kill();
            io?.disconnect();
        };
    }, [sectionRef, enabled]);

    return { progressRef, isInView };
}
