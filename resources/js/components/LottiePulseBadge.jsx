import React, { useEffect, useRef } from 'react';
import lottie from 'lottie-web';

const PULSE_BOX_ANIMATION = {
    v: '5.7.4',
    fr: 60,
    ip: 0,
    op: 120,
    w: 40,
    h: 40,
    nm: 'DSM Pulse',
    ddd: 0,
    assets: [],
    layers: [
        {
            ddd: 0,
            ind: 1,
            ty: 4,
            nm: 'Outer Ring',
            sr: 1,
            ks: {
                o: {
                    a: 1,
                    k: [
                        { t: 0, s: [65], e: [0] },
                        { t: 90, s: [0] },
                    ],
                },
                r: { a: 0, k: 0 },
                p: { a: 0, k: [20, 20, 0] },
                a: { a: 0, k: [0, 0, 0] },
                s: {
                    a: 1,
                    k: [
                        { t: 0, s: [45, 45, 100], e: [105, 105, 100] },
                        { t: 90, s: [105, 105, 100] },
                    ],
                },
            },
            ao: 0,
            shapes: [
                {
                    ty: 'gr',
                    it: [
                        {
                            ty: 'el',
                            p: { a: 0, k: [0, 0] },
                            s: { a: 0, k: [30, 30] },
                            nm: 'Ellipse',
                        },
                        {
                            ty: 'st',
                            c: { a: 0, k: [0.145, 0.388, 0.922, 1] },
                            o: { a: 0, k: 100 },
                            w: { a: 0, k: 2.5 },
                            nm: 'Stroke',
                        },
                        {
                            ty: 'tr',
                            p: { a: 0, k: [0, 0] },
                            a: { a: 0, k: [0, 0] },
                            s: { a: 0, k: [100, 100] },
                            r: { a: 0, k: 0 },
                            o: { a: 0, k: 100 },
                        },
                    ],
                    nm: 'Ring Group',
                },
            ],
            ip: 0,
            op: 120,
            st: 0,
        },
        {
            ddd: 0,
            ind: 2,
            ty: 4,
            nm: 'Core Cube',
            sr: 1,
            ks: {
                o: { a: 0, k: 100 },
                r: {
                    a: 1,
                    k: [
                        { t: 0, s: [0], e: [90] },
                        { t: 120, s: [90] },
                    ],
                },
                p: { a: 0, k: [20, 20, 0] },
                a: { a: 0, k: [0, 0, 0] },
                s: {
                    a: 1,
                    k: [
                        { t: 0, s: [90, 90, 100], e: [105, 105, 100] },
                        { t: 60, s: [105, 105, 100], e: [90, 90, 100] },
                        { t: 120, s: [90, 90, 100] },
                    ],
                },
            },
            ao: 0,
            shapes: [
                {
                    ty: 'gr',
                    it: [
                        {
                            ty: 'rc',
                            p: { a: 0, k: [0, 0] },
                            s: { a: 0, k: [12, 12] },
                            r: { a: 0, k: 3 },
                            nm: 'Rounded Box',
                        },
                        {
                            ty: 'fl',
                            c: { a: 0, k: [0.145, 0.388, 0.922, 1] },
                            o: { a: 0, k: 100 },
                            nm: 'Fill',
                        },
                        {
                            ty: 'tr',
                            p: { a: 0, k: [0, 0] },
                            a: { a: 0, k: [0, 0] },
                            s: { a: 0, k: [100, 100] },
                            r: { a: 0, k: 0 },
                            o: { a: 0, k: 100 },
                        },
                    ],
                    nm: 'Box Group',
                },
            ],
            ip: 0,
            op: 120,
            st: 0,
        },
    ],
};

export default function LottiePulseBadge({ className = 'w-6 h-6' }) {
    const containerRef = useRef(null);

    useEffect(() => {
        if (!containerRef.current) {
            return undefined;
        }

        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const anim = lottie.loadAnimation({
            container: containerRef.current,
            renderer: 'svg',
            loop: !prefersReducedMotion,
            autoplay: !prefersReducedMotion,
            animationData: PULSE_BOX_ANIMATION,
        });

        return () => {
            anim.destroy();
        };
    }, []);

    return <span ref={containerRef} aria-hidden="true" className={`inline-block shrink-0 ${className}`} />;
}
