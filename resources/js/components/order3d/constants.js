// ============================================================================
// KONSTANTA UTAMA ANIMASI 3D — Ubah nilai di sini untuk tuning tempo & intensitas
// ============================================================================

export const PHASE_TIMINGS = {
    // Fase 1: Kertas melayang turun dari atas (0 -> 0.45)
    F1_START: 0,
    F1_END: 0.45,
    // Fase 2: Kertas mendarat & settle (0.45 -> 0.60)
    F2_START: 0.45,
    F2_END: 0.6,
    // Fase 3: Pin terbang dari depan kamera (0.60 -> 0.85)
    F3_START: 0.6,
    F3_END: 0.85,
    // Fase 4: Pin menancap + dampak riak kertas (0.85 -> 1.0)
    F4_START: 0.85,
    F4_END: 1.0,
};

export const SCROLL_CONFIG = {
    start: 'top 92%',
    end: 'top 20%',
    scrub: 1.0,
};

const DEG2RAD = Math.PI / 180;

export const PAPER_CONFIG = {
    desktopSize: [2.6, 0.6],
    mobileSize: [2.2, 0.56],
    segmentsDesktop: [32, 16],
    segmentsMobile: [14, 10],
    // Posisi awal di area atas (datang dari section sebelumnya)
    startOffsetY: 3.1,
    startZ: -3.2,
    startRotRad: [35 * DEG2RAD, -25 * DEG2RAD, -12 * DEG2RAD],
    endRotRad: [0, 0, -0.018],
    swayAmpX: 0.82,
    swayFreq: Math.PI * 2.4,
    swayDamping: 1.5,
    cornerCurlStrength: 0.16,
    settleBounceAmp: 0.04,
};

export const PIN_CONFIG = {
    // Posisi awal sangat dekat kamera (z positif besar)
    startPos: [0.35, 1.35, 5.2],
    startRotRad: [-40 * DEG2RAD, 8 * DEG2RAD, 25 * DEG2RAD],
    startScale: 1.3,
    endScale: 0.34,
    // Titik tancap di tepi kiri atas kertas (di sebelah kiri margin merah agar tidak menutupi tulisan)
    anchorOffsetXRatio: -0.44,
    anchorOffsetYRatio: 0.22,
    hoverOffsetZ: 0.16,
    pierceDepthZ: 0.025,
    // Kekuatan dent & riak radial saat pin menancap
    dentStrength: 0.06,
    dentRadius: 0.42,
    rippleAmp: 0.02,
    rippleFreq: 18,
    cameraShakeAmp: 0.018,
};

export function rangeProgress(value, start, end) {
    if (value <= start) return 0;
    if (value >= end) return 1;
    return (value - start) / (end - start);
}

export function easePower2Out(t) {
    return 1 - (1 - t) * (1 - t);
}

export function easePower3In(t) {
    return t * t * t;
}
