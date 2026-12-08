import React, { useEffect, useRef } from 'react';
import { Mesh, Program, Renderer, Triangle } from 'ogl';

const VERTEX_SHADER = `
    attribute vec2 position;
    attribute vec2 uv;
    varying vec2 vUv;

    void main() {
        vUv = uv;
        gl_Position = vec4(position, 0.0, 1.0);
    }
`;

const FRAGMENT_SHADER = `
    precision highp float;

    uniform float uTime;
    uniform vec2 uResolution;
    uniform vec2 uMouse;
    varying vec2 vUv;

    // Simple smooth value noise
    float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);

        return mix(
            mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
            u.y
        );
    }

    void main() {
        vec2 uv = vUv;
        float aspect = uResolution.x / max(uResolution.y, 1.0);
        vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

        vec2 mouseOffset = (uMouse - 0.5) * vec2(aspect, 1.0) * 0.25;
        float t = uTime * 0.18;

        float n1 = noise(p * 2.2 + vec2(t, -t * 0.7) + mouseOffset);
        float n2 = noise(p * 3.6 - vec2(t * 0.6, t * 0.9) - mouseOffset * 0.6);
        float wave = sin(p.x * 2.8 + n1 * 2.5 + t) * cos(p.y * 2.4 - n2 * 2.2);
        float flow = smoothstep(-0.6, 0.85, wave * 0.5 + 0.5 * n1);

        // Mouse proximity subtle glow
        float dist = length(p - (uMouse - 0.5) * vec2(aspect, 1.0));
        float spotlight = exp(-dist * 2.8) * 0.35;

        // Transparan di area kosong agar PageBackgroundPattern tetap jernih di bawahnya
        vec3 skyBlue = vec3(0.376, 0.647, 0.980);    // #60A5FA
        vec3 royalAccent = vec3(0.145, 0.388, 0.922); // #2563EB
        vec3 deepCobalt = vec3(0.114, 0.306, 0.847);  // #1D4ED8

        vec3 color = mix(skyBlue, royalAccent, flow);
        color = mix(color, deepCobalt, spotlight);
        float alpha = clamp(flow * 0.14 + n2 * 0.08 + spotlight * 0.22, 0.0, 0.28);

        gl_FragColor = vec4(color, alpha);
    }
`;

export default function HeroWebGLCanvas() {
    const containerRef = useRef(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) {
            return undefined;
        }

        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReducedMotion) {
            return undefined;
        }

        let renderer;
        let rafId = 0;

        try {
            renderer = new Renderer({
                alpha: true,
                antialias: true,
                dpr: Math.min(window.devicePixelRatio || 1, 1.5),
            });
        } catch {
            return undefined;
        }

        const { gl } = renderer;
        gl.canvas.style.width = '100%';
        gl.canvas.style.height = '100%';
        gl.canvas.style.display = 'block';
        container.appendChild(gl.canvas);

        const geometry = new Triangle(gl);
        const mouseTarget = { x: 0.68, y: 0.42 };
        const mouseCurrent = { x: 0.68, y: 0.42 };

        const program = new Program(gl, {
            vertex: VERTEX_SHADER,
            fragment: FRAGMENT_SHADER,
            uniforms: {
                uTime: { value: 0 },
                uResolution: { value: [container.clientWidth || 1, container.clientHeight || 1] },
                uMouse: { value: [mouseCurrent.x, mouseCurrent.y] },
            },
        });

        const mesh = new Mesh(gl, { geometry, program });

        const handleResize = () => {
            if (!container) {
                return;
            }
            const width = container.clientWidth || 1;
            const height = container.clientHeight || 1;
            renderer.setSize(width, height);
            program.uniforms.uResolution.value = [width, height];
        };

        const handlePointerMove = (event) => {
            const rect = container.getBoundingClientRect();
            if (!rect.width || !rect.height) {
                return;
            }
            mouseTarget.x = (event.clientX - rect.left) / rect.width;
            mouseTarget.y = 1.0 - (event.clientY - rect.top) / rect.height;
        };

        handleResize();
        const resizeObserver = new ResizeObserver(handleResize);
        resizeObserver.observe(container);
        window.addEventListener('pointermove', handlePointerMove, { passive: true });

        const startTime = performance.now();
        const renderLoop = (now) => {
            const elapsed = (now - startTime) * 0.001;
            mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.04;
            mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.04;

            program.uniforms.uTime.value = elapsed;
            program.uniforms.uMouse.value = [mouseCurrent.x, mouseCurrent.y];

            renderer.render({ scene: mesh });
            rafId = requestAnimationFrame(renderLoop);
        };
        rafId = requestAnimationFrame(renderLoop);

        return () => {
            cancelAnimationFrame(rafId);
            resizeObserver.disconnect();
            window.removeEventListener('pointermove', handlePointerMove);
            if (gl.canvas && gl.canvas.parentNode === container) {
                container.removeChild(gl.canvas);
            }
            gl.getExtension('WEBGL_lose_context')?.loseContext();
        };
    }, []);

    return (
        <div
            ref={containerRef}
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none opacity-80"
        />
    );
}
