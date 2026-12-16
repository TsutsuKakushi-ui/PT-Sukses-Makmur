import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import {
    ArrowRight,
    ChevronDown,
    Croissant,
    Eye,
    Layers,
    LayoutGrid,
    Loader2,
    MessageCircle,
    Package,
    RefreshCw,
    Search,
    SlidersHorizontal,
    Sparkles,
    Tag,
    X,
} from 'lucide-react';
import { buildProductWhatsappUrl } from '../constants/dsm';
import { usePrefersReducedMotion } from '../hooks/useMotionPreferences';

const DSM_EASE = [0.22, 1, 0.36, 1];
const INITIAL_VISIBLE_COUNT = 8;
const FALLBACK_CATEGORIES = ['Kemasan Plastik', 'Kemasan Kertas', 'Bahan Roti', 'Lainnya'];
const PATTERN_COLS = 5;
const PATTERN_ROWS = 3;
const PATTERN_ROTATIONS = [-10, 8, -6, 11, -8, 7, -11, 9, -7, 10, -9, 6, -8, 12, -5];

const CARD_TEMPOS = [
    { duration: 4.8, step: 0.14, baseDelay: 0.1 },
    { duration: 6.4, step: 0.19, baseDelay: 1.1 },
    { duration: 5.3, step: 0.16, baseDelay: 0.6 },
    { duration: 7.1, step: 0.21, baseDelay: 1.7 },
    { duration: 5.8, step: 0.17, baseDelay: 0.35 },
    { duration: 4.5, step: 0.13, baseDelay: 1.4 },
];

function ExpandableProductText({ text, children, as: Element = 'p', lines = 3, className = '', reducedMotion = false }) {
    const textRef = useRef(null);
    const measureRef = useRef(null);
    const [canExpand, setCanExpand] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const clampClass = lines === 2 ? 'line-clamp-2' : 'line-clamp-3';

    useEffect(() => {
        const element = textRef.current;
        const measureElement = measureRef.current;
        if (!element || !measureElement || expanded) return undefined;

        const measureOverflow = () => {
            setCanExpand(measureElement.scrollHeight > element.clientHeight + 1);
        };

        measureOverflow();
        if (typeof ResizeObserver === 'undefined') {
            window.addEventListener('resize', measureOverflow);
            return () => window.removeEventListener('resize', measureOverflow);
        }

        const observer = new ResizeObserver(measureOverflow);
        observer.observe(element);
        observer.observe(measureElement);
        return () => observer.disconnect();
    }, [expanded, text]);

    return (
        <div className="min-w-0">
            <motion.div
                layout="size"
                transition={{ layout: { duration: reducedMotion ? 0 : 0.32, ease: DSM_EASE } }}
                className="relative min-w-0"
            >
                <Element
                    ref={textRef}
                    className={`${className} min-w-0 break-words [overflow-wrap:anywhere] ${expanded ? '' : `${clampClass} xl:line-clamp-none`}`}
                >
                    {children ?? text}
                </Element>
                <div
                    ref={measureRef}
                    aria-hidden="true"
                    className={`${className} pointer-events-none invisible absolute inset-x-0 top-0 min-w-0 break-words [overflow-wrap:anywhere]`}
                >
                    {children ?? text}
                </div>
                <AnimatePresence initial={false}>
                    {canExpand && !expanded && (
                        <motion.div
                            aria-hidden="true"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: reducedMotion ? 0 : 0.2 }}
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-white via-white/85 to-transparent xl:hidden"
                        />
                    )}
                </AnimatePresence>
            </motion.div>
            {canExpand && (
                <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setExpanded((current) => !current)}
                    className="mt-1 inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[#2563EB] transition-colors hover:text-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 xl:hidden"
                >
                    {expanded ? 'Ringkas' : 'Lihat selengkapnya'}
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} />
                </button>
            )}
        </div>
    );
}

function PatternLineIcon({ variant }) {
    switch (variant % 5) {
        case 0:
            return (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 sm:w-7 sm:h-7">
                    <path d="M12 2.5 20.5 7.3v9.4L12 21.5l-8.5-4.8V7.3L12 2.5z" />
                    <path d="M12 21.5v-9.4" />
                    <path d="M20.5 7.3 12 12.1 3.5 7.3" />
                </svg>
            );
        case 1:
            return (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 sm:w-7 sm:h-7">
                    <path d="M6.5 8h11l-1.4 11.5a1.5 1.5 0 0 1-1.5 1.3H9.4a1.5 1.5 0 0 1-1.5-1.3L6.5 8z" />
                    <path d="M5 8h14" />
                    <path d="M9 8a3 3 0 0 1 6 0" />
                    <path d="M12 5V2.5l3-.8" />
                </svg>
            );
        case 2:
            return (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 sm:w-7 sm:h-7">
                    <path d="M5.5 8.5h13l1 11.5h-15l1-11.5z" />
                    <path d="M9 8.5V6.5a3 3 0 0 1 6 0v2" />
                </svg>
            );
        case 3:
            return (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 sm:w-7 sm:h-7">
                    <path d="M4.5 15.5c1.2-4.8 4.8-7.5 7.5-7.5s6.3 2.7 7.5 7.5c-2.2 1.2-5 1.7-7.5 1.7s-5.3-.5-7.5-1.7z" />
                    <path d="M9.5 8.5 8.7 16.8" />
                    <path d="M14.5 8.5l.8 8.3" />
                </svg>
            );
        default:
            return (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 sm:w-7 sm:h-7">
                    <rect x="3.5" y="6.5" width="17" height="3" rx="1" />
                    <path d="M5 9.5l1.1 7.8a1.5 1.5 0 0 0 1.5 1.3h8.8a1.5 1.5 0 0 0 1.5-1.3L19 9.5" />
                </svg>
            );
    }
}

function ProductPlaceholderPattern({ cardIndex }) {
    const tempo = CARD_TEMPOS[cardIndex % CARD_TEMPOS.length];
    const cells = [];
    for (let row = 0; row < PATTERN_ROWS; row += 1) {
        for (let col = 0; col < PATTERN_COLS; col += 1) {
            const idx = row * PATTERN_COLS + col;
           
            const diagStep = col + (PATTERN_ROWS - 1 - row);
            const delaySec = (tempo.baseDelay + diagStep * tempo.step).toFixed(2);
            const rotation = PATTERN_ROTATIONS[idx % PATTERN_ROTATIONS.length];

            cells.push(
                <div
                    key={idx}
                    className="relative flex items-center justify-center"
                >
                    {/* Halo cahaya biru yang berpendar di belakang garis ikon */}
                    <span
                        className="dsm-pattern-halo absolute w-11 h-11 rounded-full pointer-events-none"
                        style={{
                            animationDelay: `${delaySec}s`,
                            '--dsm-pattern-dur': `${tempo.duration}s`,
                        }}
                    />
                    <span
                        className="dsm-pattern-icon relative inline-flex items-center justify-center"
                        style={{
                            animationDelay: `${delaySec}s`,
                            '--dsm-pattern-dur': `${tempo.duration}s`,
                            '--dsm-icon-rot': `${rotation}deg`,
                        }}
                    >
                        <PatternLineIcon variant={idx + cardIndex} />
                    </span>
                </div>
            );
        }
    }

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid grid-cols-5 grid-rows-3 p-2.5 sm:p-3"
        >
            {cells}
        </div>
    );
}

function getCategoryVisual(category) {
    switch (category) {
        case 'Kemasan Plastik':
            return {
                Icon: Package,
                gradient: 'from-blue-50 via-sky-50 to-indigo-50',
                iconColor: 'text-blue-600',
                pill: 'bg-blue-50 text-blue-700 border-blue-200',
            };
        case 'Kemasan Kertas':
            return {
                Icon: Layers,
                gradient: 'from-amber-50 via-orange-50 to-yellow-50',
                iconColor: 'text-amber-600',
                pill: 'bg-amber-50 text-amber-800 border-amber-200',
            };
        case 'Bahan Roti':
            return {
                Icon: Croissant,
                gradient: 'from-emerald-50 via-teal-50 to-cyan-50',
                iconColor: 'text-emerald-600',
                pill: 'bg-emerald-50 text-emerald-800 border-emerald-200',
            };
        default:
            return {
                Icon: Package,
                gradient: 'from-slate-50 to-slate-100',
                iconColor: 'text-slate-600',
                pill: 'bg-slate-100 text-slate-700 border-slate-200',
            };
    }
}

function getProductImageUrl(image) {
    if (!image) {
        return null;
    }

    return image.startsWith('http') || image.startsWith('/') ? image : `/storage/${image}`;
}

export default function CatalogSection({ selectedCategory, onSelectCategory }) {
    const [products, setProducts] = useState([]);
    const [meta, setMeta] = useState({ total: 0, published_total: 0, category_counts: {} });
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [sort, setSort] = useState('featured');
    const [initialLoading, setInitialLoading] = useState(true);
    const [isFetching, setIsFetching] = useState(false);
    const [error, setError] = useState('');
    const [activeProduct, setActiveProduct] = useState(null);
    const [imagePreviewOpen, setImagePreviewOpen] = useState(false);
    const [modalOrigin, setModalOrigin] = useState({ x: 0, y: 24 });
    const [filterOpen, setFilterOpen] = useState(false);
    const [allCategoriesOpen, setAllCategoriesOpen] = useState(false);
    const [categoryScrollState, setCategoryScrollState] = useState({ start: false, end: false, overflows: false });
    const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);
    const categoryScrollerRef = useRef(null);
    const searchInputRef = useRef(null);
    const debounceTimerRef = useRef(null);
    const requestSeqRef = useRef(0);
    const abortControllerRef = useRef(null);
    const reducedMotion = usePrefersReducedMotion();
    const categoryTabs = useMemo(
        () => ['Semua', ...(meta.categories || FALLBACK_CATEGORIES)],
        [meta.categories]
    );
    const activeFilterCount = sort !== 'featured' ? 1 : 0;

    useEffect(() => {
        const scroller = categoryScrollerRef.current;
        if (!scroller) return undefined;

        const updateScrollState = () => {
            const maxScroll = scroller.scrollWidth - scroller.clientWidth;
            setCategoryScrollState({
                start: scroller.scrollLeft > 4,
                end: maxScroll - scroller.scrollLeft > 4,
                overflows: maxScroll > 6,
            });
        };

        updateScrollState();
        scroller.addEventListener('scroll', updateScrollState, { passive: true });
        let observer;
        if (typeof ResizeObserver !== 'undefined') {
            observer = new ResizeObserver(updateScrollState);
            observer.observe(scroller);
        }

        return () => {
            scroller.removeEventListener('scroll', updateScrollState);
            observer?.disconnect();
        };
    }, [categoryTabs]);

    useEffect(() => {
        const scroller = categoryScrollerRef.current;
        if (!scroller) return;

        const activeButton = Array.from(scroller.querySelectorAll('[data-category]')).find(
            (node) => node.getAttribute('data-category') === selectedCategory
        );
        activeButton?.scrollIntoView({
            behavior: reducedMotion ? 'auto' : 'smooth',
            block: 'nearest',
            inline: 'nearest',
        });
    }, [selectedCategory, reducedMotion, categoryTabs]);

    const openProductDetail = (product, event) => {
        if (event?.currentTarget && typeof window !== 'undefined') {
            const rect = event.currentTarget.getBoundingClientRect();
            const originX = rect.left + rect.width / 2 - window.innerWidth / 2;
            const originY = rect.top + rect.height / 2 - window.innerHeight / 2;
            setModalOrigin({
                x: Math.max(-240, Math.min(240, originX * 0.45)),
                y: Math.max(-220, Math.min(220, originY * 0.45)),
            });
        } else {
            setModalOrigin({ x: 0, y: 24 });
        }
        setImagePreviewOpen(false);
        setActiveProduct(product);
    };

    useEffect(() => {
        if (!activeProduct) {
            return undefined;
        }
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [activeProduct]);

    useEffect(() => {
        if (!activeProduct) {
            return undefined;
        }
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                if (imagePreviewOpen) {
                    setImagePreviewOpen(false);
                } else {
                    setActiveProduct(null);
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [activeProduct, imagePreviewOpen]);

    const fetchProducts = useCallback(async () => {
        abortControllerRef.current?.abort();
        const controller = new AbortController();
        abortControllerRef.current = controller;
        const requestId = ++requestSeqRef.current;

        setIsFetching(true);
        setError('');

        try {
            const params = { sort };
            if (debouncedSearch) {
                params.search = debouncedSearch;
            }
            if (selectedCategory && selectedCategory !== 'Semua') {
                params.category = selectedCategory;
            }

            const response = await axios.get('/api/products', {
                params,
                signal: controller.signal,
            });

            if (requestId === requestSeqRef.current) {
                setProducts(response.data?.data ?? []);
                setMeta(response.data?.meta ?? { total: 0, published_total: 0, category_counts: {} });
            }
        } catch (err) {
            if (axios.isCancel(err) || err?.code === 'ERR_CANCELED' || err?.name === 'AbortError') {
                return;
            }
            if (requestId === requestSeqRef.current) {
                setError('Gagal memuat katalog produk dari server. Silakan coba beberapa saat lagi.');
            }
        } finally {
            if (requestId === requestSeqRef.current) {
                setInitialLoading(false);
                setIsFetching(false);
            }
        }
    }, [debouncedSearch, selectedCategory, sort]);

    useEffect(() => {
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
            debounceTimerRef.current = null;
        }

        const trimmed = search.trim();
        if (trimmed === '') {
            setDebouncedSearch('');
            return undefined;
        }

        debounceTimerRef.current = setTimeout(() => {
            debounceTimerRef.current = null;
            setDebouncedSearch(trimmed);
        }, 220);

        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
                debounceTimerRef.current = null;
            }
        };
    }, [search]);

    useEffect(() => {
        fetchProducts();

        const refreshAfterAdminChange = (event) => {
            if (event.key === 'dsm-products-updated') {
                fetchProducts();
            }
        };

        window.addEventListener('storage', refreshAfterAdminChange);
        return () => {
            abortControllerRef.current?.abort();
            window.removeEventListener('storage', refreshAfterAdminChange);
        };
    }, [fetchProducts]);

    useEffect(() => {
        setVisibleCount(INITIAL_VISIBLE_COUNT);
    }, [debouncedSearch, selectedCategory, sort]);

    const clearSearch = () => {
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
            debounceTimerRef.current = null;
        }
        setSearch('');
        setDebouncedSearch('');
        searchInputRef.current?.focus();
    };

    const resetAllFilters = () => {
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
            debounceTimerRef.current = null;
        }
        setSort('featured');
        setSearch('');
        setDebouncedSearch('');
        onSelectCategory('Semua');
    };

    const handleSearchSubmit = (event) => {
        event.preventDefault();
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
            debounceTimerRef.current = null;
        }
        setDebouncedSearch(search.trim());
    };

    const featuredCount = useMemo(
        () => products.filter((item) => item.is_featured).length,
        [products]
    );

    const visibleProducts = useMemo(
        () => products.slice(0, visibleCount),
        [products, visibleCount]
    );
    const remainingCount = Math.max(products.length - visibleProducts.length, 0);

    return (
        <section
            id="katalog"
            className="relative py-12 sm:py-20 lg:py-24 bg-gradient-to-b from-[#EFF6FF]/65 via-[#F7FAFF]/85 to-[#EFF6FF]/55 border-t border-blue-100/80"
        >
            <LayoutGroup id="catalog-product-details">
            <div className="w-full px-3.5 sm:px-6 lg:px-10 xl:px-14 2xl:px-20">
                <div className="max-w-[1440px] mx-auto">
                    {/* Header */}
                    <motion.div
                        initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.48, ease: DSM_EASE }}
                        className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 mb-6 sm:mb-10"
                    >
                        <div>
                            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-[#2563EB] text-[11px] sm:text-xs font-semibold mb-2.5 sm:mb-3">
                                <Tag className="w-3.5 h-3.5" />
                                <span>Katalog Digital DSM</span>
                            </div>
                            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#081633]">
                                Katalog Produk Distributor
                            </h2>
                            <p className="mt-2 text-slate-600 max-w-2xl text-xs sm:text-base leading-relaxed">
                                Cari kemasan plastik, kemasan kertas, dan bahan roti sesuai kebutuhan usaha Anda.
                                Ketuk kartu produk untuk melihat detail atau konsultasi harga grosir via WhatsApp.
                            </p>
                        </div>

                        <div
                            aria-live="polite"
                            className="flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm text-slate-600 bg-gradient-to-r from-white/95 to-[#EFF6FF]/90 border border-blue-200/70 rounded-xl sm:rounded-2xl px-3.5 py-2 sm:px-4 sm:py-2.5 self-start lg:self-auto shadow-2xs"
                        >
                            {isFetching && !initialLoading ? (
                                <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#2563EB] shrink-0 animate-spin" />
                            ) : (
                                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#2563EB] shrink-0" />
                            )}
                            <span>
                                Menampilkan <strong className="text-[#081633]">{products.length}</strong> produk
                                {debouncedSearch ? (
                                    <>
                                        {' '}untuk “<strong className="text-[#081633]">{debouncedSearch}</strong>”
                                    </>
                                ) : featuredCount > 0 ? (
                                    ` (${featuredCount} unggulan)`
                                ) : (
                                    ''
                                )}
                            </span>
                        </div>
                    </motion.div>

                    {/* Filter & Search Toolbar (minimalis: ikon search memanjang saat klik/hover + popover filter rapi) */}
                    <motion.div
                        initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.46, delay: 0.06, ease: DSM_EASE }}
                        className="bg-white/90 backdrop-blur-md border border-blue-200/70 rounded-2xl p-2.5 sm:p-3.5 mb-5 sm:mb-7 shadow-[0_14px_34px_-24px_rgba(37,99,235,0.22)]"
                    >
                        <div className="flex flex-col gap-2.5">
                            <div className="flex items-center gap-2">
                                <form
                                    role="search"
                                    onSubmit={handleSearchSubmit}
                                    className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/90 px-3 transition focus-within:border-[#2563EB]/60 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#2563EB]/15 sm:h-11"
                                >
                                    {isFetching && !initialLoading ? (
                                        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#2563EB]" />
                                    ) : (
                                        <Search className="h-4 w-4 shrink-0 text-slate-400" />
                                    )}
                                    <input
                                        ref={searchInputRef}
                                        type="text"
                                        inputMode="search"
                                        enterKeyHint="search"
                                        autoComplete="off"
                                        value={search}
                                        onChange={(event) => setSearch(event.target.value)}
                                        onKeyDown={(event) => {
                                            if (event.key === 'Escape' && search) {
                                                event.preventDefault();
                                                event.stopPropagation();
                                                clearSearch();
                                            }
                                        }}
                                        placeholder="Cari nama produk, ukuran (750ml), atau istilah..."
                                        aria-label="Cari produk berdasarkan nama, ukuran, atau kebutuhan"
                                        className="h-full min-w-0 flex-1 bg-transparent text-xs text-[#081633] placeholder:text-slate-400 focus:outline-none sm:text-sm"
                                    />
                                    {search && (
                                        <button
                                            type="button"
                                            onClick={clearSearch}
                                            aria-label="Hapus pencarian"
                                            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                        </button>
                                    )}
                                </form>

                                <button
                                    type="button"
                                    onClick={() => setFilterOpen((prev) => !prev)}
                                    aria-expanded={filterOpen}
                                    aria-label="Filter dan urutkan produk"
                                    className={`relative inline-flex h-9 sm:h-10 items-center gap-1.5 rounded-xl border px-2.5 sm:px-3.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                                        filterOpen || activeFilterCount > 0
                                            ? 'border-[#2563EB]/40 bg-blue-50 text-[#1D4ED8]'
                                            : 'border-slate-200 bg-slate-50/90 text-slate-600 hover:border-blue-300 hover:bg-white'
                                    }`}
                                >
                                    <SlidersHorizontal className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                                    <span className="hidden sm:inline">Filter</span>
                                    {activeFilterCount > 0 && (
                                        <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-bold text-white">
                                            {activeFilterCount}
                                        </span>
                                    )}
                                </button>
                            </div>

                            {/* Kategori tetap mudah dijelajahi: chip horizontal dengan fade hint + toggle ringkas saat kategori banyak */}
                            <div className="flex min-w-0 items-center gap-1.5">
                                <div
                                    ref={categoryScrollerRef}
                                    className={`dsm-chip-scroller flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-2 ${
                                        categoryScrollState.start ? 'has-more-start' : ''
                                    } ${categoryScrollState.end ? 'has-more-end' : ''}`}
                                >
                                    {categoryTabs.map((cat) => {
                                        const isActive = selectedCategory === cat;
                                        const count =
                                            cat === 'Semua'
                                                ? meta.published_total || 0
                                                : meta.category_counts?.[cat] || 0;
                                        return (
                                            <button
                                                key={cat}
                                                type="button"
                                                data-category={cat}
                                                onClick={() => onSelectCategory(cat)}
                                                className={`relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors sm:px-3.5 sm:py-2 sm:text-sm ${
                                                    isActive
                                                        ? 'text-white'
                                                        : 'border border-slate-200/80 bg-slate-50/80 text-slate-600 hover:border-blue-300 hover:text-[#1D4ED8]'
                                                }`}
                                            >
                                                {isActive && (
                                                    <motion.span
                                                        layoutId="dsm-catalog-tab-pill"
                                                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                                                        aria-hidden="true"
                                                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] shadow-sm shadow-blue-600/25"
                                                    />
                                                )}
                                                <span className="relative z-10">{cat}</span>
                                                <span
                                                    className={`relative z-10 rounded-md px-1.5 py-0.5 text-[10px] font-bold sm:text-[11px] ${
                                                        isActive ? 'bg-white/15 text-white' : 'bg-white text-slate-500'
                                                    }`}
                                                >
                                                    {count}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>

                                {(categoryScrollState.overflows || categoryTabs.length > 5) && (
                                    <button
                                        type="button"
                                        onClick={() => setAllCategoriesOpen((prev) => !prev)}
                                        aria-expanded={allCategoriesOpen}
                                        aria-label={allCategoriesOpen ? 'Tutup daftar semua kategori' : 'Lihat semua kategori'}
                                        title="Lihat semua kategori"
                                        className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold transition sm:h-9 sm:px-3 ${
                                            allCategoriesOpen
                                                ? 'border-[#2563EB]/40 bg-blue-50 text-[#1D4ED8]'
                                                : 'border-slate-200/90 bg-slate-50/90 text-slate-600 hover:border-blue-300 hover:bg-white hover:text-[#1D4ED8]'
                                        }`}
                                    >
                                        <LayoutGrid className="h-3.5 w-3.5 shrink-0" />
                                        <span className="hidden sm:inline">Semua</span>
                                        <ChevronDown
                                            className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                                                allCategoriesOpen ? 'rotate-180' : ''
                                            }`}
                                        />
                                    </button>
                                )}
                            </div>

                            <AnimatePresence initial={false}>
                                {allCategoriesOpen && (
                                    <motion.div
                                        initial={reducedMotion ? false : { opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{ duration: 0.2, ease: DSM_EASE }}
                                        className="overflow-hidden"
                                    >
                                        <div className="rounded-xl border border-blue-100 bg-slate-50/75 p-2.5">
                                            <div className="mb-2 flex items-center justify-between">
                                                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
                                                    Semua kategori ({categoryTabs.length - 1})
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => setAllCategoriesOpen(false)}
                                                    className="text-[11px] font-semibold text-blue-700 hover:underline cursor-pointer"
                                                >
                                                    Tutup
                                                </button>
                                            </div>
                                            <div className="flex flex-wrap gap-1.5">
                                                {categoryTabs.map((cat) => {
                                                    const isActive = selectedCategory === cat;
                                                    const count =
                                                        cat === 'Semua'
                                                            ? meta.published_total || 0
                                                            : meta.category_counts?.[cat] || 0;
                                                    return (
                                                        <button
                                                            key={`grid-${cat}`}
                                                            type="button"
                                                            onClick={() => {
                                                                onSelectCategory(cat);
                                                                setAllCategoriesOpen(false);
                                                            }}
                                                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                                                                isActive
                                                                    ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-xs'
                                                                    : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-[#1D4ED8]'
                                                            }`}
                                                        >
                                                            <span>{cat}</span>
                                                            <span
                                                                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                                                    isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                                                                }`}
                                                            >
                                                                {count}
                                                            </span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Collapsible Neat Filter Panel */}
                        <AnimatePresence initial={false}>
                            {filterOpen && (
                                <motion.div
                                    initial={reducedMotion ? false : { opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ duration: 0.22, ease: DSM_EASE }}
                                    className="overflow-hidden"
                                >
                                    <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <label className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold text-slate-500">
                                                Kategori:
                                                <select
                                                    value={selectedCategory}
                                                    onChange={(event) => onSelectCategory(event.target.value)}
                                                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-blue-400"
                                                >
                                                    {categoryTabs.map((cat) => (
                                                        <option key={`select-${cat}`} value={cat}>{cat}</option>
                                                    ))}
                                                </select>
                                            </label>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <span className="text-[11px] sm:text-xs font-semibold text-slate-500 mr-1">
                                                Urutkan:
                                            </span>
                                            {[
                                                { value: 'featured', label: 'Unggulan' },
                                                { value: 'newest', label: 'Terbaru' },
                                                { value: 'name_asc', label: 'Nama A-Z' },
                                            ].map((opt) => (
                                                <button
                                                    key={opt.value}
                                                    type="button"
                                                    onClick={() => setSort(opt.value)}
                                                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition cursor-pointer ${
                                                        sort === opt.value
                                                            ? 'bg-[#081633] border-[#081633] text-white'
                                                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                                                    }`}
                                                >
                                                    {opt.label}
                                                </button>
                                            ))}
                                        </div>

                                        {(activeFilterCount > 0 || search || selectedCategory !== 'Semua') && (
                                            <button
                                                type="button"
                                                onClick={resetAllFilters}
                                                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-rose-600 transition cursor-pointer"
                                            >
                                                Reset
                                            </button>
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>

                    {/* Content States */}
                    <div id="katalog-pertama" className="scroll-mt-24">
                    {error && (
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
                            <span>{error}</span>
                            <button
                                type="button"
                                onClick={fetchProducts}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                            >
                                <RefreshCw className="h-3.5 w-3.5" />
                                <span>Muat ulang</span>
                            </button>
                        </div>
                    )}

                    {initialLoading ? (
                        <motion.div
                            initial={reducedMotion ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.25 }}
                            className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5"
                        >
                            {[1, 2, 3, 4].map((skeleton) => (
                                <div
                                    key={skeleton}
                                    className="rounded-xl sm:rounded-2xl border border-slate-200/85 bg-white overflow-hidden animate-pulse"
                                >
                                    <div className="aspect-square bg-slate-100" />
                                    <div className="p-2.5 sm:p-4 space-y-2.5">
                                        <div className="h-3.5 w-3/4 rounded bg-slate-100" />
                                        <div className="h-8 w-full rounded-lg bg-slate-100" />
                                    </div>
                                </div>
                            ))}
                        </motion.div>
                    ) : products.length === 0 && !error ? (
                        <motion.div
                            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, ease: DSM_EASE }}
                            className="text-center py-14 px-4 rounded-3xl border border-dashed border-slate-200 bg-slate-50/50"
                        >
                            <Package className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                            <h3 className="text-lg font-bold text-[#081633]">
                                {debouncedSearch && selectedCategory !== 'Semua' && (meta.search_all_categories_total ?? 0) > 0
                                    ? `Tidak ada “${debouncedSearch}” di kategori ${selectedCategory}`
                                    : debouncedSearch
                                      ? `Produk “${debouncedSearch}” tidak ditemukan`
                                      : 'Produk tidak ditemukan'}
                            </h3>
                            <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
                                {debouncedSearch && selectedCategory !== 'Semua' && (meta.search_all_categories_total ?? 0) > 0
                                    ? `Ditemukan ${meta.search_all_categories_total} produk yang cocok jika mencari di semua kategori.`
                                    : 'Coba ubah kata kunci pencarian atau pilih kategori lain untuk melihat katalog kami.'}
                            </p>
                            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                                {debouncedSearch && selectedCategory !== 'Semua' && (meta.search_all_categories_total ?? 0) > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => onSelectCategory('Semua')}
                                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
                                    >
                                        Cari di Semua Kategori ({meta.search_all_categories_total})
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={resetAllFilters}
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#081633] text-white text-sm font-semibold hover:bg-slate-800 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
                                >
                                    Reset Filter
                                </button>
                            </div>
                        </motion.div>
                    ) : products.length > 0 ? (
                        <div>
                            <div
                                className={`grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5 transition-opacity duration-150 ${
                                    isFetching ? 'opacity-65' : 'opacity-100'
                                }`}
                            >
                                    {visibleProducts.map((product, idx) => {
                                        const visual = getCategoryVisual(product.category);
                                        const CategoryIcon = visual.Icon;
                                        const imageUrl = getProductImageUrl(product.image);

                                        return (
                                            <motion.article
                                                key={product.id}
                                                onClick={(event) => openProductDetail(product, event)}
                                                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{
                                                    duration: 0.24,
                                                    delay: reducedMotion ? 0 : Math.min((idx % 4) * 0.03, 0.12),
                                                    ease: DSM_EASE,
                                                }}
                                                className="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-slate-200/85 bg-white shadow-xs transition hover:border-blue-300/80 hover:shadow-md sm:rounded-2xl"
                                            >
                                                {/* Header Kartu: Kategori & Nama Produk di atas gambar */}
                                                <div className="border-b border-slate-100/90 bg-gradient-to-b from-slate-50/75 to-white px-2.5 pt-2.5 pb-2 sm:px-3.5 sm:pt-3 sm:pb-2.5">
                                                    <span className="inline-block max-w-full truncate rounded-md bg-blue-50/90 px-1.5 py-0.5 text-[10px] font-semibold text-[#2563EB] sm:text-[11px]">
                                                        {product.category}
                                                    </span>
                                                    <h3 className="mt-1 line-clamp-2 min-h-[2.25rem] font-display text-xs font-bold leading-snug text-[#081633] sm:min-h-[2.5rem] sm:text-sm">
                                                        {product.name}
                                                    </h3>
                                                </div>

                                                {/* Gambar Produk */}
                                                <div
                                                    className={`relative flex aspect-square w-full items-center justify-center overflow-hidden ${
                                                        imageUrl
                                                            ? 'bg-white p-2 sm:p-2.5'
                                                            : 'bg-gradient-to-br from-[#0B1733] via-[#102042] to-[#0D1A38]'
                                                    }`}
                                                >
                                                    {imageUrl ? (
                                                        <img
                                                            src={imageUrl}
                                                            alt={product.name}
                                                            loading="lazy"
                                                            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                                                        />
                                                    ) : (
                                                        <>
                                                            <ProductPlaceholderPattern cardIndex={idx} />
                                                            <div className="relative z-10 flex flex-col items-center gap-1.5">
                                                                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-200/80 bg-white/95 shadow-[0_10px_24px_-10px_rgba(8,22,51,0.55)] sm:h-14 sm:w-14 sm:rounded-2xl">
                                                                    <CategoryIcon className={`h-5 w-5 sm:h-7 sm:w-7 ${visual.iconColor} opacity-95`} />
                                                                </div>
                                                            </div>
                                                        </>
                                                    )}
                                                </div>

                                                {/* Footer Tombol Detail */}
                                                <div className="border-t border-slate-100/90 bg-slate-50/50 p-2 sm:p-3">
                                                    <button
                                                        type="button"
                                                        onClick={(event) => {
                                                            event.stopPropagation();
                                                            openProductDetail(product, event);
                                                        }}
                                                        aria-label={`Lihat detail ${product.name}`}
                                                        className="group/detail inline-flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-blue-500/40 bg-gradient-to-r from-[#081633] via-[#123267] to-[#2563EB] px-2.5 py-2 text-left text-[11px] font-bold text-white shadow-[0_6px_14px_-8px_rgba(37,99,235,0.8)] transition duration-200 hover:shadow-[0_10px_20px_-10px_rgba(37,99,235,0.9)] sm:rounded-xl sm:px-3.5 sm:py-2.5 sm:text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
                                                    >
                                                        <span className="inline-flex items-center gap-1.5 sm:gap-2">
                                                            <Eye className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                                                            <span>Lihat detail</span>
                                                        </span>
                                                        <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover/detail:translate-x-0.5 sm:h-4 sm:w-4" />
                                                    </button>
                                                </div>
                                            </motion.article>
                                        );
                                    })}
                            </div>

                            {/* Pagination / Expand Controls (tidak menjebak scroll halaman) */}
                            {(remainingCount > 0 || visibleCount > INITIAL_VISIBLE_COUNT) && (
                                <div className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center gap-2.5">
                                    {remainingCount > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => setVisibleCount((prev) => prev + INITIAL_VISIBLE_COUNT)}
                                            className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#1D4ED8] shadow-xs transition hover:border-blue-300 hover:bg-blue-50 cursor-pointer"
                                        >
                                            <span>Tampilkan Lebih Banyak ({remainingCount} lagi)</span>
                                            <ChevronDown className="h-4 w-4" />
                                        </button>
                                    )}

                                    {visibleCount > INITIAL_VISIBLE_COUNT && (
                                        <button
                                            type="button"
                                            onClick={() => setVisibleCount(INITIAL_VISIBLE_COUNT)}
                                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white/80 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-600 transition hover:bg-slate-50 cursor-pointer"
                                        >
                                            <span>Ringkas</span>
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    ) : null}
                    </div>
                </div>
            </div>

            {/* Product Detail Modal */}
            {typeof document !== 'undefined' && createPortal(
                <>
                    <AnimatePresence>
                        {activeProduct && (
                            <motion.div
                            initial={reducedMotion ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={(event) => {
                                if (event.target === event.currentTarget) {
                                    setImagePreviewOpen(false);
                                    setActiveProduct(null);
                                }
                            }}
                            transition={{ duration: reducedMotion ? 0.12 : 0.2 }}
                            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#081633]/60 p-4 backdrop-blur-md"
                        >
                        {(() => {
                            const visual = getCategoryVisual(activeProduct.category);
                            const CategoryIcon = visual.Icon;
                            const imageUrl = getProductImageUrl(activeProduct.image);

                            return (
                                <motion.div
                                    role="dialog"
                                    aria-modal={!imagePreviewOpen}
                                    aria-hidden={imagePreviewOpen}
                                    inert={imagePreviewOpen}
                                    aria-label={`Detail produk ${activeProduct.name}`}
                                    initial={
                                        reducedMotion
                                            ? { opacity: 0 }
                                            : {
                                                  opacity: 0,
                                                  x: modalOrigin.x,
                                                  y: modalOrigin.y,
                                                  scaleX: 0.78,
                                                  scaleY: 0.86,
                                                  borderRadius: '34px',
                                              }
                                    }
                                    animate={
                                        reducedMotion
                                            ? { opacity: 1 }
                                            : {
                                                  opacity: 1,
                                                  x: 0,
                                                  y: 0,
                                                  scaleX: 1,
                                                  scaleY: 1,
                                                  borderRadius: '26px',
                                              }
                                    }
                                    exit={
                                        reducedMotion
                                            ? { opacity: 0 }
                                            : {
                                                  opacity: 0,
                                                  x: modalOrigin.x * 0.75,
                                                  y: modalOrigin.y * 0.75 + 14,
                                                  scaleX: 0.82,
                                                  scaleY: 0.88,
                                                  borderRadius: '32px',
                                                  transition: { duration: 0.24, ease: [0.4, 0, 0.2, 1] },
                                              }
                                    }
                                    transition={
                                        reducedMotion
                                            ? { duration: 0.12 }
                                            : { duration: 0.38, ease: [0.19, 1, 0.22, 1] }
                                    }
                                    style={{ transformOrigin: 'center bottom' }}
                                    onClick={(event) => event.stopPropagation()}
                                    className="grid min-h-0 max-h-[86dvh] w-full min-w-0 max-w-5xl grid-cols-1 grid-rows-[auto_minmax(0,1fr)] overflow-y-auto rounded-[26px] border border-white/80 bg-white shadow-[0_36px_100px_-28px_rgba(2,8,23,0.65)] sm:max-h-[88dvh] sm:grid-cols-[1.05fr_0.95fr] sm:grid-rows-1 sm:overflow-hidden"
                                >
                                    <motion.div
                                        initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: reducedMotion ? 0.12 : 0.28, delay: reducedMotion ? 0 : 0.08 }}
                                        className="order-2 flex min-w-0 flex-col overflow-visible overscroll-contain p-5 sm:order-1 sm:min-h-0 sm:overflow-y-auto sm:p-6 lg:p-8"
                                    >
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${visual.pill}`}>
                                                {activeProduct.category}
                                            </span>
                                        </div>

                                        <div className="mt-5">
                                            <ExpandableProductText
                                                key={activeProduct.name}
                                                as="h3"
                                                lines={3}
                                                text={activeProduct.name}
                                                reducedMotion={reducedMotion}
                                                className="font-display text-xl font-extrabold leading-snug text-[#081633] sm:text-3xl sm:leading-tight"
                                            />
                                        </div>

                                        {activeProduct.description && (
                                            <div className="mt-3">
                                                <ExpandableProductText
                                                    key={activeProduct.description}
                                                    text={activeProduct.description}
                                                    reducedMotion={reducedMotion}
                                                    className="text-sm leading-6 text-slate-600 sm:text-base"
                                                />
                                            </div>
                                        )}
                                        {activeProduct.normalized_term && activeProduct.normalized_term.toLocaleLowerCase('id') !== activeProduct.name.toLocaleLowerCase('id') && (
                                            <div className="mt-2">
                                                <ExpandableProductText
                                                    key={activeProduct.normalized_term}
                                                    text={`Nama baku: ${activeProduct.normalized_term}`}
                                                    children={<>Nama baku: <span className="font-semibold text-slate-700">{activeProduct.normalized_term}</span></>}
                                                    lines={2}
                                                    reducedMotion={reducedMotion}
                                                    className="text-xs text-slate-500"
                                                />
                                            </div>
                                        )}

                                        <div className="mt-6">
                                            <a
                                                href={buildProductWhatsappUrl(activeProduct)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-5 py-3.5 text-center text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/25"
                                            >
                                                <MessageCircle className="h-4 w-4" />
                                                <span>Tanya Stok &amp; Pesan via WhatsApp</span>
                                            </a>
                                        </div>
                                    </motion.div>

                                    <div
                                        className={`relative order-1 flex min-h-[210px] min-w-0 items-center justify-center overflow-hidden bg-gradient-to-br ${visual.gradient} p-4 sm:order-2 sm:min-h-0 sm:p-6 lg:p-8`}
                                    >
                                        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-40">
                                            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/35 blur-3xl" />
                                            <div className="absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-blue-300/40 blur-3xl" />
                                        </div>

                                        {imageUrl ? (
                                            <div className="relative z-10 flex w-full items-center justify-center rounded-2xl border border-white/80 bg-white/95 p-2 shadow-[0_28px_60px_-24px_rgba(8,22,51,0.75)] sm:p-3">
                                                <img
                                                    src={imageUrl}
                                                    alt={activeProduct.name}
                                                    className="max-h-[34dvh] w-auto max-w-full rounded-xl object-contain sm:max-h-[60dvh]"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setImagePreviewOpen(true)}
                                                    aria-label={`Buka gambar ${activeProduct.name} layar penuh`}
                                                    title="Buka gambar layar penuh"
                                                    className="absolute bottom-2 right-2 z-20 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200/90 bg-white/90 text-slate-600 shadow-md backdrop-blur transition hover:scale-105 hover:bg-white hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 sm:bottom-3 sm:right-3"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="relative z-10 flex aspect-[4/3] w-full items-center justify-center rounded-2xl border border-white/70 bg-white/75 shadow-xl backdrop-blur-sm">
                                                <CategoryIcon className={`h-16 w-16 ${visual.iconColor}`} />
                                            </div>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setImagePreviewOpen(false);
                                                setActiveProduct(null);
                                            }}
                                            aria-label="Tutup detail produk"
                                            className="absolute right-4 top-4 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/70 bg-white/90 text-slate-700 shadow-lg backdrop-blur transition hover:rotate-90 hover:bg-white"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })()}
                            </motion.div>
                        )}
                    </AnimatePresence>
                    <AnimatePresence>
                        {activeProduct && imagePreviewOpen && getProductImageUrl(activeProduct.image) && (
                            <motion.div
                            key={`image-preview-${activeProduct.name}`}
                            role="dialog"
                            aria-modal="true"
                            aria-label={`Gambar produk ${activeProduct.name}`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: reducedMotion ? 0.12 : 0.2 }}
                            onClick={(event) => {
                                if (event.target === event.currentTarget) setImagePreviewOpen(false);
                            }}
                            className="fixed inset-0 z-[120] flex items-center justify-center bg-[#030712]/90 p-3 backdrop-blur-md sm:p-8"
                        >
                            <motion.img
                                src={getProductImageUrl(activeProduct.image)}
                                alt={activeProduct.name}
                                initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.97 }}
                                transition={{ duration: reducedMotion ? 0.12 : 0.24, ease: DSM_EASE }}
                                onClick={(event) => event.stopPropagation()}
                                className="max-h-[90dvh] max-w-[96vw] rounded-xl object-contain shadow-[0_32px_100px_-24px_rgba(0,0,0,0.75)] sm:max-h-[92dvh] sm:max-w-[94vw]"
                            />
                            <button
                                type="button"
                                onClick={() => setImagePreviewOpen(false)}
                                aria-label="Tutup tampilan gambar"
                                className="absolute right-4 top-4 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/95 text-slate-800 shadow-lg transition hover:rotate-90 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                            >
                                <X className="h-5 w-5" />
                            </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </>,
                document.body,
            )}
            </LayoutGroup>
        </section>
    );
}
