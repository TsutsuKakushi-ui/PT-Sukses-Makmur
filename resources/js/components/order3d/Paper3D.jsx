import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
    PAPER_CONFIG,
    PHASE_TIMINGS,
    PIN_CONFIG,
    easePower2Out,
    rangeProgress,
} from './constants';

/**
 * Menggambar kertas buku putih-gading bergaris tipis, lubang binder,
 * dan tulisan "Proses Pemesanan Tanpa Ribet" langsung pada tekstur 3D.
 */
function paintNoteCardCanvas(canvas) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#FEFDF9';
    ctx.fillRect(0, 0, w, h);

    // Garis horizontal biru tipis buku tulis
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
    ctx.lineWidth = 2;
    for (let y = 46; y < h; y += 38) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
    }

    // Garis margin merah tipis di sebelah kiri
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.4)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(132, 0);
    ctx.lineTo(132, h);
    ctx.stroke();

    // 3 lubang binder kecil di tepi kiri
    [60, 140, 220].forEach((hy) => {
        ctx.beginPath();
        ctx.arc(62, hy, 13, 0, Math.PI * 2);
        ctx.fillStyle = '#CBD5E1';
        ctx.fill();
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.35)';
        ctx.lineWidth = 2;
        ctx.stroke();
    });

    // Tulisan "Proses Pemesanan Tanpa Ribet" tegas & jelas di atas kertas
    const label = 'Proses Pemesanan Tanpa Ribet';
    const textStartX = 166;
    const maxTextWidth = w - textStartX - 36;
    ctx.fillStyle = '#1D4ED8';
    ctx.font = "700 88px 'Caveat', 'Plus Jakarta Sans', sans-serif";
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    const measured = ctx.measureText(label).width;
    if (measured > maxTextWidth) {
        const scaledSize = Math.floor(88 * (maxTextWidth / measured));
        ctx.font = `700 ${scaledSize}px 'Caveat', 'Plus Jakarta Sans', sans-serif`;
    }
    ctx.fillText(label, textStartX, h * 0.52);

    // Garis tepi kertas tipis agar tegas terhadap latar biru muda
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);
}

export default function Paper3D({ progressRef, targetLayoutRef, isMobile }) {
    const groupRef = useRef(null);
    const meshRef = useRef(null);
    const materialRef = useRef(null);

    const [segX, segY] = isMobile ? PAPER_CONFIG.segmentsMobile : PAPER_CONFIG.segmentsDesktop;

    const { paperCanvas, paperTexture } = useMemo(() => {
        const canvas = document.createElement('canvas');
        canvas.width = 1280;
        canvas.height = 280;
        paintNoteCardCanvas(canvas);
        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 8;
        texture.needsUpdate = true;
        return { paperCanvas: canvas, paperTexture: texture };
    }, []);

    // Muat webfont Caveat secara eksplisit lalu gambar ulang tekstur agar tajam
    useEffect(() => {
        let active = true;
        if (document.fonts && document.fonts.load) {
            document.fonts
                .load("700 88px 'Caveat'")
                .then(() => {
                    if (!active) return;
                    paintNoteCardCanvas(paperCanvas);
                    paperTexture.needsUpdate = true;
                })
                .catch(() => {});
        }
        return () => {
            active = false;
        };
    }, [paperCanvas, paperTexture]);

    const { geometry, basePositions } = useMemo(() => {
        const geo = new THREE.PlaneGeometry(1, 1, segX, segY);
        const posAttr = geo.attributes.position;
        const base = new Float32Array(posAttr.array.length);
        base.set(posAttr.array);
        return { geometry: geo, basePositions: base };
    }, [segX, segY]);

    useEffect(() => {
        return () => {
            geometry.dispose();
            paperTexture.dispose();
            materialRef.current?.dispose();
        };
    }, [geometry, paperTexture]);

    useFrame(() => {
        const p = progressRef.current;
        const layout = targetLayoutRef.current;
        const group = groupRef.current;
        const mesh = meshRef.current;
        const mat = materialRef.current;
        if (!group || !mesh || !mat) {
            return;
        }

        const targetX = layout.x;
        const targetY = layout.y;
        const w = layout.width;
        const h = layout.height;

        // --- FASE 1 (0 - 0.45): Kertas melayang turun dengan sway teredam ---
        const f1Raw = rangeProgress(p, PHASE_TIMINGS.F1_START, PHASE_TIMINGS.F1_END);
        const f1 = easePower2Out(f1Raw);

        // --- FASE 2 (0.45 - 0.60): Settle & bounce lembut saat mendarat ---
        const f2 = rangeProgress(p, PHASE_TIMINGS.F2_START, PHASE_TIMINGS.F2_END);

        // --- FASE 4 (0.85 - 1.0): Dampak tancapan pin ---
        const f4 = rangeProgress(p, PHASE_TIMINGS.F4_START, PHASE_TIMINGS.F4_END);

        mat.opacity = Math.min(1, Math.max(0.05, f1Raw / 0.16));

        const swayDecay = Math.pow(1 - f1, PAPER_CONFIG.swayDamping);
        const swayX = Math.sin(f1Raw * PAPER_CONFIG.swayFreq) * PAPER_CONFIG.swayAmpX * swayDecay;

        const baseY = THREE.MathUtils.lerp(targetY + PAPER_CONFIG.startOffsetY, targetY, f1);
        const baseZ = THREE.MathUtils.lerp(PAPER_CONFIG.startZ, 0, f1);

        const settleBounce =
            f2 > 0 && f2 < 1
                ? Math.sin(f2 * Math.PI * 2.5) * PAPER_CONFIG.settleBounceAmp * (1 - f2)
                : 0;

        const impactVib =
            f4 > 0 ? Math.sin(f4 * Math.PI * 6) * 0.016 * Math.exp(-f4 * 5.5) : 0;

        group.position.set(targetX + swayX, baseY + settleBounce, baseZ + impactVib);
        mesh.scale.set(w, h, 1);

        const rotSwing = Math.sin(f1Raw * Math.PI * 2.2) * 0.14 * swayDecay;
        group.rotation.set(
            THREE.MathUtils.lerp(PAPER_CONFIG.startRotRad[0], PAPER_CONFIG.endRotRad[0], f1) +
                rotSwing * 0.6,
            THREE.MathUtils.lerp(PAPER_CONFIG.startRotRad[1], PAPER_CONFIG.endRotRad[1], f1) +
                rotSwing,
            THREE.MathUtils.lerp(PAPER_CONFIG.startRotRad[2], PAPER_CONFIG.endRotRad[2], f1) +
                rotSwing * 0.5
        );

        const posAttr = geometry.attributes.position;
        const arr = posAttr.array;
        const curlAmt = PAPER_CONFIG.cornerCurlStrength * (1 - f1) * (1 - f2 * 0.5);
        const impactEnv = f4 > 0 ? Math.min(1, f4 / 0.25) : 0;
        const rippleEnv = f4 > 0 ? Math.exp(-f4 * 3.8) : 0;
        const pinU = PIN_CONFIG.anchorOffsetXRatio;
        const pinV = PIN_CONFIG.anchorOffsetYRatio;

        for (let i = 0; i < arr.length; i += 3) {
            const bx = basePositions[i];
            const by = basePositions[i + 1];
            const nx = bx * 2;
            const ny = by * 2;

            const cornerCurl = curlAmt * (nx * ny * 0.65 + nx * nx * 0.35);

            let dentZ = 0;
            if (impactEnv > 0) {
                const dx = (bx - pinU) * w;
                const dy = (by - pinV) * h;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const r = PIN_CONFIG.dentRadius;
                const dent =
                    -PIN_CONFIG.dentStrength *
                    Math.exp(-(dist * dist) / (2 * r * r * 0.28)) *
                    impactEnv;
                const ripple =
                    PIN_CONFIG.rippleAmp *
                    Math.sin(dist * PIN_CONFIG.rippleFreq - f4 * 16) *
                    Math.exp(-dist * 2.1) *
                    rippleEnv;
                dentZ = dent + ripple;
            }

            arr[i] = bx;
            arr[i + 1] = by;
            arr[i + 2] = basePositions[i + 2] + cornerCurl + dentZ;
        }

        posAttr.needsUpdate = true;
        geometry.computeVertexNormals();
    });

    return (
        <group ref={groupRef}>
            <mesh ref={meshRef} geometry={geometry} castShadow receiveShadow>
                <meshPhysicalMaterial
                    ref={materialRef}
                    map={paperTexture}
                    emissiveMap={paperTexture}
                    emissive="#FFFFFF"
                    emissiveIntensity={0.35}
                    color="#FFFFFF"
                    roughness={0.85}
                    metalness={0.0}
                    sheen={0.2}
                    sheenRoughness={0.75}
                    sheenColor="#EFF6FF"
                    transparent
                    opacity={1}
                    side={THREE.DoubleSide}
                />
            </mesh>
        </group>
    );
}
