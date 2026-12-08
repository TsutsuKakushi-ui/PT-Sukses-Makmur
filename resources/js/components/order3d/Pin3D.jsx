import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
    PHASE_TIMINGS,
    PIN_CONFIG,
    easePower3In,
    rangeProgress,
} from './constants';

export default function Pin3D({ progressRef, targetLayoutRef }) {
    const groupRef = useRef(null);
    const headMatRef = useRef(null);
    const needleMatRef = useRef(null);

    // Geometri prosedural pin: kepala bulat + leher + collar + jarum logam
    const geometries = useMemo(() => {
        const cap = new THREE.SphereGeometry(0.18, 28, 20);
        cap.scale(1, 1, 0.55);
        const neck = new THREE.CylinderGeometry(0.11, 0.14, 0.2, 24);
        neck.rotateX(Math.PI / 2);
        const collar = new THREE.CylinderGeometry(0.17, 0.16, 0.06, 24);
        collar.rotateX(Math.PI / 2);
        const needle = new THREE.ConeGeometry(0.024, 0.32, 16);
        needle.rotateX(-Math.PI / 2);
        return { cap, neck, collar, needle };
    }, []);

    useEffect(() => {
        return () => {
            Object.values(geometries).forEach((geo) => geo.dispose());
            headMatRef.current?.dispose();
            needleMatRef.current?.dispose();
        };
    }, [geometries]);

    useFrame(() => {
        const p = progressRef.current;
        const layout = targetLayoutRef.current;
        const group = groupRef.current;
        if (!group) {
            return;
        }

        if (p < PHASE_TIMINGS.F3_START) {
            group.visible = false;
            return;
        }
        group.visible = true;

        const targetX = layout.x + layout.width * PIN_CONFIG.anchorOffsetXRatio;
        const targetY = layout.y + layout.height * PIN_CONFIG.anchorOffsetYRatio;

        // --- FASE 3 (0.60 - 0.85): Pin terbang dari depan kamera menuju sudut kiri atas kertas ---
        const f3Raw = rangeProgress(p, PHASE_TIMINGS.F3_START, PHASE_TIMINGS.F3_END);
        const f3 = easePower3In(f3Raw);

        // --- FASE 4 (0.85 - 1.0): Jarum menancap masuk sepanjang sumbu Z ---
        const f4 = rangeProgress(p, PHASE_TIMINGS.F4_START, PHASE_TIMINGS.F4_END);
        const pierceT = Math.min(1, f4 / 0.45);

        const posX = THREE.MathUtils.lerp(PIN_CONFIG.startPos[0], targetX, f3);
        const posY = THREE.MathUtils.lerp(PIN_CONFIG.startPos[1], targetY, f3);
        const hoverZ = THREE.MathUtils.lerp(PIN_CONFIG.startPos[2], PIN_CONFIG.hoverOffsetZ, f3);
        const finalZ =
            f4 > 0
                ? THREE.MathUtils.lerp(PIN_CONFIG.hoverOffsetZ, PIN_CONFIG.pierceDepthZ, pierceT)
                : hoverZ;

        group.position.set(posX, posY, finalZ);

        // Scale mengecil dari dekat kamera ke ukuran proporsional dengan kertas
        const s = THREE.MathUtils.lerp(PIN_CONFIG.startScale, PIN_CONFIG.endScale, f3);
        group.scale.setScalar(s);

        // Rotasi meluruskan agar jarum tegak lurus ke kertas saat menghantam
        group.rotation.set(
            THREE.MathUtils.lerp(PIN_CONFIG.startRotRad[0], 0, f3),
            THREE.MathUtils.lerp(PIN_CONFIG.startRotRad[1], 0, f3),
            THREE.MathUtils.lerp(PIN_CONFIG.startRotRad[2], 0, f3)
        );
    });

    return (
        <group ref={groupRef} visible={false}>
            {/* Kepala pin biru mengkilap (clearcoat + metalness) */}
            <mesh geometry={geometries.cap} position={[0, 0, 0.25]} castShadow>
                <meshPhysicalMaterial
                    ref={headMatRef}
                    color="#2563EB"
                    roughness={0.14}
                    metalness={0.2}
                    clearcoat={1.0}
                    clearcoatRoughness={0.08}
                    envMapIntensity={1.35}
                />
            </mesh>
            <mesh geometry={geometries.neck} position={[0, 0, 0.14]} castShadow>
                <meshPhysicalMaterial
                    color="#1D4ED8"
                    roughness={0.18}
                    metalness={0.18}
                    clearcoat={0.9}
                    clearcoatRoughness={0.1}
                />
            </mesh>
            <mesh geometry={geometries.collar} position={[0, 0, 0.04]} castShadow>
                <meshPhysicalMaterial
                    color="#3B82F6"
                    roughness={0.15}
                    metalness={0.22}
                    clearcoat={1.0}
                />
            </mesh>
            {/* Jarum logam abu-abu menunjuk ke -Z */}
            <mesh geometry={geometries.needle} position={[0, 0, -0.14]} castShadow>
                <meshStandardMaterial
                    ref={needleMatRef}
                    color="#94A3B8"
                    metalness={0.88}
                    roughness={0.22}
                />
            </mesh>
        </group>
    );
}
