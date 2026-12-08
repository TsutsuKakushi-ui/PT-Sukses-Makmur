import { useEffect, useRef, useState } from 'react';

/**
 * Deteksi prefers-reduced-motion secara reaktif.
 */
export function usePrefersReducedMotion() {
    const [reduced, setReduced] = useState(() => {
        if (typeof window === 'undefined') {
            return false;
        }
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    });

    useEffect(() => {
        const media = window.matchMedia('(prefers-reduced-motion: reduce)');
        const onChange = (event) => setReduced(event.matches);
        media.addEventListener('change', onChange);
        return () => media.removeEventListener('change', onChange);
    }, []);

    return reduced;
}


export function useFinePointer() {
    const [isFine, setIsFine] = useState(() => {
        if (typeof window === 'undefined') {
            return false;
        }
        return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    });

    useEffect(() => {
        const media = window.matchMedia('(hover: hover) and (pointer: fine)');
        const onChange = (event) => setIsFine(event.matches);
        media.addEventListener('change', onChange);
        return () => media.removeEventListener('change', onChange);
    }, []);

    return isFine;
}


export function useRevealOnce(threshold = 0.15) {
    const ref = useRef(null);
    const [isVisible, setIsVisible] = useState(() => {
        if (typeof window === 'undefined') {
            return true;
        }
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    });

    useEffect(() => {
        if (isVisible || !ref.current) {
            return undefined;
        }
        if (typeof IntersectionObserver === 'undefined') {
            setIsVisible(true);
            return undefined;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.disconnect();
                }
            },
            { threshold }
        );

        observer.observe(ref.current);
        return () => observer.disconnect();
    }, [isVisible, threshold]);

    return { ref, isVisible };
}
