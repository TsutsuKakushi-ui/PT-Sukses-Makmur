import React, { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import {
    ArrowRight,
    ArrowUpDown,
    CheckCircle2,
    Croissant,
    Eye,
    Layers,
    MessageCircle,
    Package,
    Search,
    Sparkles,
    Tag,
    X,
} from 'lucide-react';
import { buildProductWhatsappUrl } from '../constants/dsm';
import { usePrefersReducedMotion } from '../hooks/useMotionPreferences';

const DSM_EASE = [0.22, 1, 0.36, 1];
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
    const [onlyAvailable, setOnlyAvailable] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeProduct, setActiveProduct] = useState(null);
    const [productListScrollable, setProductListScrollable] = useState(false);
    const productListRef = useRef(null);
    const reducedMotion = usePrefersReducedMotion();
    const categoryTabs = ['Semua', ...(meta.categories || FALLBACK_CATEGORIES)];

   
    useEffect(() => {
        if (!activeProduct) {
            return undefined;
        }
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setActiveProduct(null);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [activeProduct]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim());
        }, 250);
        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        let cancelled = false;
        let latestRequest = 0;

        async function fetchProducts() {
            const requestId = ++latestRequest;
            setLoading(true);
            setError('');
            try {
                const params = { sort };
                if (debouncedSearch) {
                    params.search = debouncedSearch;
                }
                if (selectedCategory && selectedCategory !== 'Semua') {
                    params.category = selectedCategory;
                }
                if (onlyAvailable) {
                    params.available = 1;
                }

                const response = await axios.get('/api/products', { params });
                if (!cancelled && requestId === latestRequest) {
                    setProducts(response.data?.data ?? []);
                    setMeta(response.data?.meta ?? { total: 0, published_total: 0, category_counts: {} });
                }
            } catch {
                if (!cancelled && requestId === latestRequest) {
                    setError('Gagal memuat katalog produk dari server. Silakan coba beberapa saat lagi.');
                }
            } finally {
                if (!cancelled && requestId === latestRequest) {
                    setLoading(false);
                }
            }
        }

        const refreshAfterAdminChange = (event) => {
            if (event.key === 'dsm-products-updated') {
                fetchProducts();
            }
        };

        fetchProducts();
        window.addEventListener('storage', refreshAfterAdminChange);
        return () => {
            cancelled = true;
            window.removeEventListener('storage', refreshAfterAdminChange);
        };
    }, [debouncedSearch, selectedCategory, sort, onlyAvailable]);

    useEffect(() => {
        const container = productListRef.current;
        if (!container) {
            setProductListScrollable(false);
            return undefined;
        }

        const updateScrollableState = () => {
            setProductListScrollable(container.scrollHeight > container.clientHeight + 1);
        };
        updateScrollableState();

        const observer = typeof ResizeObserver === 'undefined'
            ? null
            : new ResizeObserver(updateScrollableState);
        observer?.observe(container);
        if (container.firstElementChild) observer?.observe(container.firstElementChild);
        window.addEventListener('resize', updateScrollableState);

        return () => {
            observer?.disconnect();
            window.removeEventListener('resize', updateScrollableState);
        };
    }, [loading, products.length]);

    const featuredCount = useMemo(
        () => products.filter((item) => item.is_featured).length,
        [products]
    );

    return (
        <section
            id="katalog"
            className="relative py-20 sm:py-24 bg-gradient-to-b from-[#EFF6FF]/65 via-[#F7FAFF]/85 to-[#EFF6FF]/55 border-t border-blue-100/80"
        >
            <LayoutGroup id="catalog-product-details">
            <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-20">
                <div className="max-w-[1440px] mx-auto">
                    {/* Header */}
                    <motion.div
                        initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.48, ease: DSM_EASE }}
                        className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10"
                    >
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-[#2563EB] text-xs font-semibold mb-3">
                                <Tag className="w-3.5 h-3.5" />
                                <span>Katalog Digital DSM</span>
                            </div>
                            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#081633]">
                                Katalog Produk Distributor
                            </h2>
                            <p className="mt-2.5 text-slate-600 max-w-2xl text-sm sm:text-base">
                                Cari kemasan plastik, kemasan kertas, dan bahan roti sesuai kebutuhan usaha Anda.
                                Gunakan tombol detail pada kartu untuk melihat produk atau konsultasi harga grosir via WhatsApp.
                            </p>
                        </div>

                        <div className="flex items-center gap-3 text-xs sm:text-sm text-slate-600 bg-gradient-to-r from-white/95 to-[#EFF6FF]/90 border border-blue-200/70 rounded-2xl px-4 py-2.5 self-start lg:self-auto shadow-2xs">
                            <Sparkles className="w-4 h-4 text-[#2563EB] shrink-0" />
                            <span>
                                Menampilkan <strong className="text-[#081633]">{products.length}</strong> produk
                                {featuredCount > 0 ? ` (${featuredCount} unggulan)` : ''}
                            </span>
                        </div>
                    </motion.div>

                    {/* Filter & Search Toolbar */}
                    <motion.div
                        initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.46, delay: 0.06, ease: DSM_EASE }}
                        className="bg-white/85 backdrop-blur-md border border-blue-200/70 rounded-2xl p-4 sm:p-5 mb-8 space-y-4 shadow-[0_16px_38px_-26px_rgba(37,99,235,0.2)]"
                    >
                        {/* Category Tabs dengan spring active pill */}
                        <div className="flex flex-wrap items-center gap-2">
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
                                        onClick={() => onSelectCategory(cat)}
                                        className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                                            isActive
                                                ? 'text-white'
                                                : 'bg-white text-slate-600 border border-blue-100 hover:border-blue-300 hover:text-[#1D4ED8]'
                                        }`}
                                    >
                                        {isActive && (
                                            <motion.span
                                                layoutId="dsm-catalog-tab-pill"
                                                transition={{
                                                    type: 'spring',
                                                    stiffness: 380,
                                                    damping: 32,
                                                }}
                                                aria-hidden="true"
                                                className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] shadow-sm shadow-blue-600/25"
                                            />
                                        )}
                                        <span className="relative z-10">{cat}</span>
                                        <span
                                            className={`relative z-10 px-1.5 py-0.5 rounded-md text-[11px] font-bold ${
                                                isActive
                                                    ? 'bg-white/15 text-white'
                                                    : 'bg-slate-100 text-slate-600'
                                            }`}
                                        >
                                            {count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Search, Sort & Stock Toggle */}
                        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_auto] gap-3">
                            <div className="relative">
                                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari nama produk, ukuran, atau bahan (misal: thinwall, kraft, terigu)..."
                                    className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-sm text-[#081633] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] transition"
                                />
                                {search && (
                                    <button
                                        type="button"
                                        onClick={() => setSearch('')}
                                        aria-label="Hapus pencarian"
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                )}
                            </div>

                            <div className="relative flex items-center">
                                <ArrowUpDown className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                                <select
                                    value={sort}
                                    onChange={(e) => setSort(e.target.value)}
                                    aria-label="Urutkan produk"
                                    className="w-full md:w-52 appearance-none bg-white border border-slate-200 rounded-xl pl-10 pr-8 py-2.5 text-sm font-medium text-[#081633] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] cursor-pointer"
                                >
                                    <option value="featured">Urutkan: Unggulan</option>
                                    <option value="newest">Terbaru</option>
                                    <option value="name_asc">Nama A - Z</option>
                                </select>
                            </div>

                            <button
                                type="button"
                                onClick={() => setOnlyAvailable((prev) => !prev)}
                                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition cursor-pointer ${
                                    onlyAvailable
                                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                                }`}
                            >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Hanya Stok Tersedia</span>
                            </button>
                        </div>
                    </motion.div>

                    {/* Content States */}
                    {error && (
                        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <motion.div
                            initial={reducedMotion ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.25 }}
                            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                        >
                            {[1, 2, 3, 4].map((skeleton) => (
                                <div
                                    key={skeleton}
                                    className="rounded-2xl border border-slate-200/85 bg-white overflow-hidden animate-pulse"
                                >
                                    <div className="h-44 sm:h-48 bg-slate-100" />
                                    <div className="p-4 sm:p-5 space-y-3">
                                        <div className="h-4 w-3/4 rounded bg-slate-100" />
                                        <div className="h-10 w-full rounded-xl bg-slate-100" />
                                    </div>
                                </div>
                            ))}
                        </motion.div>
                    ) : products.length === 0 ? (
                        <motion.div
                            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, ease: DSM_EASE }}
                            className="text-center py-16 px-4 rounded-3xl border border-dashed border-slate-200 bg-slate-50/50"
                        >
                            <Package className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                            <h3 className="text-lg font-bold text-[#081633]">
                                Produk tidak ditemukan
                            </h3>
                            <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
                                Coba ubah kata kunci pencarian atau pilih kategori lain untuk melihat katalog kami.
                            </p>
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('');
                                    setOnlyAvailable(false);
                                    onSelectCategory('Semua');
                                }}
                                className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#081633] text-white text-sm font-semibold hover:bg-slate-800 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
                            >
                                Reset Filter
                            </button>
                        </motion.div>
                    ) : (
                        <div className="relative">
                            <div
                                ref={productListRef}
                                className="max-h-[min(78dvh,920px)] overflow-y-auto overscroll-contain pb-24 pr-1"
                                style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(100, 116, 139, 0.45) transparent' }}
                            >
                                <motion.div
                                    layout
                                    className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4"
                                >
                                    <AnimatePresence mode="popLayout">
                                        {products.map((product, idx) => {
                                            const visual = getCategoryVisual(product.category);
                                            const CategoryIcon = visual.Icon;

                                            return (
                                                <motion.article
                                                    layout
                                                    key={product.id}
                                                    initial={reducedMotion ? false : { opacity: 0, y: 20, scale: 0.98 }}
                                                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                                                    viewport={{ once: true, amount: 0.12 }}
                                                    exit={{ opacity: 0, scale: 0.96 }}
                                                    transition={{
                                                        duration: 0.45,
                                                        delay: reducedMotion ? 0 : Math.min((idx % 4) * 0.06, 0.24),
                                                        ease: DSM_EASE,
                                                        layout: { duration: 0.35, ease: DSM_EASE },
                                                    }}
                                                    className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/85 bg-white shadow-xs"
                                                >
                                                    <div className="relative flex h-44 items-center justify-center overflow-hidden border-b border-slate-100 bg-gradient-to-br from-[#0B1733] via-[#102042] to-[#0D1A38] sm:h-48">
                                                        {getProductImageUrl(product.image) ? (
                                                            <motion.img
                                                                layoutId={`catalog-product-image-${product.id}`}
                                                                transition={{
                                                                    layout: { type: 'spring', stiffness: 280, damping: 30 },
                                                                }}
                                                                src={getProductImageUrl(product.image)}
                                                                alt={product.name}
                                                                className="absolute inset-0 h-full w-full object-cover"
                                                            />
                                                        ) : (
                                                            <>
                                                                <ProductPlaceholderPattern cardIndex={idx} />
                                                                <div className="relative z-10 flex flex-col items-center gap-2">
                                                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-200/80 bg-white/95 shadow-[0_12px_28px_-10px_rgba(8,22,51,0.55)]">
                                                                        <CategoryIcon className={`w-7 h-7 ${visual.iconColor} opacity-95`} />
                                                                    </div>
                                                                </div>
                                                            </>
                                                        )}
                                                    </div>

                                                    <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
                                                        <h3 className="line-clamp-2 font-display text-[15px] font-bold leading-snug text-[#081633] sm:text-base">
                                                            {product.name}
                                                        </h3>

                                                        <button
                                                            type="button"
                                                            onClick={(event) => {
                                                                event.stopPropagation();
                                                                setActiveProduct(product);
                                                            }}
                                                            aria-label={`Lihat detail ${product.name}`}
                                                            className="group/detail inline-flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-blue-500/40 bg-gradient-to-r from-[#081633] via-[#123267] to-[#2563EB] px-3.5 py-2.5 text-left text-xs font-bold text-white shadow-[0_8px_18px_-10px_rgba(37,99,235,0.8)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-12px_rgba(37,99,235,0.9)] active:translate-y-0 sm:px-4 sm:py-3 sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
                                                        >
                                                            <span className="inline-flex items-center gap-2.5">
                                                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
                                                                    <Eye className="h-4 w-4" />
                                                                </span>
                                                                <span>Lihat detail</span>
                                                            </span>
                                                            <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover/detail:translate-x-1" />
                                                        </button>
                                                    </div>
                                                </motion.article>
                                            );
                                        })}
                                    </AnimatePresence>
                                </motion.div>
                            </div>
                            {productListScrollable && (
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 bg-gradient-to-b from-transparent via-[#F4F8FF]/85 to-[#F2F7FF]"
                                />
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Product Detail Modal */}
            {typeof document !== 'undefined' && createPortal(
                <AnimatePresence>
                    {activeProduct && (
                        <motion.div
                            initial={reducedMotion ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={(event) => {
                                if (event.target === event.currentTarget) setActiveProduct(null);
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
                                    aria-modal="true"
                                    aria-label={`Detail produk ${activeProduct.name}`}
                                    initial={reducedMotion ? false : { opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: reducedMotion ? 0.12 : 0.22 }}
                                    onClick={(event) => event.stopPropagation()}
                                    className="grid min-h-0 max-h-[86dvh] w-full min-w-0 max-w-5xl grid-cols-1 grid-rows-[auto_minmax(0,1fr)] overflow-y-auto rounded-[26px] border border-white/80 bg-white shadow-[0_36px_100px_-28px_rgba(2,8,23,0.65)] sm:max-h-[88dvh] sm:grid-cols-[1.05fr_0.95fr] sm:grid-rows-1 sm:overflow-hidden"
                                >
                                    <motion.div
                                        initial={reducedMotion ? false : { opacity: 0, x: -14 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ duration: reducedMotion ? 0.12 : 0.28, delay: reducedMotion ? 0 : 0.08 }}
                                        className="order-2 flex min-w-0 flex-col overflow-visible overscroll-contain p-5 sm:order-1 sm:min-h-0 sm:overflow-y-auto sm:p-6 lg:p-8"
                                    >
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${visual.pill}`}>
                                                {activeProduct.category}
                                            </span>
                                            <span
                                                className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                                                    activeProduct.is_available
                                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                        : 'border-slate-200 bg-slate-100 text-slate-600'
                                                }`}
                                            >
                                                {activeProduct.is_available ? 'Stok Tersedia' : 'Stok Sedang Kosong'}
                                            </span>
                                        </div>

                                        <h3 className="mt-5 font-display text-2xl font-extrabold leading-tight text-[#081633] sm:text-3xl">
                                            {activeProduct.name}
                                        </h3>

                                        {activeProduct.description && (
                                            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
                                                {activeProduct.description}
                                            </p>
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
                                            <motion.img
                                                layoutId={`catalog-product-image-${activeProduct.id}`}
                                                transition={{
                                                    layout: reducedMotion
                                                        ? { duration: 0.12 }
                                                        : { type: 'spring', stiffness: 280, damping: 30 },
                                                }}
                                                src={imageUrl}
                                                alt={activeProduct.name}
                                                className="relative z-10 aspect-[4/3] w-full min-w-0 rounded-2xl border border-white/80 object-cover shadow-[0_28px_60px_-24px_rgba(8,22,51,0.75)]"
                                            />
                                        ) : (
                                            <div className="relative z-10 flex aspect-[4/3] w-full items-center justify-center rounded-2xl border border-white/70 bg-white/75 shadow-xl backdrop-blur-sm">
                                                <CategoryIcon className={`h-16 w-16 ${visual.iconColor}`} />
                                            </div>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => setActiveProduct(null)}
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
                </AnimatePresence>,
                document.body,
            )}
            </LayoutGroup>
        </section>
    );
}
