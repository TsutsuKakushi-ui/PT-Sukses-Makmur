import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Croissant, Layers, Package, Sparkles } from 'lucide-react';
import { CATEGORY_HIGHLIGHTS } from '../constants/dsm';

const CATEGORY_ICONS = {
    'Kemasan Plastik': Package,
    'Kemasan Kertas': Layers,
    'Bahan Roti': Croissant,
};

export default function Hero3DShowcase({ onSelectCategory }) {
    const canvasHostRef = useRef(null);

    useEffect(() => {
        const container = canvasHostRef.current;
        if (!container) {
            return undefined;
        }

        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let renderer;
        let rafId = 0;

        try {
            renderer = new THREE.WebGLRenderer({
                alpha: true,
                antialias: true,
                powerPreference: 'high-performance',
            });
        } catch {
            return undefined;
        }

        const width = container.clientWidth || 420;
        const height = container.clientHeight || 300;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        renderer.setSize(width, height);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.1;
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
        camera.position.set(0, 0.35, 6.2);

        // Studio lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 1.35);
        scene.add(ambientLight);

        const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
        keyLight.position.set(4, 6, 5);
        scene.add(keyLight);

        const blueRimLight = new THREE.PointLight(0x2563eb, 4.5, 16);
        blueRimLight.position.set(-3.5, 2.2, 3);
        scene.add(blueRimLight);

        const warmBakeLight = new THREE.PointLight(0xf59e0b, 3.2, 14);
        warmBakeLight.position.set(3.2, -1.8, 2.5);
        scene.add(warmBakeLight);

        // Main 3D Cluster representing DSM's 3 pillars
        const clusterGroup = new THREE.Group();
        scene.add(clusterGroup);

        const disposables = [];

        // 1. Center-left: Kemasan Kertas (Kraft / Ivory Packaging Box + crisp edge lines)
        const boxGeo = new THREE.BoxGeometry(1.55, 1.15, 1.35);
        const boxMat = new THREE.MeshStandardMaterial({
            color: 0xe6c39c,
            roughness: 0.45,
            metalness: 0.05,
        });
        const boxMesh = new THREE.Mesh(boxGeo, boxMat);
        boxMesh.position.set(-0.55, -0.15, 0.15);
        boxMesh.rotation.set(0.18, -0.45, 0.06);

        const boxEdgesGeo = new THREE.EdgesGeometry(boxGeo);
        const boxEdgesMat = new THREE.LineBasicMaterial({
            color: 0xb45309,
            transparent: true,
            opacity: 0.35,
        });
        const boxEdges = new THREE.LineSegments(boxEdgesGeo, boxEdgesMat);
        boxMesh.add(boxEdges);
        clusterGroup.add(boxMesh);
        disposables.push(boxGeo, boxMat, boxEdgesGeo, boxEdgesMat);

        // 2. Top-right: Kemasan Plastik (Translucent Royal-Blue Food-Grade Cup / Container)
        const cupGeo = new THREE.CylinderGeometry(0.58, 0.42, 1.35, 36);
        const cupMat = new THREE.MeshPhysicalMaterial({
            color: 0x60a5fa,
            roughness: 0.14,
            metalness: 0.05,
            transmission: 0.45,
            transparent: true,
            opacity: 0.84,
            clearcoat: 0.8,
        });
        const cupMesh = new THREE.Mesh(cupGeo, cupMat);
        cupMesh.position.set(0.95, 0.42, 0.35);
        cupMesh.rotation.set(0.22, 0.25, -0.18);

        const lidGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.1, 36);
        const lidMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.2,
            metalness: 0.1,
        });
        const lidMesh = new THREE.Mesh(lidGeo, lidMat);
        lidMesh.position.y = 0.72;
        cupMesh.add(lidMesh);

        clusterGroup.add(cupMesh);
        disposables.push(cupGeo, cupMat, lidGeo, lidMat);

        // 3. Bottom-right / Orbit: Bahan Roti (Golden Bakery Torus / Ring + Accent Sphere)
        const pastryGeo = new THREE.TorusGeometry(0.46, 0.19, 24, 48);
        const pastryMat = new THREE.MeshStandardMaterial({
            color: 0xf59e0b,
            roughness: 0.35,
            metalness: 0.12,
        });
        const pastryMesh = new THREE.Mesh(pastryGeo, pastryMat);
        pastryMesh.position.set(0.75, -0.78, 0.65);
        pastryMesh.rotation.set(0.65, -0.3, 0.25);
        clusterGroup.add(pastryMesh);
        disposables.push(pastryGeo, pastryMat);

        // Subtle orbital ring framing the 3 pillars
        const orbitGeo = new THREE.TorusGeometry(2.05, 0.014, 12, 96);
        const orbitMat = new THREE.MeshBasicMaterial({
            color: 0x2563eb,
            transparent: true,
            opacity: 0.22,
        });
        const orbitMesh = new THREE.Mesh(orbitGeo, orbitMat);
        orbitMesh.rotation.set(1.25, 0.35, 0.1);
        clusterGroup.add(orbitMesh);
        disposables.push(orbitGeo, orbitMat);

        // Floating micro-particles around cluster
        const particleCount = 36;
        const positions = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount; i++) {
            const angle = (i / particleCount) * Math.PI * 2;
            const radius = 1.9 + (i % 4) * 0.32;
            positions[i * 3] = Math.cos(angle) * radius;
            positions[i * 3 + 1] = Math.sin(angle * 1.5) * 1.1;
            positions[i * 3 + 2] = Math.sin(angle) * 0.9;
        }
        const particleGeo = new THREE.BufferGeometry();
        particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const particleMat = new THREE.PointsMaterial({
            color: 0x2563eb,
            size: 0.055,
            transparent: true,
            opacity: 0.45,
        });
        const particles = new THREE.Points(particleGeo, particleMat);
        clusterGroup.add(particles);
        disposables.push(particleGeo, particleMat);

        const pointer = { x: 0, y: 0 };
        const handlePointerMove = (event) => {
            const rect = container.getBoundingClientRect();
            if (!rect.width || !rect.height) {
                return;
            }
            pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
            pointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
        };

        const handlePointerLeave = () => {
            pointer.x = 0;
            pointer.y = 0;
        };

        const handleResize = () => {
            if (!container) {
                return;
            }
            const w = container.clientWidth || 1;
            const h = container.clientHeight || 1;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        };

        const resizeObserver = new ResizeObserver(handleResize);
        resizeObserver.observe(container);
        container.addEventListener('pointermove', handlePointerMove, { passive: true });
        container.addEventListener('pointerleave', handlePointerLeave);

        const clock = new THREE.Clock();
        const animate = () => {
            const elapsed = clock.getElapsedTime();

            if (!prefersReducedMotion) {
                const targetRotY = pointer.x * 0.45 + Math.sin(elapsed * 0.45) * 0.16;
                const targetRotX = pointer.y * 0.25 + Math.cos(elapsed * 0.35) * 0.08;
                clusterGroup.rotation.y += (targetRotY - clusterGroup.rotation.y) * 0.06;
                clusterGroup.rotation.x += (targetRotX - clusterGroup.rotation.x) * 0.06;

                boxMesh.position.y = -0.15 + Math.sin(elapsed * 1.1) * 0.08;
                cupMesh.position.y = 0.42 + Math.cos(elapsed * 1.3) * 0.09;
                pastryMesh.position.y = -0.78 + Math.sin(elapsed * 1.5 + 1.2) * 0.07;
                pastryMesh.rotation.z += 0.008;
                orbitMesh.rotation.z += 0.003;
                particles.rotation.y -= 0.002;
            }

            renderer.render(scene, camera);
            rafId = requestAnimationFrame(animate);
        };
        animate();

        return () => {
            cancelAnimationFrame(rafId);
            resizeObserver.disconnect();
            container.removeEventListener('pointermove', handlePointerMove);
            container.removeEventListener('pointerleave', handlePointerLeave);
            disposables.forEach((item) => item.dispose?.());
            renderer.dispose();
            if (renderer.domElement && renderer.domElement.parentNode === container) {
                container.removeChild(renderer.domElement);
            }
        };
    }, []);

    return (
        <div className="hero-showcase-card relative rounded-3xl bg-white/75 backdrop-blur-xl border border-white/90 shadow-[0_28px_70px_-24px_rgba(8,22,51,0.2)] p-4 sm:p-5 overflow-hidden">
            {/* Top Header Chip */}
            <div className="flex items-center justify-between gap-2 px-1 pb-2">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>3 Lini Produk Utama</span>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB] text-[11px] font-semibold border border-blue-100">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-pulse" />
                    3D Interactive
                </span>
            </div>

            {/* Three.js Interactive Canvas */}
            <div
                ref={canvasHostRef}
                className="relative w-full h-[250px] sm:h-[290px] rounded-2xl bg-gradient-to-br from-[#F8FAFC] via-[#EFF6FF] to-[#E2EEFF] border border-slate-200/70 cursor-grab active:cursor-grabbing overflow-hidden"
            >
                <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-medium text-slate-500">
                    <span className="px-2.5 py-1 rounded-lg bg-white/85 backdrop-blur-sm border border-slate-200/70 shadow-2xs">
                        Geser kursor untuk memutar preview 3D
                    </span>
                    <span className="hidden sm:inline-flex px-2.5 py-1 rounded-lg bg-[#081633]/90 text-white font-semibold">
                        Stok Ready Grosir
                    </span>
                </div>
            </div>

            {/* Quick Category Filter Cards */}
            <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {CATEGORY_HIGHLIGHTS.map((category) => {
                    const Icon = CATEGORY_ICONS[category.name] || Package;
                    return (
                        <button
                            key={category.name}
                            type="button"
                            onClick={() => onSelectCategory?.(category.name)}
                            className="group text-left rounded-2xl bg-white hover:bg-blue-50/60 border border-slate-200/90 hover:border-blue-300 p-3 transition-all duration-150 shadow-2xs hover:shadow-sm cursor-pointer"
                        >
                            <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                                    <Icon className="w-4 h-4" />
                                </div>
                                <div className="min-w-0">
                                    <div className="text-xs font-bold text-[#081633] truncate">
                                        {category.name}
                                    </div>
                                    <div className="text-[11px] text-slate-500 truncate">
                                        {category.tagline}
                                    </div>
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
