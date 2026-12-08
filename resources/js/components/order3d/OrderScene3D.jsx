import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import Paper3D from './Paper3D';
import Pin3D from './Pin3D';
import { PAPER_CONFIG, PHASE_TIMINGS, PIN_CONFIG, rangeProgress } from './constants';

const CAM_Z = 7.2;
const CAM_FOV = 42;
const VIS_HEIGHT = 2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(CAM_FOV / 2));

/**
 * Menyelaraskan koordinat 3D kertas relatif terhadap wrapper Canvas lokal.
 */
function SceneRig({ progressRef, hostRef, anchorRef, targetLayoutRef, isMobile }) {
    const { camera, size } = useThree();

    useFrame(() => {
        if (hostRef?.current && anchorRef?.current && size.width > 0 && size.height > 0) {
            const hostRect = hostRef.current.getBoundingClientRect();
            const rect = anchorRef.current.getBoundingClientRect();
            const ndcX = ((rect.left + rect.width / 2 - hostRect.left) / size.width) * 2 - 1;
            const ndcY = -(((rect.top + rect.height / 2 - hostRect.top) / size.height) * 2 - 1);
            const visWidth = VIS_HEIGHT * (size.width / size.height);

            targetLayoutRef.current.x = ndcX * visWidth * 0.5;
            targetLayoutRef.current.y = ndcY * VIS_HEIGHT * 0.5;
            targetLayoutRef.current.width = (rect.width / size.height) * VIS_HEIGHT;
            targetLayoutRef.current.height = (rect.height / size.height) * VIS_HEIGHT;
        }

        if (isMobile) {
            camera.position.set(0, 0, CAM_Z);
            return;
        }
        const f4 = rangeProgress(progressRef.current, PHASE_TIMINGS.F4_START, PHASE_TIMINGS.F4_END);
        if (f4 > 0 && f4 < 0.6) {
            const decay = Math.exp(-f4 * 9);
            const sx = Math.sin(f4 * 46) * PIN_CONFIG.cameraShakeAmp * decay;
            const sy = Math.cos(f4 * 52) * PIN_CONFIG.cameraShakeAmp * 0.7 * decay;
            camera.position.set(sx, sy, CAM_Z);
        } else {
            camera.position.set(0, 0, CAM_Z);
        }
    });

    return null;
}

export function detectWebGLSupport() {
    if (typeof window === 'undefined') {
        return false;
    }
    try {
        const canvas = document.createElement('canvas');
        return Boolean(
            window.WebGLRenderingContext &&
                (canvas.getContext('webgl2') || canvas.getContext('webgl'))
        );
    } catch {
        return false;
    }
}

export default function OrderScene3D({ progressRef, anchorRef, isInView, reducedMotion }) {
    const hostRef = useRef(null);
    const [isMobile, setIsMobile] = useState(false);
    const targetLayoutRef = useRef({
        x: 0,
        y: 0.4,
        width: PAPER_CONFIG.desktopSize[0],
        height: PAPER_CONFIG.desktopSize[1],
    });

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile, { passive: true });
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    if (reducedMotion) {
        return null;
    }

    return (
        <div
            ref={hostRef}
            aria-hidden="true"
            className="pointer-events-none [&_*]:pointer-events-none absolute -top-52 inset-x-0 h-[520px] z-20"
        >
            <Canvas
                dpr={[1, 1.5]}
                shadows={!isMobile}
                frameloop={isInView ? 'always' : 'demand'}
                camera={{ position: [0, 0, CAM_Z], fov: CAM_FOV }}
                gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
                style={{ pointerEvents: 'none' }}
            >
                <SceneRig
                    progressRef={progressRef}
                    hostRef={hostRef}
                    anchorRef={anchorRef}
                    targetLayoutRef={targetLayoutRef}
                    isMobile={isMobile}
                />

                <Environment resolution={128} frames={1}>
                    <Lightformer
                        form="rect"
                        intensity={2.4}
                        color="#FFFFFF"
                        scale={[8, 4, 1]}
                        position={[0, 4, 4]}
                        rotation={[Math.PI / 4, 0, 0]}
                    />
                    <Lightformer
                        form="circle"
                        intensity={1.6}
                        color="#DBEAFE"
                        scale={4}
                        position={[-4, 2, 3]}
                    />
                    <Lightformer
                        form="ring"
                        intensity={1.2}
                        color="#93C5FD"
                        scale={3}
                        position={[4, -1, 3]}
                    />
                </Environment>

                <ambientLight intensity={0.95} color="#FFFFFF" />
                <hemisphereLight args={['#FFFFFF', '#E2E8F0', 0.65]} />
                <directionalLight
                    position={[-1.8, 3.2, 4.5]}
                    intensity={0.95}
                    castShadow={!isMobile}
                    shadow-mapSize={isMobile ? [512, 512] : [2048, 2048]}
                    shadow-camera-near={0.5}
                    shadow-camera-far={12}
                    shadow-camera-left={-3}
                    shadow-camera-right={3}
                    shadow-camera-top={3}
                    shadow-camera-bottom={-3}
                    shadow-bias={-0.0003}
                />

                <Paper3D
                    progressRef={progressRef}
                    targetLayoutRef={targetLayoutRef}
                    isMobile={isMobile}
                />
                <Pin3D
                    progressRef={progressRef}
                    targetLayoutRef={targetLayoutRef}
                />
            </Canvas>
        </div>
    );
}
