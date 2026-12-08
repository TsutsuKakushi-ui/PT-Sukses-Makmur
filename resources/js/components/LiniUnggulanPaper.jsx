import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useIsPresent } from 'framer-motion';
import { usePrefersReducedMotion } from '../hooks/useMotionPreferences';

const ROTATING_FOCUS = ['Kemasan Kertas', 'Kemasan Plastik', 'Bahan Roti'];
const DSM_EASE = [0.22, 1, 0.36, 1];

// Pola garis buku tulis agar stub kiri (pin) dan lembar sobekan menyatu sempurna
const RULED_PAPER_BG =
    'repeating-linear-gradient(to bottom, transparent 0px, transparent 11px, rgba(148,163,184,0.22) 11px, rgba(148,163,184,0.22) 12px)';

// Tekstur serat halus kertas agar kertas terasa nyata
const PAPER_GRAIN_BG =
    'linear-gradient(135deg, rgba(255,255,255,0.65) 0%, rgba(248,250,252,0.18) 55%, rgba(226,232,240,0.16) 100%)';

// Tepi luar kanan lembar kertas (sedikit bergerigi alami)
const WHOLE_SHEET_CLIP =
    'polygon(0% 0%, 98.5% 0%, 100% 14%, 97.5% 29%, 100% 46%, 97.8% 63%, 100% 81%, 97.5% 100%, 0% 100%)';

const WHOLE_SHEET_SVG_BORDER =
    '0,0 98.5,0 100,14 97.5,29 100,46 97.8,63 100,81 97.5,100 0,100 0,0';

// Koordinat gigi sobekan tepat di x = 31px..36px (antara stub kiri & lembar kanan)
const TEAR_SEAM_POINTS = '34,0 32,8 35.5,16 31.5,25 35,34 32,43 36,52 31,61 34.5,70 32,79 35.5,88 31.5,95 33.5,100';
const TEAR_SEAM_SHEET_SVG_POINTS = '4,0 2,8 5.5,16 1.5,25 5,34 2,43 6,52 1,61 4.5,70 2,79 5.5,88 1.5,95 3.5,100';

// Stub kiri yang tetap tertancap pin setelah sobekan
const STUB_TEAR_CLIP =
    'polygon(0% 0%, 34px 0%, 32px 8%, 35.5px 16%, 31.5px 25%, 35px 34%, 32px 43%, 36px 52%, 31px 61%, 34.5px 70%, 32px 79%, 35.5px 88%, 31.5px 95%, 33.5px 100%, 0% 100%)';

// Lapisan stub kedua agar tumpukan kertas yang sudah sobek terlihat berlapis
const STUB_TEAR_CLIP_ALT =
    'polygon(0% 0%, 35.5px 0%, 33px 10%, 36.5px 20%, 32.5px 31%, 36px 41%, 33px 52%, 36.5px 63%, 32.5px 74%, 35.5px 84%, 33px 93%, 35px 100%, 0% 100%)';

// Bagian kanan yang sobek terlepas (tepi kiri saling mengunci persis dengan STUB_TEAR_CLIP)
const TORN_SHEET_CLIP =
    'polygon(34px 0%, 98.5% 0%, 100% 14%, 97.5% 29%, 100% 46%, 97.8% 63%, 100% 81%, 97.5% 100%, 33.5px 100%, 31.5px 95%, 35.5px 88%, 32px 79%, 34.5px 70%, 31px 61%, 36px 52%, 32px 43%, 35px 34%, 31.5px 25%, 35.5px 16%, 32px 8%)';

function BlueMarker({ isWriting, isVisible }) {
    return (
        <motion.svg
            aria-hidden="true"
            viewBox="0 0 32 32"
            animate={
                isVisible
                    ? isWriting
                        ? { opacity: 1, x: 0, y: -2, rotate: -5 }
                        : { opacity: 0.9, x: 0, y: 0, rotate: 0 }
                    : { opacity: 0, x: 5, y: -7, rotate: 9 }
            }
            transition={{ duration: 0.22, ease: DSM_EASE }}
            className="w-6 h-6 ml-1.5 shrink-0 pointer-events-none"
        >
            <path d="M21.5 3.5 L28.5 10.5 L12.5 26.5 L5.5 19.5 Z" fill="#0F172A" />
            <path d="M21.5 3.5 L28.5 10.5 L25.5 13.5 L18.5 6.5 Z" fill="#2563EB" />
            <path d="M12.5 26.5 L5.5 19.5 L4 26 L11 28 Z" fill="#3B82F6" />
            <path d="M4 26 L2.5 29.5 L6 28 Z" fill="#1E40AF" />
        </motion.svg>
    );
}

function SheetFace({
    visibleText,
    progress,
    isWriting,
    showMarker,
    showPerforation,
    isTornPiece = false,
}) {
    return (
        <div
            style={{
                backgroundImage: `${PAPER_GRAIN_BG}, ${RULED_PAPER_BG}`,
                clipPath: isTornPiece ? TORN_SHEET_CLIP : WHOLE_SHEET_CLIP,
            }}
            className={`relative w-full h-full flex items-center pl-[46px] pr-9 py-2.5 bg-[#FEFDF9] ${
                isTornPiece ? '' : 'rounded-l-md'
            }`}
        >
            {/* Garis tepi halus kertas agar kontras dengan latar halaman */}
            {!isTornPiece && (
                <svg
                    aria-hidden="true"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                >
                    <polyline
                        points={WHOLE_SHEET_SVG_BORDER}
                        fill="none"
                        stroke="rgba(148, 163, 184, 0.36)"
                        strokeWidth="1"
                        vectorEffect="non-scaling-stroke"
                    />
                </svg>
            )}
            {/* 4 lubang binder di tepi kiri (terlihat pada lembar utuh sebelum sobek) */}
            {!isTornPiece && (
                <div
                    aria-hidden="true"
                    className="absolute left-2 inset-y-1.5 flex flex-col justify-between pointer-events-none"
                >
                    {[0, 1, 2, 3].map((hole) => (
                        <span
                            key={hole}
                            className="w-2 h-2 rounded-full bg-slate-200/90 shadow-[inset_0_1px_2px_rgba(8,22,51,0.25)]"
                        />
                    ))}
                </div>
            )}

            {/* Garis margin merah tipis di sebelah kanan lubang binder */}
            {!isTornPiece && (
                <span
                    aria-hidden="true"
                    className="absolute left-6 inset-y-0 w-[1px] bg-rose-300/45 pointer-events-none"
                />
            )}

            {/* Garis perforasi halus di tepi kiri tempat kertas akan sobek */}
            {showPerforation && !isTornPiece && (
                <span
                    aria-hidden="true"
                    className="absolute left-[33px] inset-y-1 w-[1px] border-l border-dotted border-slate-300/75 pointer-events-none"
                />
            )}

            {/* Aksen serat kertas terang di sisi kiri lembar yang sobek */}
            {isTornPiece && (
                <svg
                    aria-hidden="true"
                    viewBox="0 0 10 100"
                    preserveAspectRatio="none"
                    className="absolute left-[30px] inset-y-0 w-[10px] h-full pointer-events-none z-10"
                >
                    <polyline
                        points={TEAR_SEAM_SHEET_SVG_POINTS}
                        fill="none"
                        stroke="rgba(148, 163, 184, 0.32)"
                        strokeWidth="1.6"
                        vectorEffect="non-scaling-stroke"
                    />
                    <polyline
                        points={TEAR_SEAM_SHEET_SVG_POINTS}
                        fill="none"
                        stroke="rgba(255, 255, 255, 0.92)"
                        strokeWidth="1"
                        vectorEffect="non-scaling-stroke"
                    />
                </svg>
            )}

            {/* Area tulisan tangan + sizer tersembunyi agar ukuran kertas selalu stabil */}
            <div className="relative inline-grid items-center">
                <span
                    aria-hidden="true"
                    className="invisible col-start-1 row-start-1 text-xl sm:text-2xl font-bold leading-none tracking-wide pr-8 whitespace-nowrap"
                    style={{ fontFamily: "'Caveat', cursive" }}
                >
                    Kemasan Plastik
                </span>

                <div className="col-start-1 row-start-1 inline-flex items-center whitespace-nowrap">
                    <span
                        className="relative inline-block text-xl sm:text-2xl font-bold text-[#2563EB] leading-none tracking-wide"
                        style={{ fontFamily: "'Caveat', cursive" }}
                    >
                        <span className="inline-block min-h-[1em]">
                            {visibleText || '\u00A0'}
                        </span>
                        <span
                            aria-hidden="true"
                            className="block h-[2.5px] mt-0.5 bg-[#2563EB] rounded-full origin-left transition-transform duration-75 ease-out"
                            style={{ transform: `scaleX(${progress})` }}
                        />
                    </span>

                    {showMarker !== null && (
                        <BlueMarker isWriting={isWriting} isVisible={showMarker} />
                    )}
                </div>
            </div>
        </div>
    );
}

function PaperSheet({
    word,
    charCount,
    isWriting,
    showMarker,
    showPerforation,
    reducedMotion,
}) {
    const isPresent = useIsPresent();
    const isExiting = !isPresent && !reducedMotion;

    const effectiveCount = isExiting ? word.length : charCount;
    const visibleText = reducedMotion ? word : word.slice(0, effectiveCount);
    const progress = word.length > 0 ? visibleText.length / word.length : 1;

    return (
        <motion.div
            initial={false}
            animate={{ opacity: 1 }}
            exit={{
                x: 118,
                y: 52,
                rotateZ: 15,
                opacity: 0,
                transition: {
                    x: { duration: 0.86, delay: 0.14, ease: [0.36, 0.04, 0.58, 0.92] },
                    y: { duration: 0.86, delay: 0.14, ease: [0.42, 0.02, 0.65, 0.95] },
                    rotateZ: { duration: 0.86, delay: 0.14, ease: [0.32, 0.08, 0.48, 1] },
                    opacity: { duration: 0.38, delay: 0.6, ease: 'easeIn' },
                },
            }}
            style={{
                transformOrigin: 'center center',
                filter: isExiting
                    ? 'drop-shadow(0 18px 24px rgba(8, 22, 51, 0.2))'
                    : 'drop-shadow(0 8px 14px rgba(8, 22, 51, 0.14))',
            }}
            className={`absolute inset-0 ${
                isExiting ? 'z-20 pointer-events-none' : 'z-10'
            } will-change-transform`}
        >
            {/* Wrapper B: lengkungan 3D lembut saat kertas terkelupas dari tumpukan */}
            <motion.div
                initial={false}
                animate={{ rotateY: 0, rotateX: 0, scale: 1 }}
                exit={{
                    rotateY: -22,
                    rotateX: 11,
                    scale: 0.96,
                    transition: {
                        duration: 0.88,
                        delay: 0.04,
                        ease: [0.22, 0.61, 0.36, 1],
                    },
                }}
                style={{
                    transformOrigin: '33px 50%',
                    transformStyle: 'preserve-3d',
                }}
                className="relative w-full h-full will-change-transform"
            >
                {/* Wrapper A: engsel sobekan dari atas ke bawah di sepanjang garis tepi kiri */}
                <motion.div
                    initial={false}
                    animate={{ rotateZ: 0 }}
                    exit={{
                        rotateZ: 6.8,
                        transition: {
                            duration: 0.42,
                            ease: [0.33, 0, 0.24, 1],
                        },
                    }}
                    style={{ transformOrigin: '33px 94%' }}
                    className="relative w-full h-full will-change-transform"
                >
                    <SheetFace
                        visibleText={visibleText}
                        progress={progress}
                        isWriting={isWriting && !isExiting}
                        showMarker={reducedMotion ? null : showMarker && !isExiting}
                        showPerforation={showPerforation}
                        isTornPiece={isExiting}
                    />

                    {/* Bayangan lengkungan kertas saat mulai terkelupas */}
                    {isExiting && (
                        <motion.span
                            aria-hidden="true"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.45, ease: 'easeOut' }}
                            className="absolute inset-0 pointer-events-none"
                            style={{
                                clipPath: TORN_SHEET_CLIP,
                                background:
                                    'linear-gradient(105deg, rgba(15,23,42,0.08) 12%, rgba(255,255,255,0.28) 42%, rgba(15,23,42,0.06) 85%)',
                            }}
                        />
                    )}
                </motion.div>
            </motion.div>
        </motion.div>
    );
}

export default function LiniUnggulanPaper() {
    const reducedMotion = usePrefersReducedMotion();
    const [sheetId, setSheetId] = useState(0);
    const [charCount, setCharCount] = useState(
        reducedMotion ? ROTATING_FOCUS[0].length : 0
    );
    // phase: 'writing' -> 'holding'
    const [phase, setPhase] = useState(reducedMotion ? 'holding' : 'writing');
    const [tearCount, setTearCount] = useState(0);

    const focusIndex = sheetId % ROTATING_FOCUS.length;
    const currentWord = ROTATING_FOCUS[focusIndex];

    useEffect(() => {
        if (reducedMotion) {
            setCharCount(currentWord.length);
            setPhase('holding');
            return undefined;
        }

        let timerId = null;

        const scheduleNext = () => {
            if (document.visibilityState !== 'visible') {
                return;
            }

            if (phase === 'writing') {
                if (charCount < currentWord.length) {
                    // Lembar ke-2 dst. menunggu 360ms agar sobekan sebelumnya membuka tulisan baru
                    const settleDelay = sheetId > 0 && charCount === 0 ? 360 : 0;
                    const nextChar = currentWord[charCount];
                    const strokeDuration = nextChar === ' ' ? 34 : 46 + (charCount % 3) * 6;
                    timerId = setTimeout(() => {
                        setCharCount((prev) => prev + 1);
                    }, settleDelay + strokeDuration);
                } else {
                    setPhase('holding');
                }
            } else if (phase === 'holding') {
                // Jeda baca ~1,65 detik setelah selesai ditulis, lalu kertas sobek mulus
                timerId = setTimeout(() => {
                    setTearCount((prev) => prev + 1);
                    setCharCount(0);
                    setSheetId((prev) => prev + 1);
                    setPhase('writing');
                }, 1650);
            }
        };

        scheduleNext();

        const handleVisibility = () => {
            if (document.visibilityState === 'visible') {
                scheduleNext();
            } else if (timerId) {
                clearTimeout(timerId);
            }
        };

        document.addEventListener('visibilitychange', handleVisibility);
        return () => {
            if (timerId) {
                clearTimeout(timerId);
            }
            document.removeEventListener('visibilitychange', handleVisibility);
        };
    }, [charCount, currentWord, phase, reducedMotion, sheetId]);

    const isWriting = !reducedMotion && phase === 'writing' && charCount < currentWord.length;
    const isFinished = !reducedMotion && phase === 'holding' && charCount >= currentWord.length;
    const showMarker = !reducedMotion && phase === 'writing' && (sheetId === 0 || charCount > 0);

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, delay: 0.38, ease: DSM_EASE }}
            className="mt-5 inline-flex max-w-full flex-wrap items-center gap-3.5 sm:gap-4"
        >
            {/* Pill label kiri */}
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#081633] bg-white/95 backdrop-blur-xs border border-slate-200/80 rounded-full px-3.5 py-1.5 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                <span className="text-slate-500 font-medium">Lini Unggulan:</span>
            </div>

            {/* Tumpukan Kertas Catatan + Stub Kiri yang Tetap Tertancap Pin */}
            <div className="relative inline-flex items-center -rotate-[1.8deg] select-none">
                <div
                    className="relative"
                    style={{ perspective: '900px', contain: 'layout' }}
                >
                    {/* Kerangka ukuran statis agar dimensi layout tidak pernah bergeser 1px pun */}
                    <div
                        aria-hidden="true"
                        className="invisible pointer-events-none flex items-center pl-[46px] pr-9 py-2.5"
                    >
                        <div className="inline-flex items-center whitespace-nowrap">
                            <span
                                className="relative inline-block text-xl sm:text-2xl font-bold leading-none tracking-wide"
                                style={{ fontFamily: "'Caveat', cursive" }}
                            >
                                <span className="inline-block">Kemasan Plastik</span>
                                <span className="block h-[2.5px] mt-0.5" />
                            </span>
                            <span className="w-6 h-6 ml-1.5 shrink-0" />
                        </div>
                    </div>

                    {/* Push-Pin Biru 3D (tetap tertancap di tepi kiri, ikut bergetar halus saat kertas ditarik sobek) */}
                    <motion.svg
                        key={`pin-${tearCount}`}
                        aria-hidden="true"
                        viewBox="0 0 36 36"
                        initial={false}
                        animate={
                            tearCount > 0 && !reducedMotion
                                ? { rotate: [0, 2.4, -0.8, 0], y: [0, 0.6, 0] }
                                : { rotate: 0, y: 0 }
                        }
                        transition={{ duration: 0.48, ease: DSM_EASE }}
                        style={{ transformOrigin: '18px 30px' }}
                        className="absolute -top-4 left-1.5 z-40 w-7 h-7 drop-shadow-[0_3px_4px_rgba(8,22,51,0.28)] pointer-events-none"
                    >
                        <ellipse cx="19" cy="31" rx="6" ry="2.2" fill="#081633" opacity="0.18" />
                        <path d="M17.5 21 L18.5 31" stroke="#64748B" strokeWidth="2.2" strokeLinecap="round" />
                        <path d="M10 17 C10 14, 26 14, 26 17 L24 21 C24 22.5, 12 22.5, 12 21 Z" fill="#1D4ED8" />
                        <ellipse cx="18" cy="14" rx="7.5" ry="3.2" fill="#2563EB" />
                        <path d="M13 7 L23 7 L21.5 14 L14.5 14 Z" fill="#2563EB" />
                        <ellipse cx="18" cy="7" rx="6.5" ry="3" fill="#3B82F6" />
                        <ellipse cx="16.5" cy="6.2" rx="2.8" ry="1.1" fill="#93C5FD" opacity="0.8" />
                    </motion.svg>

                    {/* Tumpukan kertas tipis di bawah agar terlihat nyata saat lembar atas sobek */}
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 translate-x-[3px] translate-y-[3px] rounded-l-md bg-[#F2F4F1] border border-slate-200/75 pointer-events-none"
                        style={{ clipPath: WHOLE_SHEET_CLIP }}
                    />
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 translate-x-[1.5px] translate-y-[1.5px] rounded-l-md bg-[#F7F8F5] border border-slate-200/80 pointer-events-none"
                        style={{ clipPath: WHOLE_SHEET_CLIP }}
                    />

                    {/* Tepi kiri yang tersisa & tetap tertancap pin setelah sobekan pertama */}
                    {tearCount >= 2 && (
                        <div
                            aria-hidden="true"
                            className="absolute left-0 inset-y-0 z-20 w-[38px] rounded-l-md bg-[#F4F5F1] border-y border-l border-slate-200/80 pointer-events-none"
                            style={{
                                backgroundImage: RULED_PAPER_BG,
                                clipPath: STUB_TEAR_CLIP_ALT,
                                filter: 'drop-shadow(1.5px 1px 1.5px rgba(8, 22, 51, 0.12))',
                            }}
                        />
                    )}

                    {tearCount >= 1 && (
                        <motion.div
                            key={`stub-${tearCount}`}
                            aria-hidden="true"
                            initial={false}
                            animate={
                                reducedMotion
                                    ? { rotate: 0, x: 0 }
                                    : { rotate: [0, 1.5, -0.45, 0], x: [0, 1.1, -0.25, 0] }
                            }
                            transition={{ duration: 0.5, ease: DSM_EASE }}
                            style={{
                                transformOrigin: '14px 12px',
                                filter: 'drop-shadow(2px 1px 2px rgba(8, 22, 51, 0.14))',
                            }}
                            className="absolute left-0 inset-y-0 z-30 w-[38px] pointer-events-none"
                        >
                            <div
                                className="relative w-full h-full rounded-l-md bg-[#FEFDF9] border-y border-l border-slate-200/85"
                                style={{
                                    backgroundImage: `${PAPER_GRAIN_BG}, ${RULED_PAPER_BG}`,
                                    clipPath: STUB_TEAR_CLIP,
                                }}
                            >
                                {/* 4 lubang binder di tepi kiri */}
                                <div className="absolute left-2 inset-y-1.5 flex flex-col justify-between">
                                    {[0, 1, 2, 3].map((hole) => (
                                        <span
                                            key={hole}
                                            className="w-2 h-2 rounded-full bg-slate-200/90 shadow-[inset_0_1px_2px_rgba(8,22,51,0.25)]"
                                        />
                                    ))}
                                </div>

                                {/* Garis margin merah tipis */}
                                <span className="absolute left-6 inset-y-0 w-[1px] bg-rose-300/45" />

                                {/* Sorotan serat sobekan kertas pada stub kiri */}
                                <svg
                                    viewBox="0 0 38 100"
                                    preserveAspectRatio="none"
                                    className="absolute inset-0 w-full h-full pointer-events-none"
                                >
                                    <polyline
                                        points={TEAR_SEAM_POINTS}
                                        fill="none"
                                        stroke="rgba(148, 163, 184, 0.28)"
                                        strokeWidth="1.5"
                                        vectorEffect="non-scaling-stroke"
                                    />
                                    <polyline
                                        points={TEAR_SEAM_POINTS}
                                        fill="none"
                                        stroke="rgba(255, 255, 255, 0.92)"
                                        strokeWidth="1"
                                        vectorEffect="non-scaling-stroke"
                                    />
                                </svg>
                            </div>
                        </motion.div>
                    )}

                    {/* Area lembar aktif + lembar yang sedang sobek keluar */}
                    <AnimatePresence initial={false}>
                        <PaperSheet
                            key={sheetId}
                            word={currentWord}
                            charCount={charCount}
                            isWriting={isWriting}
                            showMarker={showMarker}
                            showPerforation={tearCount === 0}
                            reducedMotion={reducedMotion}
                        />
                    </AnimatePresence>
                </div>

                {/* Garis percikan kecil saat kata selesai ditulis (absolute agar tidak menggeser layout) */}
                {!reducedMotion && (
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        className={`pointer-events-none absolute left-full top-1/2 -translate-y-1/2 w-5 h-5 ml-1.5 text-[#2563EB] transition-all duration-200 ${
                            isFinished ? 'opacity-90 scale-100' : 'opacity-0 scale-75'
                        }`}
                    >
                        <path
                            d="M4 7 L10 5 M5 12 L13 12 M4 17 L10 19"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                    </svg>
                )}
            </div>
        </motion.div>
    );
}
