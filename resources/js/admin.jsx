import './bootstrap';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import axios from 'axios';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
    Combobox,
    ComboboxButton,
    ComboboxInput,
    ComboboxOption,
    ComboboxOptions,
    Tab,
    TabGroup,
    TabList,
    TabPanel,
    TabPanels,
} from '@headlessui/react';
import { RepeatingStorePattern } from './components/PageBackgroundPattern';
import {
    AlertCircle,
    AlertTriangle,
    ArrowLeft,
    ArrowUpRight,
    BarChart3,
    Boxes,
    Camera,
    CalendarDays,
    ChevronsUpDown,
    Crop,
    Eye,
    EyeOff,
    Check,
    Clock3,
    FileImage,
    Home,
    ImagePlus,
    Inbox,
    KeyRound,
    Layers3,
    LoaderCircle,
    LockKeyhole,
    Mail,
    LogOut,
    Package,
    PackagePlus,
    Pencil,
    Plus,
    RefreshCw,
    RotateCcw,
    RotateCw,
    Search,
    ShieldCheck,
    Sparkles,
    Trash2,
    Users,
    X,
} from 'lucide-react';

const ease = [0.22, 1, 0.36, 1];
const modalSpring = { type: 'spring', stiffness: 340, damping: 30, mass: 0.8 };
const DEFAULT_CATEGORIES = ['Kemasan Plastik', 'Kemasan Kertas', 'Bahan Roti', 'Lainnya'];


function getErrorMessage(error, fallback) {
    const validationErrors = error.response?.data?.errors;
    if (validationErrors) {
        return Object.values(validationErrors).flat()[0] || fallback;
    }

    return error.response?.data?.message || fallback;
}

function getResetContext() {
    const match = window.location.pathname.match(/^\/dsm-admin\/reset-password\/([^/]+)\/?$/);
    if (!match) {
        return null;
    }

    return {
        token: decodeURIComponent(match[1]),
        email: new URLSearchParams(window.location.search).get('email') || '',
    };
}

function useModalBehavior(onClose, closeDisabled = false) {
    const onCloseRef = useRef(onClose);

    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (event) => {
            if (event.key === 'Escape' && !closeDisabled) {
                onCloseRef.current();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [closeDisabled]);
}

function BrandMark({ compact = false }) {
    return (
        <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-950/20">
                <Boxes className="h-5 w-5" />
            </div>
            {!compact && (
                <div>
                    <p className="font-display text-lg font-extrabold tracking-tight text-[#081633]">
                        DSM<span className="text-blue-600">.</span>
                    </p>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                        Admin workspace
                    </p>
                </div>
            )}
        </div>
    );
}

function LoginScreen({ onLogin, onForgotPassword, busy, error }) {
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const reduceMotion = useReducedMotion();

    return (
        <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#F5F8FF] px-4 py-10">
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_12%_14%,rgba(59,130,246,0.12),transparent_30%),radial-gradient(circle_at_88%_84%,rgba(99,102,241,0.12),transparent_34%)]" />
            <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 22, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.65, ease }}
                className="grid w-full max-w-5xl overflow-hidden rounded-[30px] border border-white bg-white shadow-[0_32px_100px_-42px_rgba(8,22,51,0.35)] lg:min-h-[590px] lg:grid-cols-[1.05fr_0.95fr]"
            >
                <section className="relative hidden overflow-hidden bg-[#081633] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
                    <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full border border-blue-300/10" />
                    <div className="absolute -right-8 -top-8 h-56 w-56 rounded-full border border-blue-300/15" />
                    <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-blue-600/25 blur-3xl" />
                    <div className="relative z-10 flex items-center gap-3">
                        <BrandMark compact />
                        <span className="font-display text-xl font-extrabold tracking-tight">
                            DSM<span className="text-blue-400">.</span>
                        </span>
                    </div>

                    <div className="relative z-10 max-w-md">
                        <motion.div
                            initial={reduceMotion ? false : { opacity: 0, x: -18 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.55, delay: 0.15, ease }}
                            className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-400/10 px-3 py-1.5 text-xs font-semibold text-blue-100"
                        >
                            <Sparkles className="h-3.5 w-3.5 text-blue-300" />
                            Workspace khusus tim DSM
                        </motion.div>
                        <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight xl:text-5xl">
                            Kelola katalog,
                            <span className="mt-1 block bg-gradient-to-r from-blue-300 to-cyan-200 bg-clip-text text-transparent">
                                lebih sederhana.
                            </span>
                        </h1>
                        <p className="mt-5 max-w-sm text-sm leading-7 text-slate-300">
                            Perbarui nama, gambar, dan kategori produk dalam satu ruang kerja yang aman.
                        </p>

                        <div className="mt-10 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#10244A] p-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                                <ShieldCheck className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-sm font-bold">Akses terlindungi</p>
                                <p className="mt-0.5 text-xs text-slate-400">
                                    Autentikasi sesi dan koneksi aman
                                </p>
                            </div>
                        </div>
                    </div>

                    <p className="relative z-10 text-xs text-slate-500">
                        © {new Date().getFullYear()} Distributor Sukses Makmur
                    </p>
                </section>

                <section className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
                    <div className="w-full max-w-sm">
                        <div className="mb-9 lg:hidden">
                            <BrandMark />
                        </div>
                        <div className="mb-8">
                            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                                <LockKeyhole className="h-5 w-5" />
                            </div>
                            <p className="text-xs font-bold uppercase tracking-[0.17em] text-blue-700">
                                Admin sign in
                            </p>
                            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#081633]">
                                Selamat datang
                            </h2>
                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                Masuk menggunakan kredensial admin untuk mengelola katalog.
                            </p>
                        </div>

                        <form onSubmit={onLogin({ login, password })} className="space-y-5">
                            <label className="block">
                                <span className="mb-2 block text-sm font-semibold text-slate-700">
                                    Email atau username
                                </span>
                                <input
                                    autoComplete="username"
                                    value={login}
                                    onChange={(event) => setLogin(event.target.value)}
                                    required
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#081633] outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                                    placeholder="Masukkan email atau username admin"
                                />
                            </label>

                            <label className="block">
                                <span className="mb-2 block text-sm font-semibold text-slate-700">Password</span>
                                <span className="relative block">
                                    <input
                                        autoComplete="current-password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={(event) => setPassword(event.target.value)}
                                        required
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-12 text-sm text-[#081633] outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                                        placeholder="Masukkan password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((value) => !value)}
                                        aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                                        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-400 transition hover:text-slate-700"
                                    >
                                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </span>
                            </label>

                            <div className="-mt-1 text-right">
                                <button
                                    type="button"
                                    onClick={onForgotPassword}
                                    className="text-xs font-semibold text-blue-700 transition hover:text-blue-800 hover:underline"
                                >
                                    Lupa password?
                                </button>
                            </div>

                            {error && (
                                <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm leading-5 text-rose-700">
                                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                                    <span>{error}</span>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={busy}
                                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/25 disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <LockKeyhole className="h-4 w-4" />}
                                {busy ? 'Memverifikasi...' : 'Masuk ke dashboard'}
                            </button>
                        </form>

                        <p className="mt-7 flex items-center justify-center gap-1.5 text-xs text-slate-400">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Area terbatas untuk administrator
                        </p>
                    </div>
                </section>
            </motion.div>
        </main>
    );
}

function AuthSimpleShell({ children }) {
    const reduceMotion = useReducedMotion();

    return (
        <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#F5F8FF] px-4 py-10">
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_12%_14%,rgba(59,130,246,0.12),transparent_30%),radial-gradient(circle_at_88%_84%,rgba(99,102,241,0.12),transparent_34%)]" />
            <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, ease }}
                className="w-full max-w-md overflow-hidden rounded-[28px] border border-white bg-white p-6 shadow-[0_32px_100px_-42px_rgba(8,22,51,0.35)] sm:p-9"
            >
                <BrandMark />
                {children}
                <p className="mt-8 flex items-center justify-center gap-1.5 border-t border-slate-100 pt-5 text-xs text-slate-400">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Area terbatas untuk administrator
                </p>
            </motion.div>
        </main>
    );
}

function ForgotPasswordScreen({ onBack }) {
    const [email, setEmail] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [result, setResult] = useState(null);
    const [cooldown, setCooldown] = useState(0);

    useEffect(() => {
        if (!result) {
            return undefined;
        }

        setCooldown(Math.max(0, Number(result.resend_after_seconds) || 60));
        const timer = window.setInterval(() => {
            setCooldown((value) => Math.max(0, value - 1));
        }, 1000);

        return () => window.clearInterval(timer);
    }, [result]);

    const submit = async (event) => {
        event?.preventDefault();

        if (busy || cooldown > 0) {
            return;
        }

        setBusy(true);
        setError('');

        try {
            const response = await axios.post('/dsm-admin/forgot-password', { email: email.trim() });
            setResult(response.data);
        } catch (requestError) {
            setError(getErrorMessage(requestError, 'Permintaan reset password gagal. Coba kembali.'));
        } finally {
            setBusy(false);
        }
    };

    const changeEmail = () => {
        setResult(null);
        setError('');
        setCooldown(0);
    };

    return (
        <AuthSimpleShell>
            <div className="mt-8">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                    <Mail className="h-5 w-5" />
                </div>
                <p className="text-xs font-bold uppercase tracking-[0.17em] text-blue-700">Pemulihan akses</p>
                <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#081633]">
                    Lupa password?
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                    Masukkan email admin yang terdaftar. Kami akan mengirim tautan untuk membuat password baru.
                </p>
            </div>

            {result ? (
                <div className="mt-6 space-y-3.5">
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                        <div className="flex items-start gap-3">
                            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                                <Check className="h-4 w-4" />
                            </span>
                            <div>
                                <p className="text-sm font-bold text-emerald-900">Link reset sudah diproses</p>
                                <p className="mt-1 text-sm leading-6 text-emerald-800">{result.message}</p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Tujuan email</p>
                        <p className="mt-1 break-all text-sm font-bold text-[#081633]">{result.email}</p>
                        <div className="mt-3 space-y-2 text-xs leading-5 text-slate-500">
                            <p className="flex items-start gap-2">
                                <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                                <span>Link berlaku {result.expires_in_minutes || 60} menit dan hanya dapat dipakai satu kali.</span>
                            </p>
                            {result.delivery !== 'log' && (
                                <p className="flex items-start gap-2">
                                    <Inbox className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                                    <span>Cek kotak masuk, folder Spam, dan Promosi. Link juga tidak boleh dibagikan ke siapa pun.</span>
                                </p>
                            )}
                            {result.delivery !== 'log' && result.mail_from && (
                                <p className="flex items-start gap-2">
                                    <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                                    <span>Pengirim: <span className="font-medium text-slate-600">{result.mail_from}</span></span>
                                </p>
                            )}
                        </div>
                        {result.delivery !== 'log' && (
                            <p className="mt-3 border-t border-slate-200 pt-3 text-xs leading-5 text-slate-400">
                                Belum menerima email setelah 5 menit? Cek folder Spam/Promosi, pastikan alamat email benar,
                                lalu kirim ulang. Jika masih gagal, hubungi pengelola server.
                            </p>
                        )}
                    </div>

                    {result.delivery === 'log' && !result.dev_reset_command && (
                        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-700">
                                <AlertCircle className="h-3.5 w-3.5" />
                                Email belum aktif
                            </p>
                            <p className="mt-2 text-sm leading-6 text-amber-900">
                                Server belum dikonfigurasi untuk mengirim email. Silakan hubungi pengelola
                                server untuk mengatur ulang password admin. Demi keamanan, link reset
                                tidak ditampilkan di halaman ini.
                            </p>
                        </div>
                    )}

                    {result.delivery === 'log' && result.dev_reset_command && (
                        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-700">
                                <Sparkles className="h-3.5 w-3.5" />
                                Mode pengembangan
                            </p>
                            <p className="mt-2 text-sm leading-6 text-amber-900">
                                SMTP belum aktif, jadi email ini <strong>tidak benar-benar terkirim</strong>.
                                Pengelola server tetap bisa membuat link reset tanpa menunggu email.
                            </p>
                            {result.dev_reset_command && (
                                <div className="mt-3 rounded-xl border border-amber-200 bg-white/80 p-3">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-amber-700">
                                        Jalankan di terminal proyek
                                    </p>
                                    <code className="mt-1.5 block select-all break-all rounded-lg bg-[#081633] px-3 py-2 font-mono text-[11px] leading-5 text-amber-100">
                                        {result.dev_reset_command}
                                    </code>
                                    <p className="mt-2 text-xs leading-5 text-amber-900">
                                        Masukkan email admin saat diminta, lalu buka URL yang tampil di terminal.
                                        Link hanya dapat dipakai satu kali.
                                    </p>
                                </div>
                            )}
                            <details className="mt-3 rounded-xl border border-amber-200 bg-white/70 px-3.5 py-2.5 text-xs leading-5 text-amber-900">
                                <summary className="cursor-pointer font-semibold">Cara lain: ambil link dari log email</summary>
                                <p className="mt-2">
                                    Buka file <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">storage/logs/laravel.log</code>,
                                    lalu cari teks <strong>Reset Password Admin DSM</strong> atau kata <strong>reset-password</strong>.
                                </p>
                            </details>
                        </div>
                    )}

                    {error && (
                        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm leading-5 text-rose-700">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <div className="space-y-2 pt-1">
                        <button
                            type="button"
                            onClick={submit}
                            disabled={busy || cooldown > 0}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                            {busy ? 'Mengirim...' : cooldown > 0 ? `Kirim ulang dalam ${cooldown} detik` : 'Kirim ulang email'}
                        </button>

                        <div className="grid gap-2 sm:grid-cols-2">
                            <button
                                type="button"
                                onClick={changeEmail}
                                className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
                            >
                                Ganti alamat email
                            </button>
                            <button
                                type="button"
                                onClick={onBack}
                                className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
                            >
                                <ArrowLeft className="h-3.5 w-3.5" />
                                Kembali ke halaman masuk
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <form onSubmit={submit} className="mt-6 space-y-5">
                    <div>
                        <label className="block">
                            <span className="mb-2 block text-sm font-semibold text-slate-700">Email admin</span>
                            <input
                                type="email"
                                autoComplete="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                required
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#081633] outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                                placeholder="nama@email.com"
                            />
                        </label>
                        <p className="mt-2 text-xs leading-5 text-slate-400">
                            Gunakan email admin yang terdaftar. Kami tidak pernah mengirim password lewat email.
                        </p>
                    </div>

                    {error && (
                        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm leading-5 text-rose-700">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={busy}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/25 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                        {busy ? 'Mengirim...' : 'Kirim link reset'}
                    </button>

                    <button
                        type="button"
                        onClick={onBack}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-slate-500 transition hover:text-slate-700"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Kembali ke halaman masuk
                    </button>
                </form>
            )}
        </AuthSimpleShell>
    );
}

function ResetPasswordScreen({ token, email: initialEmail, onBack }) {
    const [email, setEmail] = useState(initialEmail);
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const submit = async (event) => {
        event.preventDefault();
        setBusy(true);
        setError('');

        try {
            await axios.post('/dsm-admin/reset-password', {
                token,
                email,
                password,
                password_confirmation: passwordConfirmation,
            });
            setSuccess(true);
        } catch (requestError) {
            setError(getErrorMessage(requestError, 'Password gagal diubah. Minta link reset baru.'));
        } finally {
            setBusy(false);
        }
    };

    return (
        <AuthSimpleShell>
            <div className="mt-8">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                    <KeyRound className="h-5 w-5" />
                </div>
                <p className="text-xs font-bold uppercase tracking-[0.17em] text-blue-700">Pemulihan akses</p>
                <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#081633]">
                    Buat password baru
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                    Password baru minimal 8 karakter. Link reset hanya dapat dipakai satu kali.
                </p>
            </div>

            {success ? (
                <div className="mt-6 space-y-4">
                    <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm leading-5 text-emerald-700">
                        <Check className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>Password berhasil diubah. Silakan masuk dengan password baru Anda.</span>
                    </div>
                    <button
                        type="button"
                        onClick={onBack}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/25"
                    >
                        <LockKeyhole className="h-4 w-4" />
                        Masuk ke dashboard
                    </button>
                </div>
            ) : (
                <form onSubmit={submit} className="mt-6 space-y-5">
                    <label className="block">
                        <span className="mb-2 block text-sm font-semibold text-slate-700">Email admin</span>
                        <input
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            readOnly={Boolean(initialEmail)}
                            required
                            className={`w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 ${
                                initialEmail ? 'cursor-not-allowed bg-slate-50 text-slate-500' : 'bg-white text-[#081633]'
                            }`}
                            placeholder="nama@email.com"
                        />
                    </label>

                    <label className="block">
                        <span className="mb-2 block text-sm font-semibold text-slate-700">Password baru</span>
                        <span className="relative block">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="new-password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                required
                                minLength={8}
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-12 text-sm text-[#081633] outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                                placeholder="Minimal 8 karakter"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((value) => !value)}
                                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-400 transition hover:text-slate-700"
                            >
                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                        </span>
                    </label>

                    <label className="block">
                        <span className="mb-2 block text-sm font-semibold text-slate-700">Ulangi password baru</span>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            value={passwordConfirmation}
                            onChange={(event) => setPasswordConfirmation(event.target.value)}
                            required
                            minLength={8}
                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#081633] outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                            placeholder="Ketik ulang password baru"
                        />
                    </label>

                    {error && (
                        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm leading-5 text-rose-700">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={busy}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/25 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                        {busy ? 'Menyimpan...' : 'Simpan password baru'}
                    </button>

                    <button
                        type="button"
                        onClick={onBack}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-slate-500 transition hover:text-slate-700"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Kembali ke halaman masuk
                    </button>
                </form>
            )}
        </AuthSimpleShell>
    );
}

function getCenteredCrop(sourceAspect, targetAspect) {
    const normalizedAspect = targetAspect / sourceAspect;
    const width = normalizedAspect > 1 ? 1 : normalizedAspect;
    const height = normalizedAspect > 1 ? 1 / normalizedAspect : 1;

    return {
        x: (1 - width) / 2,
        y: (1 - height) / 2,
        width,
        height,
    };
}

function createEditedProductImage(file, { rotation, aspect, crop }) {
    return new Promise((resolve, reject) => {
        const sourceUrl = URL.createObjectURL(file);
        const image = new Image();
        const releaseSource = () => URL.revokeObjectURL(sourceUrl);

        image.onerror = () => {
            releaseSource();
            reject(new Error('Gambar tidak dapat dibaca. Coba pilih file gambar lain.'));
        };

        image.onload = () => {
            try {
                const sourceScale = Math.min(1, 2400 / Math.max(image.naturalWidth, image.naturalHeight));
                const sourceWidth = Math.max(1, Math.round(image.naturalWidth * sourceScale));
                const sourceHeight = Math.max(1, Math.round(image.naturalHeight * sourceScale));
                const quarterTurn = Math.abs(rotation) % 180 === 90;
                const rotatedWidth = quarterTurn ? sourceHeight : sourceWidth;
                const rotatedHeight = quarterTurn ? sourceWidth : sourceHeight;
                const rotatedCanvas = document.createElement('canvas');
                rotatedCanvas.width = rotatedWidth;
                rotatedCanvas.height = rotatedHeight;
                const rotatedContext = rotatedCanvas.getContext('2d');

                if (!rotatedContext) {
                    throw new Error('Editor gambar tidak dapat dijalankan di browser ini.');
                }

                rotatedContext.translate(rotatedWidth / 2, rotatedHeight / 2);
                rotatedContext.rotate((rotation * Math.PI) / 180);
                rotatedContext.drawImage(image, -sourceWidth / 2, -sourceHeight / 2, sourceWidth, sourceHeight);

                const normalizedCrop = crop || getCenteredCrop(rotatedWidth / rotatedHeight, aspect);
                const cropLeft = normalizedCrop.x * rotatedWidth;
                const cropTop = normalizedCrop.y * rotatedHeight;
                const cropWidth = normalizedCrop.width * rotatedWidth;
                const cropHeight = normalizedCrop.height * rotatedHeight;
                const outputScale = Math.min(1, 1600 / cropWidth, 1200 / cropHeight);
                const outputWidth = Math.max(1, Math.round(cropWidth * outputScale));
                const outputHeight = Math.max(1, Math.round(cropHeight * outputScale));
                const outputCanvas = document.createElement('canvas');
                outputCanvas.width = outputWidth;
                outputCanvas.height = outputHeight;
                const outputContext = outputCanvas.getContext('2d');

                if (!outputContext) {
                    throw new Error('Editor gambar tidak dapat dijalankan di browser ini.');
                }

                outputContext.fillStyle = '#ffffff';
                outputContext.fillRect(0, 0, outputWidth, outputHeight);
                outputContext.drawImage(
                    rotatedCanvas,
                    cropLeft,
                    cropTop,
                    cropWidth,
                    cropHeight,
                    0,
                    0,
                    outputWidth,
                    outputHeight,
                );
                outputCanvas.toBlob((blob) => {
                    releaseSource();
                    if (!blob) {
                        reject(new Error('Hasil edit gambar gagal dibuat. Silakan coba lagi.'));
                        return;
                    }

                    const baseName = file.name.replace(/\.[^.]+$/, '') || 'product-image';
                    resolve(new File([blob], `${baseName}-edited.jpg`, { type: 'image/jpeg', lastModified: Date.now() }));
                }, 'image/jpeg', 0.9);
            } catch (editError) {
                releaseSource();
                reject(editError);
            }
        };

        image.src = sourceUrl;
    });
}

function ImageEditorModal({ file, initialSettings, onClose, onApply }) {
    const [imageAspect, setImageAspect] = useState(null);
    const [rotation, setRotation] = useState(initialSettings?.rotation || 0);
    const [aspectChoice, setAspectChoice] = useState(initialSettings?.aspectChoice || '4:3');
    const [crop, setCrop] = useState(initialSettings?.crop || null);
    const [applying, setApplying] = useState(false);
    const [error, setError] = useState('');
    const reduceMotion = useReducedMotion();
    const stageRef = useRef(null);
    const dragRef = useRef(null);
    const sourceUrl = useMemo(() => URL.createObjectURL(file), [file]);
    const rotatedAspect = imageAspect
        ? (rotation % 180 === 0 ? imageAspect : 1 / imageAspect)
        : 1;
    const targetAspect = aspectChoice === 'original'
        ? rotatedAspect
        : aspectChoice === '1:1'
            ? 1
            : 4 / 3;

    useEffect(() => () => URL.revokeObjectURL(sourceUrl), [sourceUrl]);

    useEffect(() => {
        if (imageAspect && !crop) {
            setCrop(getCenteredCrop(rotatedAspect, targetAspect));
        }
    }, [crop, imageAspect, rotatedAspect, targetAspect]);

    const updateRotation = (direction) => {
        const nextRotation = (rotation + direction + 360) % 360;
        const nextAspect = nextRotation % 180 === 0 ? imageAspect : 1 / imageAspect;
        setRotation(nextRotation);
        if (imageAspect) {
            const nextTargetAspect = aspectChoice === 'original'
                ? nextAspect
                : aspectChoice === '1:1'
                    ? 1
                    : 4 / 3;
            setCrop(getCenteredCrop(nextAspect, nextTargetAspect));
        }
    };

    const updateAspectChoice = (choice) => {
        setAspectChoice(choice);
        if (imageAspect) {
            const nextTargetAspect = choice === 'original'
                ? rotatedAspect
                : choice === '1:1'
                    ? 1
                    : 4 / 3;
            setCrop(getCenteredCrop(rotatedAspect, nextTargetAspect));
        }
    };

    const startCropPointer = (event, mode) => {
        if (!crop || !stageRef.current) return;
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        const bounds = stageRef.current.getBoundingClientRect();
        dragRef.current = {
            mode,
            clientX: event.clientX,
            clientY: event.clientY,
            crop,
            width: bounds.width,
            height: bounds.height,
        };
    };

    const moveCropPointer = (event) => {
        const drag = dragRef.current;
        if (!drag) return;
        const deltaX = (event.clientX - drag.clientX) / drag.width;
        const deltaY = (event.clientY - drag.clientY) / drag.height;

        if (drag.mode === 'move') {
            setCrop({
                ...drag.crop,
                x: Math.min(1 - drag.crop.width, Math.max(0, drag.crop.x + deltaX)),
                y: Math.min(1 - drag.crop.height, Math.max(0, drag.crop.y + deltaY)),
            });
            return;
        }

        const normalizedAspect = targetAspect / rotatedAspect;
        let width = Math.max(0.08, drag.crop.width + deltaX);
        let height = width / normalizedAspect;
        if (drag.crop.x + width > 1) {
            width = 1 - drag.crop.x;
            height = width / normalizedAspect;
        }
        if (drag.crop.y + height > 1) {
            height = 1 - drag.crop.y;
            width = height * normalizedAspect;
        }
        setCrop({ ...drag.crop, width, height });
    };

    const stopCropPointer = () => {
        dragRef.current = null;
    };

    const applyCrop = async () => {
        if (!crop || !imageAspect) return;
        setApplying(true);
        setError('');

        try {
            const settings = { rotation, aspectChoice, aspect: targetAspect, crop };
            const editedFile = await createEditedProductImage(file, settings);
            onApply(editedFile, settings);
        } catch (applyError) {
            setError(applyError.message || 'Gambar gagal diproses.');
            setApplying(false);
        }
    };

    return (
        <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !applying) onClose();
            }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-[#081633]/75 p-3 sm:p-5"
        >
            <motion.section
                initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
                transition={reduceMotion ? { duration: 0.12 } : modalSpring}
                role="dialog"
                aria-modal="true"
                aria-labelledby="image-editor-title"
                className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-white shadow-2xl"
            >
                <header className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
                    <div>
                        <h2 id="image-editor-title" className="font-display text-lg font-extrabold text-[#081633]">
                            Edit gambar
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">Geser kotak untuk memilih bagian foto, atau tarik sudutnya untuk mengubah ukuran.</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={applying}
                        aria-label="Tutup editor gambar"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </header>

                <div className="flex min-h-[200px] flex-1 items-center justify-center overflow-hidden bg-slate-950 p-4 sm:p-6">
                    <div
                        ref={stageRef}
                        className="relative max-w-full select-none overflow-hidden bg-slate-900"
                        style={{
                            aspectRatio: String(rotatedAspect),
                            width: `min(82vw, 680px, ${rotatedAspect * 48}dvh)`,
                        }}
                    >
                        <img
                            src={sourceUrl}
                            alt="Foto untuk diedit"
                            draggable="false"
                            onLoad={(event) => setImageAspect(event.currentTarget.naturalWidth / event.currentTarget.naturalHeight)}
                            className="absolute left-1/2 top-1/2 max-w-none select-none"
                            style={{
                                width: rotation % 180 === 0 ? '100%' : `${(1 / rotatedAspect) * 100}%`,
                                height: rotation % 180 === 0 ? '100%' : `${rotatedAspect * 100}%`,
                                transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
                            }}
                        />
                        {crop && (
                            <div
                                role="group"
                                tabIndex={0}
                                aria-label="Area crop gambar. Gunakan tombol panah untuk menggeser dan Shift plus tombol panah untuk mengubah ukuran."
                                onKeyDown={(event) => {
                                    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
                                    event.preventDefault();
                                    if (event.shiftKey) {
                                        const normalizedAspect = targetAspect / rotatedAspect;
                                        const maxWidth = Math.min(1 - crop.x, (1 - crop.y) * normalizedAspect);
                                        const delta = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 0.02 : -0.02;
                                        const width = Math.min(maxWidth, Math.max(Math.min(0.08, maxWidth), crop.width + delta));
                                        setCrop({ ...crop, width, height: width / normalizedAspect });
                                        return;
                                    }
                                    const deltaX = event.key === 'ArrowLeft' ? -0.02 : event.key === 'ArrowRight' ? 0.02 : 0;
                                    const deltaY = event.key === 'ArrowUp' ? -0.02 : event.key === 'ArrowDown' ? 0.02 : 0;
                                    setCrop({
                                        ...crop,
                                        x: Math.min(1 - crop.width, Math.max(0, crop.x + deltaX)),
                                        y: Math.min(1 - crop.height, Math.max(0, crop.y + deltaY)),
                                    });
                                }}
                                onPointerDown={(event) => startCropPointer(event, 'move')}
                                onPointerMove={moveCropPointer}
                                onPointerUp={stopCropPointer}
                                onPointerCancel={stopCropPointer}
                                className="absolute cursor-move touch-none border-2 border-white"
                                style={{
                                    left: `${crop.x * 100}%`,
                                    top: `${crop.y * 100}%`,
                                    width: `${crop.width * 100}%`,
                                    height: `${crop.height * 100}%`,
                                    boxShadow: '0 0 0 9999px rgba(8, 22, 51, 0.58)',
                                    touchAction: 'none',
                                }}
                            >
                                <span className="pointer-events-none absolute bottom-0 left-1/3 top-0 border-l border-white/55" />
                                <span className="pointer-events-none absolute bottom-0 left-2/3 top-0 border-l border-white/55" />
                                <span className="pointer-events-none absolute left-0 right-0 top-1/3 border-t border-white/55" />
                                <span className="pointer-events-none absolute left-0 right-0 top-2/3 border-t border-white/55" />
                                <button
                                    type="button"
                                    aria-label="Ubah ukuran crop"
                                    onPointerDown={(event) => startCropPointer(event, 'resize')}
                                    onPointerMove={moveCropPointer}
                                    onPointerUp={stopCropPointer}
                                    onPointerCancel={stopCropPointer}
                                    className="absolute -bottom-1 -right-1 h-7 w-7 cursor-nwse-resize touch-none rounded-tl-xl border-l-2 border-t-2 border-white bg-[#081633]/80"
                                />
                            </div>
                        )}
                    </div>
                </div>

                <footer className="shrink-0 space-y-3 border-t border-slate-100 bg-white px-4 py-4 sm:px-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2" aria-label="Rasio crop">
                            {[
                                { value: '4:3', label: '4:3' },
                                { value: '1:1', label: '1:1' },
                                { value: 'original', label: 'Asli' },
                            ].map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => updateAspectChoice(option.value)}
                                    className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                                        aspectChoice === option.value
                                            ? 'bg-blue-600 text-white shadow-sm'
                                            : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                                    }`}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => updateRotation(-90)}
                                disabled={!imageAspect || applying}
                                aria-label="Putar ke kiri"
                                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-blue-200 hover:text-blue-700 disabled:opacity-50"
                            >
                                <RotateCcw className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => updateRotation(90)}
                                disabled={!imageAspect || applying}
                                aria-label="Putar ke kanan"
                                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-blue-200 hover:text-blue-700 disabled:opacity-50"
                            >
                                <RotateCw className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                    {error && <p role="alert" className="text-sm font-medium text-rose-600">{error}</p>}
                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={applying}
                            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                        >
                            Batal
                        </button>
                        <button
                            type="button"
                            onClick={applyCrop}
                            disabled={!crop || applying}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#081633] px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {applying ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                            {applying ? 'Memproses...' : 'Gunakan gambar'}
                        </button>
                    </div>
                </footer>
            </motion.section>
        </motion.div>
    );
}

function CategoryCombobox({ value, categories, onChange, onQuickCreate, disabled }) {
    const [query, setQuery] = useState('');
    const [creating, setCreating] = useState(false);

    const normalizedCategories = useMemo(() => {
        if (categories && categories.length > 0) {
            return categories;
        }
        return DEFAULT_CATEGORIES.map((name) => ({ name, product_count: 0, is_default: true }));
    }, [categories]);

    const filteredCategories = useMemo(() => {
        const trimmed = query.trim().toLocaleLowerCase('id');
        if (!trimmed) return normalizedCategories;

        return normalizedCategories.filter((cat) =>
            cat.name.toLocaleLowerCase('id').includes(trimmed)
        );
    }, [normalizedCategories, query]);

    const trimmedQuery = query.trim();
    const hasExactMatch = useMemo(
        () =>
            trimmedQuery !== '' &&
            normalizedCategories.some(
                (cat) => cat.name.toLocaleLowerCase('id') === trimmedQuery.toLocaleLowerCase('id')
            ),
        [normalizedCategories, trimmedQuery]
    );
    const canOfferQuickCreate =
        trimmedQuery.length >= 2 &&
        trimmedQuery.toLocaleLowerCase('id') !== 'semua' &&
        !hasExactMatch;

    const handleSelect = async (nextValue) => {
        if (nextValue && typeof nextValue === 'object' && nextValue.__create) {
            setCreating(true);
            const result = await onQuickCreate(nextValue.name);
            setCreating(false);
            if (result?.category) {
                onChange(result.category.name);
                setQuery('');
            }
            return;
        }

        onChange(nextValue || '');
        setQuery('');
    };

    return (
        <Combobox
            value={value}
            onChange={handleSelect}
            onClose={() => setQuery('')}
            disabled={disabled || creating}
            immediate
        >
            <div className="relative">
                <ComboboxInput
                    id="product-category-select"
                    displayValue={(selected) => selected || ''}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Pilih atau ketik untuk mencari kategori..."
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-4 pr-16 text-sm text-[#081633] outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-wait disabled:bg-slate-50"
                />
                <div className="absolute inset-y-0 right-1.5 flex items-center gap-0.5">
                    {value && (
                        <button
                            type="button"
                            onClick={() => {
                                onChange('');
                                setQuery('');
                            }}
                            disabled={disabled || creating}
                            aria-label="Kosongkan pilihan kategori"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    )}
                    <ComboboxButton
                        aria-label="Tampilkan daftar kategori"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                        {creating ? (
                            <LoaderCircle className="h-4 w-4 animate-spin text-blue-600" />
                        ) : (
                            <ChevronsUpDown className="h-4 w-4" />
                        )}
                    </ComboboxButton>
                </div>

                <ComboboxOptions
                    anchor={{ to: 'bottom start', gap: 6 }}
                    className="z-[90] w-[var(--input-width)] max-h-60 overflow-y-auto overscroll-contain rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-[0_20px_50px_-16px_rgba(8,22,51,0.28)] ring-1 ring-slate-900/5 focus:outline-none"
                >
                    {!trimmedQuery && (
                        <ComboboxOption
                            value=""
                            className="group flex cursor-pointer select-none items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm text-slate-600 transition data-[focus]:bg-blue-50 data-[focus]:text-blue-700"
                        >
                            <span className="flex items-center gap-2 font-medium">
                                <Sparkles className="h-3.5 w-3.5 text-slate-400 group-data-[focus]:text-blue-600" />
                                Otomatis (tentukan saat simpan)
                            </span>
                            {value === '' && <Check className="h-4 w-4 text-blue-600" />}
                        </ComboboxOption>
                    )}

                    {filteredCategories.map((cat) => (
                        <ComboboxOption
                            key={cat.id ?? cat.name}
                            value={cat.name}
                            className="group flex cursor-pointer select-none items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm text-[#081633] transition data-[focus]:bg-blue-50 data-[focus]:text-blue-700"
                        >
                            <span className="flex min-w-0 items-center gap-2">
                                <Check
                                    className={`h-4 w-4 shrink-0 text-blue-600 ${
                                        value === cat.name ? 'opacity-100' : 'opacity-0'
                                    }`}
                                />
                                <span className="truncate font-semibold">{cat.name}</span>
                            </span>
                            <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 group-data-[focus]:bg-blue-100 group-data-[focus]:text-blue-700">
                                {cat.product_count ?? 0}
                            </span>
                        </ComboboxOption>
                    ))}

                    {canOfferQuickCreate && (
                        <ComboboxOption
                            value={{ __create: true, name: trimmedQuery }}
                            className="mt-1 flex cursor-pointer select-none items-center gap-2 rounded-xl border border-dashed border-blue-200 bg-blue-50/70 px-3 py-2.5 text-sm font-bold text-blue-700 transition data-[focus]:bg-blue-600 data-[focus]:text-white"
                        >
                            <Plus className="h-4 w-4 shrink-0" />
                            <span className="truncate">Tambah kategori baru “{trimmedQuery}”</span>
                        </ComboboxOption>
                    )}

                    {filteredCategories.length === 0 && !canOfferQuickCreate && (
                        <div className="px-3 py-4 text-center text-xs text-slate-400">
                            Tidak ada kategori yang cocok.
                        </div>
                    )}
                </ComboboxOptions>
            </div>
        </Combobox>
    );
}

function ProductEditor({ product, categories, onCreateCategory, onClose, onSave, busy, error }) {
    const [activeTab, setActiveTab] = useState(0);
    const [name, setName] = useState(product?.name || '');
    const [nameError, setNameError] = useState('');
    const [description, setDescription] = useState(product?.description || '');
    const [category, setCategory] = useState(product?.category || '');
    const [addingCategory, setAddingCategory] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [creatingCategory, setCreatingCategory] = useState(false);
    const [newCategoryError, setNewCategoryError] = useState('');
    const [normalizedTerm, setNormalizedTerm] = useState(product?.normalized_term || '');
    const [manualOverride, setManualOverride] = useState(Boolean(product?.manual_override));
    const [analysis, setAnalysis] = useState(null);
    const [analysisBusy, setAnalysisBusy] = useState(false);
    const [analysisError, setAnalysisError] = useState('');
    const [selectedImage, setSelectedImage] = useState(null);
    const [editedImage, setEditedImage] = useState(null);
    const [imageSettings, setImageSettings] = useState(null);
    const [showImageEditor, setShowImageEditor] = useState(false);
    const [imageEditing, setImageEditing] = useState(false);
    const [imageError, setImageError] = useState('');
    const nameInputRef = useRef(null);
    const cameraInputRef = useRef(null);
    const galleryInputRef = useRef(null);
    const newCategoryInputRef = useRef(null);
    const imageProcessRef = useRef(0);
    const reduceMotion = useReducedMotion();
    useModalBehavior(showImageEditor ? () => setShowImageEditor(false) : onClose, busy);
    const previewUrl = useMemo(() => {
        const previewImage = editedImage || selectedImage;
        if (previewImage) {
            return URL.createObjectURL(previewImage);
        }

        return product?.image_url || null;
    }, [editedImage, product?.image_url, selectedImage]);

    useEffect(() => {
        if (!previewUrl?.startsWith('blob:')) {
            return undefined;
        }

        return () => URL.revokeObjectURL(previewUrl);
    }, [previewUrl]);

    useEffect(() => {
        if (!selectedImage) {
            setEditedImage(null);
            setImageEditing(false);
            setImageError('');
            return undefined;
        }

        const processId = ++imageProcessRef.current;
        setImageEditing(true);
        setImageError('');

        createEditedProductImage(selectedImage, {
            rotation: 0,
            aspect: 4 / 3,
            crop: null,
        })
            .then((image) => {
                if (imageProcessRef.current === processId) setEditedImage(image);
            })
            .catch((editError) => {
                if (imageProcessRef.current === processId) {
                    setEditedImage(null);
                    setImageError(editError.message || 'Gambar gagal diproses.');
                }
            })
            .finally(() => {
                if (imageProcessRef.current === processId) setImageEditing(false);
            });

        return () => {
            imageProcessRef.current += 1;
        };
    }, [selectedImage]);

    const submit = (event) => {
        event.preventDefault();
        if (!name.trim()) {
            setNameError('Nama produk wajib diisi.');
            setActiveTab(0);
            window.setTimeout(() => nameInputRef.current?.focus(), 40);
            return;
        }

        const pendingCategory = addingCategory ? newCategoryName.trim() : '';
        const effectiveCategory = pendingCategory || category;
        const effectiveManualOverride = manualOverride || Boolean(pendingCategory) || Boolean(effectiveCategory);
        const formData = new FormData();
        formData.append('name', name.trim());
        formData.append('description', description);
        formData.append('category', effectiveCategory);
        formData.append('normalized_term', normalizedTerm);
        formData.append('manual_override', effectiveManualOverride ? '1' : '0');
        formData.append('learn_terms', '0');
        if (selectedImage && editedImage) {
            formData.append('image', editedImage);
        }
        onSave(formData, product);
    };

    const handleCreateInlineCategory = async () => {
        const trimmed = newCategoryName.trim();
        if (trimmed.length < 2) {
            setNewCategoryError('Nama kategori minimal 2 karakter.');
            newCategoryInputRef.current?.focus();
            return;
        }

        setCreatingCategory(true);
        setNewCategoryError('');
        const result = await onCreateCategory(trimmed);
        setCreatingCategory(false);

        if (result.error) {
            setNewCategoryError(result.error);
            newCategoryInputRef.current?.focus();
            return;
        }

        setCategory(result.category.name);
        setManualOverride(true);
        setAddingCategory(false);
        setNewCategoryName('');
    };

    const analyzeProduct = async () => {
        if (!name.trim()) {
            setAnalysisError('Isi nama produk di tab Info Produk terlebih dahulu.');
            return;
        }

        setAnalysisBusy(true);
        setAnalysisError('');
        try {
            const formData = new FormData();
            formData.append('name', name);
            formData.append('description', description);
            if (product?.id) formData.append('product_id', String(product.id));
            if (selectedImage && editedImage) formData.append('image', editedImage);

            const response = await axios.post('/dsm-admin/products/analyze', formData);
            const result = response.data.data;
            setAnalysis(result);
            if (!manualOverride) {
                setCategory(result.category || '');
            }
            setNormalizedTerm(result.normalized_term || '');
        } catch (requestError) {
            setAnalysisError(getErrorMessage(requestError, 'Analisis produk gagal. Coba kembali.'));
        } finally {
            setAnalysisBusy(false);
        }
    };

    const handleImageSelection = (event) => {
        const selectedFile = event.target.files?.[0];
        if (selectedFile) {
            setSelectedImage(selectedFile);
            setEditedImage(null);
            setImageSettings(null);
            setImageEditing(true);
            setImageError('');
        }
        event.target.value = '';
    };

    return (
        <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !busy) onClose();
            }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#081633]/55 p-3 sm:p-4"
        >
            <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 42, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 50, scale: 0.98 }}
                transition={reduceMotion ? { duration: 0.12 } : modalSpring}
                role="dialog"
                aria-modal="true"
                aria-labelledby="product-editor-title"
                className="my-auto flex h-[min(86dvh,740px)] max-h-[86dvh] w-full max-w-xl flex-col overflow-hidden rounded-[26px] border border-white/80 bg-white shadow-2xl sm:h-auto sm:max-h-[min(90dvh,880px)] sm:rounded-3xl"
            >
                <TabGroup selectedIndex={activeTab} onChange={setActiveTab} className="flex min-h-0 flex-1 flex-col overflow-hidden">
                    <div className="shrink-0 border-b border-slate-100 bg-gradient-to-b from-[#F8FAFF] to-white px-5 pb-4 pt-5 sm:px-7">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blue-700">
                                    {product ? 'Perbarui informasi' : 'Tambah ke katalog'}
                                </p>
                                <h2 id="product-editor-title" className="mt-1 font-display text-xl font-extrabold text-[#081633]">
                                    {product ? 'Edit produk' : 'Produk baru'}
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={busy}
                                aria-label="Tutup form"
                                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <TabList className="mt-4 grid grid-cols-2 gap-1 rounded-2xl border border-slate-200/70 bg-slate-100/90 p-1">
                            <Tab className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-500 outline-none transition data-[selected]:bg-white data-[selected]:text-[#081633] data-[selected]:shadow-sm focus-visible:ring-2 focus-visible:ring-blue-500 sm:text-sm">
                                <Package className="h-3.5 w-3.5 text-blue-600" />
                                <span>Info Produk</span>
                            </Tab>
                            <Tab className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-500 outline-none transition data-[selected]:bg-white data-[selected]:text-[#081633] data-[selected]:shadow-sm focus-visible:ring-2 focus-visible:ring-blue-500 sm:text-sm">
                                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                                <span>Deteksi &amp; Kamus</span>
                                {analysis && (
                                    <span className="h-2 w-2 rounded-full bg-blue-600" aria-hidden="true" />
                                )}
                            </Tab>
                        </TabList>
                    </div>

                    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col overflow-hidden">
                        <TabPanels className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 sm:py-6">
                            <TabPanel unmount={false} className="space-y-5 focus:outline-none">
                                <label className="block">
                                    <span className="mb-2 block text-sm font-semibold text-slate-700">Nama produk</span>
                                    <input
                                        ref={nameInputRef}
                                        required
                                        maxLength={255}
                                        value={name}
                                        onChange={(event) => {
                                            setName(event.target.value);
                                            if (nameError) setNameError('');
                                        }}
                                        disabled={analysisBusy}
                                        placeholder="Contoh: Lunch Box Kraft ..."
                                        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:ring-4 ${
                                            nameError
                                                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/10'
                                                : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/10'
                                        }`}
                                    />
                                    {nameError && (
                                        <span role="alert" className="mt-1.5 block text-xs font-medium text-rose-600">
                                            {nameError}
                                        </span>
                                    )}
                                </label>

                                <div className="space-y-2.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <label htmlFor="product-category-select" className="text-sm font-semibold text-slate-700">
                                            Kategori
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setAddingCategory((prev) => !prev);
                                                setNewCategoryError('');
                                                window.setTimeout(() => newCategoryInputRef.current?.focus(), 40);
                                            }}
                                            disabled={analysisBusy || busy}
                                            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50/80 px-2.5 py-1 text-xs font-bold text-blue-700 transition hover:bg-blue-100 disabled:opacity-50"
                                        >
                                            {addingCategory ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                                            {addingCategory ? 'Tutup' : 'Kategori baru'}
                                        </button>
                                    </div>

                                    <CategoryCombobox
                                        value={category}
                                        categories={categories}
                                        disabled={analysisBusy || creatingCategory}
                                        onChange={(nextCategory) => {
                                            setCategory(nextCategory);
                                            setManualOverride(Boolean(nextCategory));
                                        }}
                                        onQuickCreate={onCreateCategory}
                                    />

                                    {addingCategory && (
                                        <div className="rounded-2xl border border-blue-200/90 bg-blue-50/60 p-3">
                                            <p className="text-xs font-semibold text-[#081633]">
                                                Tambah kategori ke daftar master
                                            </p>
                                            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                                                <input
                                                    ref={newCategoryInputRef}
                                                    type="text"
                                                    maxLength={100}
                                                    value={newCategoryName}
                                                    onChange={(event) => {
                                                        setNewCategoryName(event.target.value);
                                                        if (newCategoryError) setNewCategoryError('');
                                                    }}
                                                    onKeyDown={(event) => {
                                                        if (event.key === 'Enter') {
                                                            event.preventDefault();
                                                            handleCreateInlineCategory();
                                                        }
                                                    }}
                                                    disabled={creatingCategory}
                                                    placeholder="Contoh: Alat Baking, Botol & Toples..."
                                                    className="min-w-0 flex-1 rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-sm text-[#081633] outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={handleCreateInlineCategory}
                                                    disabled={creatingCategory || !newCategoryName.trim()}
                                                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                                >
                                                    {creatingCategory ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                                                    {creatingCategory ? 'Menyimpan...' : 'Simpan kategori'}
                                                </button>
                                            </div>
                                            {newCategoryError ? (
                                                <p role="alert" className="mt-2 text-xs font-medium text-rose-600">
                                                    {newCategoryError}
                                                </p>
                                            ) : (
                                                <p className="mt-1.5 text-[11px] text-slate-500">
                                                    Kategori baru langsung tersimpan di master dan bisa dipakai terus-menerus.
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <label className="block">
                                    <span className="mb-2 block text-sm font-semibold text-slate-700">Deskripsi / detail produk</span>
                                    <textarea
                                        value={description}
                                        onChange={(event) => setDescription(event.target.value)}
                                        maxLength={2000}
                                        rows={3}
                                        disabled={analysisBusy}
                                        placeholder="Contoh: Ukuran, bahan, isi per kemasan, atau kegunaan produk."
                                        className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                                    />
                                    <span className="mt-1 block text-right text-xs text-slate-400">
                                        {description.length}/2000 karakter
                                    </span>
                                </label>

                                <div>
                                    <span className="mb-2 block text-sm font-semibold text-slate-700">Gambar produk</span>
                                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-dashed border-blue-200 bg-slate-50 text-center">
                                        {previewUrl ? (
                                            <img src={previewUrl} alt="Pratinjau crop gambar produk" className="h-full w-full object-contain" />
                                        ) : (
                                            <span className="flex h-full flex-col items-center justify-center px-6">
                                                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-blue-700 shadow-sm ring-1 ring-blue-100">
                                                    <ImagePlus className="h-5 w-5" />
                                                </span>
                                                <span className="mt-3 text-sm font-bold text-slate-700">Pilih gambar produk</span>
                                                <span className="mt-1 text-xs text-slate-500">JPG, PNG, atau WEBP · Maksimal 5 MB</span>
                                            </span>
                                        )}
                                        {imageEditing && (
                                            <span className="absolute inset-x-3 bottom-3 inline-flex items-center justify-center gap-2 rounded-xl bg-[#081633]/80 px-3 py-2 text-xs font-semibold text-white">
                                                <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                                                Menyiapkan hasil crop…
                                            </span>
                                        )}
                                    </div>
                                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                                        <button
                                            type="button"
                                            onClick={() => galleryInputRef.current?.click()}
                                            disabled={analysisBusy}
                                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                                        >
                                            <ImagePlus className="h-4 w-4" />
                                            Pilih dari galeri
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => cameraInputRef.current?.click()}
                                            disabled={analysisBusy}
                                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 sm:hidden"
                                        >
                                            <Camera className="h-4 w-4" />
                                            Ambil foto
                                        </button>
                                        {selectedImage && (
                                            <button
                                                type="button"
                                                onClick={() => setShowImageEditor(true)}
                                                disabled={imageEditing || analysisBusy}
                                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2"
                                            >
                                                <Crop className="h-4 w-4" />
                                                Edit gambar
                                            </button>
                                        )}
                                    </div>
                                    <input
                                        ref={galleryInputRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleImageSelection}
                                        className="sr-only"
                                    />
                                    <input
                                        ref={cameraInputRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        capture="environment"
                                        onChange={handleImageSelection}
                                        className="sr-only"
                                    />
                                    {product?.image_url && !selectedImage && (
                                        <p className="mt-2 text-xs text-slate-500">
                                            Gambar saat ini akan dipakai jika file baru tidak dipilih.
                                        </p>
                                    )}
                                    {imageError && (
                                        <p role="alert" className="mt-2 text-xs font-medium text-rose-600">{imageError}</p>
                                    )}
                                </div>
                            </TabPanel>

                            <TabPanel unmount={false} className="space-y-5 focus:outline-none">
                                <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-4">
                                    <div className="flex items-start gap-3">
                                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                                            <AlertTriangle className="h-4 w-4" />
                                        </span>
                                        <div>
                                            <p className="text-xs font-bold text-amber-950">
                                                Catatan akurasi deteksi otomatis
                                            </p>
                                            <p className="mt-1 text-xs leading-5 text-amber-900/90">
                                                Deteksi otomatis menggunakan algoritma kamus &amp; AI yang masih terus dikembangkan sehingga <strong>tidak selalu 100% tepat</strong>. Gunakan hanya sebagai bantuan awal dan periksa kembali kategori sebelum menyimpan.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="text-sm font-bold text-[#081633]">Deteksi kategori dari nama produk</p>
                                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                                {name.trim()
                                                    ? <>Menganalisis: <span className="font-semibold text-slate-700">“{name.trim()}”</span></>
                                                    : 'Isi nama produk di tab Info Produk terlebih dahulu.'}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={analyzeProduct}
                                        disabled={analysisBusy || imageEditing || !name.trim()}
                                        className="mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#081633] px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                                    >
                                        {analysisBusy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                                        {analysisBusy ? 'Mendeteksi kategori...' : analysis ? 'Deteksi ulang otomatis' : 'Jalankan deteksi otomatis'}
                                    </button>

                                    {analysisError && (
                                        <p role="alert" className="mt-3 text-xs font-medium text-rose-600">{analysisError}</p>
                                    )}

                                    {analysis && (
                                        <div className="mt-4 space-y-2 rounded-xl border border-blue-100 bg-white p-3.5">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <span className="text-xs font-semibold text-slate-500">Hasil saran kategori</span>
                                                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                                                    Kecocokan {Math.round((analysis.confidence || 0) * 100)}%
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <p className="font-display text-base font-extrabold text-[#081633]">
                                                    {analysis.category}
                                                </p>
                                                {category !== analysis.category ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setCategory(analysis.category || '');
                                                            setManualOverride(false);
                                                        }}
                                                        className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 transition hover:bg-blue-100"
                                                    >
                                                        Terapkan kategori ini
                                                    </button>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                                                        <Check className="h-3.5 w-3.5" />
                                                        Dipakai
                                                    </span>
                                                )}
                                            </div>
                                            {analysis.matched_terms?.length > 0 && (
                                                <p className="text-xs text-slate-500">
                                                    Istilah dikenali: {analysis.matched_terms.join(', ')}
                                                </p>
                                            )}
                                            {(analysis.needs_review || analysis.ai_reason) && (
                                                <p className="text-xs text-amber-700">
                                                    {analysis.needs_review ? 'Disarankan dicek manual. ' : ''}
                                                    {analysis.ai_reason ? `AI (${analysis.ai_provider || '?'}): ${analysis.ai_reason}` : ''}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>

                            </TabPanel>
                        </TabPanels>

                        {error && (
                            <div role="alert" className="mx-5 mb-3 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 sm:mx-7">
                                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <div className="shrink-0 border-t border-slate-100 bg-white px-5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:px-7 sm:py-4">
                            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    disabled={busy}
                                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={busy || analysisBusy || imageEditing || Boolean(imageError) || (selectedImage && !editedImage)}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#081633] px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {busy || imageEditing ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                                    {busy ? 'Menyimpan...' : imageEditing ? 'Memproses gambar...' : product ? 'Simpan perubahan' : 'Tambah produk'}
                                </button>
                            </div>
                        </div>
                    </form>
                </TabGroup>
            </motion.div>
            <AnimatePresence>
                {showImageEditor && selectedImage && (
                    <ImageEditorModal
                        file={selectedImage}
                        initialSettings={imageSettings}
                        onClose={() => setShowImageEditor(false)}
                        onApply={(image, settings) => {
                            imageProcessRef.current += 1;
                            setEditedImage(image);
                            setImageSettings(settings);
                            setImageEditing(false);
                            setImageError('');
                            setShowImageEditor(false);
                        }}
                    />
                )}
            </AnimatePresence>
        </motion.div>
    );
}

function ProductCard({ product, onEdit, onDelete, deleting }) {
    const reduceMotion = useReducedMotion();

    return (
        <motion.article
            layout
            initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.3, ease }}
            className="group overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_8px_24px_-20px_rgba(8,22,51,0.35)] transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_20px_40px_-24px_rgba(37,99,235,0.28)] sm:rounded-2xl"
        >
            <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-slate-100 to-blue-50">
                {product.image_url ? (
                    <img src={product.image_url} alt={product.name} className="h-full w-full object-contain" />
                ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
                        <FileImage className="h-9 w-9 stroke-[1.3]" />
                        <span className="text-xs font-medium">Belum ada gambar</span>
                    </div>
                )}
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/75 bg-white px-2.5 py-1 text-[10px] font-bold text-slate-600 shadow-sm">
                    <Layers3 className="h-3 w-3 text-blue-600" />
                    {product.category}
                </span>
            </div>
            <div className="p-2.5 sm:p-4">
                <h3 title={product.name} className="min-h-10 line-clamp-2 text-xs font-bold leading-5 text-[#081633] sm:min-h-11 sm:text-sm">
                    {product.name}
                </h3>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-100 pt-2.5 sm:mt-4 sm:flex-nowrap sm:pt-3">
                    <span className="text-[10px] text-slate-400 sm:text-[11px]">
                        Diperbarui {new Date(product.updated_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            onClick={() => onEdit(product)}
                            aria-label={`Edit ${product.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-blue-50 hover:text-blue-700"
                        >
                            <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                            type="button"
                            onClick={() => onDelete(product)}
                            disabled={deleting}
                            aria-label={`Hapus ${product.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                        >
                            {deleting ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                        </button>
                    </div>
                </div>
            </div>
        </motion.article>
    );
}

function Dashboard({
    products,
    categories,
    onCreateCategory,
    onUpdateCategory,
    onDeleteCategory,
    onCreate,
    onEdit,
    onDelete,
    onLogout,
    onChangePassword,
    deletingId,
    toast,
    onDismissToast,
}) {
    const [query, setQuery] = useState('');
    const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('Semua');
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [showCategoryManager, setShowCategoryManager] = useState(false);
    const [activeAdminSection, setActiveAdminSection] = useState('admin-summary');
    const searchInputRef = useRef(null);
    const categoryScrollerRef = useRef(null);
    const [categoryScrollEdges, setCategoryScrollEdges] = useState({ start: false, end: false });
    const categoryCounts = useMemo(() => {
        const counts = {};
        products.forEach((product) => {
            if (product.category) {
                counts[product.category] = (counts[product.category] || 0) + 1;
            }
        });
        return counts;
    }, [products]);
    const categoryTabs = useMemo(() => {
        const names = (categories || []).map((item) => item.name).filter(Boolean);
        const list = names.length ? [...names] : [...DEFAULT_CATEGORIES];
        products.forEach((product) => {
            if (product.category && !list.includes(product.category)) {
                list.push(product.category);
            }
        });
        return ['Semua', ...list];
    }, [categories, products]);
    const filteredProducts = useMemo(() => {
        const normalized = query.trim().toLocaleLowerCase('id');

        return products.filter((product) => {
            if (selectedCategoryFilter !== 'Semua' && product.category !== selectedCategoryFilter) {
                return false;
            }
            if (!normalized) return true;
            return `${product.name} ${product.category}`.toLocaleLowerCase('id').includes(normalized);
        });
    }, [products, query, selectedCategoryFilter]);
    const reduceMotion = useReducedMotion();

    useEffect(() => {
        if (selectedCategoryFilter !== 'Semua' && !categoryTabs.includes(selectedCategoryFilter)) {
            setSelectedCategoryFilter('Semua');
        }
    }, [categoryTabs, selectedCategoryFilter]);

    useEffect(() => {
        const scroller = categoryScrollerRef.current;
        if (!scroller) return undefined;

        const updateEdges = () => {
            const maxScroll = scroller.scrollWidth - scroller.clientWidth;
            setCategoryScrollEdges({
                start: scroller.scrollLeft > 4,
                end: maxScroll - scroller.scrollLeft > 4,
            });
        };

        updateEdges();
        scroller.addEventListener('scroll', updateEdges, { passive: true });
        let observer;
        if (typeof ResizeObserver !== 'undefined') {
            observer = new ResizeObserver(updateEdges);
            observer.observe(scroller);
        }
        return () => {
            scroller.removeEventListener('scroll', updateEdges);
            observer?.disconnect();
        };
    }, [categoryTabs]);

    useEffect(() => {
        const sections = ['admin-summary', 'admin-products']
            .map((id) => document.getElementById(id))
            .filter(Boolean);

        if (!sections.length) {
            return undefined;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

                if (visible[0]?.target?.id) {
                    setActiveAdminSection(visible[0].target.id);
                }
            },
            { rootMargin: '-20% 0px -65% 0px', threshold: [0.1, 0.3, 0.6] }
        );

        sections.forEach((section) => observer.observe(section));
        return () => observer.disconnect();
    }, []);

    const navigateToAdminSection = (sectionId) => {
        const section = document.getElementById(sectionId);
        if (!section) return;

        setActiveAdminSection(sectionId);
        section.scrollIntoView({
            behavior: reduceMotion ? 'auto' : 'smooth',
            block: 'start',
        });
    };

    const focusProductSearch = () => {
        navigateToAdminSection('admin-products');
        window.setTimeout(() => {
            searchInputRef.current?.focus({ preventScroll: true });
        }, reduceMotion ? 20 : 320);
    };

    return (
        <div className="min-h-screen bg-[#F5F8FC]">
            <header className="sticky top-0 z-30 border-b border-slate-200/75 bg-white">
                <div className="mx-auto flex h-[68px] max-w-[1480px] items-center justify-between gap-3 px-4 sm:h-[72px] sm:px-7 lg:px-10">
                    <div className="flex min-w-0 items-center gap-3">
                        <span
                            aria-label="Distributor Sukses Makmur"
                            className="flex flex-col justify-center font-display text-[11px] font-extrabold leading-tight tracking-[0.07em] whitespace-nowrap sm:flex-row sm:gap-[0.3em] sm:text-sm lg:text-[19px]"
                        >
                            <span className="text-[#081633]">DISTRIBUTOR</span>
                            <span className="text-[#2563EB]">SUKSES MAKMUR</span>
                        </span>
                    </div>
                    <div className="flex items-center gap-1.5 sm:gap-2.5 md:gap-3">
                        <button
                            type="button"
                            onClick={focusProductSearch}
                            aria-label="Cari produk"
                            title="Cari produk"
                            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 md:hidden"
                        >
                            <Search className="h-4 w-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowCategoryManager(true)}
                            aria-label="Kelola kategori"
                            title="Kelola kategori"
                            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 md:hidden"
                        >
                            <Layers3 className="h-4 w-4" />
                        </button>
                        <a
                            href="/dsm-admin/preview"
                            title="Landing page hanya bisa dibuka dari admin panel"
                            aria-label="Buka landing page"
                            className="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-[#081633] md:inline-flex"
                        >
                            <span>Buka landing page</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                        <button
                            type="button"
                            onClick={() => setShowChangePassword(true)}
                            aria-label="Ubah password"
                            title="Ubah password"
                            className="inline-flex h-11 w-11 items-center justify-center gap-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 md:h-auto md:w-auto md:px-3.5 md:py-2"
                        >
                            <KeyRound className="h-4 w-4 md:h-3.5 md:w-3.5" />
                            <span className="hidden md:inline">Ubah password</span>
                        </button>
                        <button
                            type="button"
                            onClick={onLogout}
                            className="hidden items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 md:inline-flex"
                        >
                            <LogOut className="h-3.5 w-3.5" />
                            <span>Keluar</span>
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-[1480px] px-4 py-7 pb-28 sm:px-7 sm:py-10 sm:pb-28 md:pb-10 lg:px-10">
                <motion.section
                    initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease }}
                    className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-r from-[#081633] via-[#10295B] to-[#1D4ED8] px-6 py-7 text-white shadow-xl shadow-blue-950/10 sm:px-9 sm:py-9"
                >
                    <RepeatingStorePattern
                        className="absolute inset-0 z-0 h-full w-full text-blue-100 opacity-20 sm:opacity-35"
                        style={{
                            maskImage:
                                'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.02) 18%, rgba(0,0,0,0.10) 27%, rgba(0,0,0,0.56) 52%, rgba(0,0,0,0.92) 78%, #000 100%)',
                            WebkitMaskImage:
                                'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.02) 18%, rgba(0,0,0,0.10) 27%, rgba(0,0,0,0.56) 52%, rgba(0,0,0,0.92) 78%, #000 100%)',
                        }}
                    />
                    <div
                        aria-hidden="true"
                        className="dsm-admin-hero-shade pointer-events-none absolute inset-0 z-10"
                    />
                    <motion.div
                        initial={reduceMotion ? false : { opacity: 0, x: 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.75, delay: 0.12, ease }}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 right-0 z-20 flex w-[40%] items-end justify-end opacity-15 sm:w-[65%] sm:opacity-55 lg:w-[70%] lg:opacity-75"
                    >
                        <img
                            src="/images/admin-retail-store.svg"
                            alt=""
                            className="h-full w-full object-contain object-right-bottom"
                        />
                    </motion.div>
                    <div className="relative z-30 max-w-2xl">
                        <div>
                            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-blue-100">
                                <Sparkles className="h-3.5 w-3.5" />
                                Ruang kerja administrator
                            </span>
                            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                                Selamat bekerja.
                            </h1>
                            <p className="mt-2 max-w-md text-sm leading-6 text-blue-100/90">
                                Kelola katalog Sukses Makmur. Kategori otomatis dikenali dari nama produk.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={onCreate}
                            className="mt-5 inline-flex shrink-0 items-center justify-center gap-2.5 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#0B1B3B] shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
                        >
                            <PackagePlus className="h-4 w-4" />
                            Tambah produk
                        </button>
                    </div>
                </motion.section>

                <section id="admin-summary" aria-label="Ringkasan produk" className="mt-6">
                    <motion.div
                        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, ease }}
                        className="relative isolate overflow-hidden rounded-[26px] border border-blue-100/90 bg-gradient-to-r from-white via-white to-[#EFF6FF] shadow-[0_14px_38px_-28px_rgba(37,99,235,0.35)]"
                    >
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full bg-blue-100/60 blur-3xl"
                        />
                        <div className="relative flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6 lg:px-8">
                            <div className="flex items-center gap-4">
                                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/20">
                                    <Package className="h-6 w-6" />
                                </span>
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-blue-700">
                                        Ringkasan katalog
                                    </p>
                                    <h2 className="mt-1 font-display text-lg font-extrabold tracking-tight text-[#081633]">
                                        Total produk
                                    </h2>
                                    <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                                        Semua produk yang tersimpan di katalog DSM.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-end justify-between border-t border-blue-100/80 pt-4 sm:items-center sm:justify-end sm:gap-4 sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0">
                                <span className="text-sm font-medium text-slate-500 sm:hidden">
                                    Produk terdaftar
                                </span>
                                <div className="flex items-baseline gap-2">
                                    <span className="font-display text-5xl font-extrabold leading-none tracking-tight text-[#081633] tabular-nums sm:text-6xl">
                                        {products.length}
                                    </span>
                                    <span className="text-sm font-semibold text-slate-500">produk</span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </section>

                <section id="admin-products" className="mt-9">
                    <div className="mb-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.17em] text-blue-700">Manajemen katalog</p>
                            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#081633]">
                                Produk
                                <span className="ml-2 align-middle text-sm font-semibold text-slate-400">
                                    {filteredProducts.length}
                                </span>
                            </h2>
                        </div>
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                            <label className="relative block w-full sm:w-64 lg:w-72">
                                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    ref={searchInputRef}
                                    value={query}
                                    onChange={(event) => setQuery(event.target.value)}
                                    placeholder="Cari nama atau kategori..."
                                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                                />
                                {query && (
                                    <button
                                        type="button"
                                        onClick={() => setQuery('')}
                                        aria-label="Hapus pencarian"
                                        className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                )}
                            </label>
                            <button
                                type="button"
                                onClick={() => setShowCategoryManager(true)}
                                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                            >
                                <Layers3 className="h-4 w-4 text-blue-600" />
                                <span>Kelola kategori</span>
                            </button>
                        </div>
                    </div>

                    <div
                        ref={categoryScrollerRef}
                        className={`dsm-chip-scroller mb-5 flex items-center gap-1.5 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
                            categoryScrollEdges.start ? 'has-more-start' : ''
                        } ${categoryScrollEdges.end ? 'has-more-end' : ''}`}
                    >
                        {categoryTabs.map((cat) => {
                            const active = selectedCategoryFilter === cat;
                            const count = cat === 'Semua' ? products.length : (categoryCounts[cat] || 0);
                            return (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={(event) => {
                                        setSelectedCategoryFilter(cat);
                                        event.currentTarget.scrollIntoView({
                                            behavior: reduceMotion ? 'auto' : 'smooth',
                                            block: 'nearest',
                                            inline: 'nearest',
                                        });
                                    }}
                                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                                        active
                                            ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                                            : 'border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-blue-700'
                                    }`}
                                >
                                    <span>{cat}</span>
                                    <span
                                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                                            active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                                        }`}
                                    >
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {products.length === 0 ? (
                        <motion.div
                            initial={reduceMotion ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"
                        >
                            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                                <PackagePlus className="h-6 w-6" />
                            </span>
                            <h3 className="mt-4 text-base font-bold text-[#081633]">Belum ada produk</h3>
                            <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-slate-500">
                                Tambahkan produk pertama. Cukup masukkan nama dan gambar; kategori dibuat otomatis atau dipilih sendiri.
                            </p>
                            <button type="button" onClick={onCreate} className="mt-5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700">
                                Tambah produk
                            </button>
                        </motion.div>
                    ) : filteredProducts.length === 0 ? (
                        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center text-sm text-slate-500">
                            <p>
                                Tidak ada produk yang cocok
                                {query ? ` dengan “${query}”` : ''}
                                {selectedCategoryFilter !== 'Semua' ? ` di kategori “${selectedCategoryFilter}”` : ''}.
                            </p>
                            {(query || selectedCategoryFilter !== 'Semua') && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setQuery('');
                                        setSelectedCategoryFilter('Semua');
                                    }}
                                    className="mt-3 inline-flex items-center rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                                >
                                    Reset filter
                                </button>
                            )}
                        </div>
                    ) : (
                        <motion.div layout className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
                            <AnimatePresence mode="popLayout">
                                {filteredProducts.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                        onEdit={onEdit}
                                        onDelete={onDelete}
                                        deleting={deletingId === product.id}
                                    />
                                ))}
                            </AnimatePresence>
                        </motion.div>
                    )}
                </section>
            </main>

            <nav aria-label="Navigasi admin" className="dsm-admin-bottom-nav md:hidden">
                <button
                    type="button"
                    onClick={() => navigateToAdminSection('admin-summary')}
                    aria-current={activeAdminSection === 'admin-summary' ? 'location' : undefined}
                    className={`dsm-admin-bottom-nav__item ${
                        activeAdminSection === 'admin-summary' ? 'is-active' : ''
                    }`}
                >
                    <Home aria-hidden="true" className="dsm-admin-bottom-nav__icon" />
                    <span>Ringkasan</span>
                </button>
                <button
                    type="button"
                    onClick={() => navigateToAdminSection('admin-products')}
                    aria-current={activeAdminSection === 'admin-products' ? 'location' : undefined}
                    className={`dsm-admin-bottom-nav__item ${
                        activeAdminSection === 'admin-products' ? 'is-active' : ''
                    }`}
                >
                    <Package aria-hidden="true" className="dsm-admin-bottom-nav__icon" />
                    <span>Produk</span>
                </button>
                <motion.button
                    type="button"
                    onClick={onCreate}
                    whileHover={reduceMotion ? undefined : { y: -4, scale: 1.03 }}
                    whileTap={{ scale: 0.95 }}
                    className="dsm-admin-bottom-nav__item dsm-admin-bottom-nav__add"
                >
                    <Plus aria-hidden="true" className="dsm-admin-bottom-nav__add-icon" />
                    <span>Tambah</span>
                </motion.button>
                <a
                    href="/dsm-admin/preview"
                    className="dsm-admin-bottom-nav__item"
                >
                    <ArrowUpRight aria-hidden="true" className="dsm-admin-bottom-nav__icon" />
                    <span>Landing</span>
                </a>
                <button
                    type="button"
                    onClick={onLogout}
                    className="dsm-admin-bottom-nav__item"
                >
                    <LogOut aria-hidden="true" className="dsm-admin-bottom-nav__icon" />
                    <span>Keluar</span>
                </button>
            </nav>

            <AnimatePresence>
                {toast && (
                    <motion.div
                        initial={{ opacity: 0, y: 12, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8 }}
                        role="status"
                        className={`fixed bottom-24 right-4 z-[60] flex max-w-[calc(100%-2rem)] items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold shadow-xl md:bottom-5 md:right-5 ${
                            toast.type === 'error'
                                ? 'border-rose-200 bg-white text-rose-700'
                                : 'border-emerald-200 bg-white text-emerald-700'
                        }`}
                    >
                        {toast.type === 'error' ? <AlertCircle className="h-4 w-4 shrink-0" /> : <Check className="h-4 w-4 shrink-0" />}
                        <span>{toast.message}</span>
                        <button
                            type="button"
                            onClick={onDismissToast}
                            aria-label="Tutup notifikasi"
                            className="ml-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {showChangePassword && (
                    <ChangePasswordDialog
                        key="change-password"
                        onClose={() => setShowChangePassword(false)}
                        onSubmit={onChangePassword}
                    />
                )}
            </AnimatePresence>

            <AnimatePresence>
                {showCategoryManager && (
                    <CategoryManagerDialog
                        key="category-manager"
                        categories={categories}
                        onClose={() => setShowCategoryManager(false)}
                        onCreate={onCreateCategory}
                        onUpdate={onUpdateCategory}
                        onDelete={onDeleteCategory}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}

function CategoryManagerDialog({ categories, onClose, onCreate, onUpdate, onDelete }) {
    const [newName, setNewName] = useState('');
    const [createBusy, setCreateBusy] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [editingName, setEditingName] = useState('');
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);
    const [rowBusyId, setRowBusyId] = useState(null);
    const [error, setError] = useState('');
    const reduceMotion = useReducedMotion();
    const isBusy = createBusy || rowBusyId !== null;
    useModalBehavior(onClose, isBusy);

    const handleCreate = async (event) => {
        event.preventDefault();
        const trimmed = newName.trim();
        if (trimmed.length < 2) {
            setError('Nama kategori minimal 2 karakter.');
            return;
        }

        setCreateBusy(true);
        setError('');
        const result = await onCreate(trimmed);
        setCreateBusy(false);

        if (result.error) {
            setError(result.error);
            return;
        }

        setNewName('');
    };

    const handleUpdate = async (category) => {
        const trimmed = editingName.trim();
        if (trimmed.length < 2) {
            setError('Nama kategori minimal 2 karakter.');
            return;
        }

        setRowBusyId(category.id);
        setError('');
        const message = await onUpdate(category, trimmed);
        setRowBusyId(null);

        if (message) {
            setError(message);
            return;
        }

        setEditingId(null);
        setEditingName('');
    };

    const handleDelete = async (category, reassign = false) => {
        if (category.product_count > 0 && !reassign) {
            setConfirmDeleteId(category.id);
            setError('');
            return;
        }

        setRowBusyId(category.id);
        setError('');
        const message = await onDelete(category, reassign);
        setRowBusyId(null);

        if (message) {
            setError(message);
            return;
        }

        setConfirmDeleteId(null);
    };

    return (
        <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !isBusy) onClose();
            }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4"
        >
            <motion.section
                initial={reduceMotion ? false : { opacity: 0, y: 36, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 44, scale: 0.98 }}
                transition={reduceMotion ? { duration: 0.12 } : modalSpring}
                role="dialog"
                aria-modal="true"
                aria-labelledby="category-manager-title"
                onMouseDown={(event) => event.stopPropagation()}
                className="flex max-h-[82dvh] w-full max-w-lg flex-col overflow-hidden rounded-[24px] border border-white bg-white shadow-2xl sm:max-h-[min(90dvh,760px)] sm:rounded-3xl"
            >
                <div className="shrink-0 border-b border-slate-100 px-5 py-5 sm:px-7">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3.5">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100 text-blue-700 ring-1 ring-blue-100">
                                <Layers3 className="h-5 w-5" />
                            </span>
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-700">Master kategori</p>
                                <h2 id="category-manager-title" className="mt-0.5 font-display text-xl font-extrabold text-[#081633]">
                                    Kelola kategori
                                </h2>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isBusy}
                            aria-label="Tutup dialog"
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                    <p className="mt-3 text-xs leading-5 text-slate-500 sm:text-sm">
                        Kategori baru langsung tersimpan di daftar master dan otomatis tampil di katalog landing page.
                    </p>

                    <form onSubmit={handleCreate} className="mt-4 flex flex-col gap-2 sm:flex-row">
                        <input
                            type="text"
                            maxLength={100}
                            value={newName}
                            onChange={(event) => {
                                setNewName(event.target.value);
                                if (error) setError('');
                            }}
                            disabled={createBusy}
                            placeholder="Tambah kategori baru (mis. Alat Baking)"
                            className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#081633] outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                        />
                        <button
                            type="submit"
                            disabled={createBusy || !newName.trim()}
                            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#081633] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {createBusy ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                            {createBusy ? 'Menambah...' : 'Tambah'}
                        </button>
                    </form>

                    {error && (
                        <div role="alert" className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">
                            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}
                </div>

                <div className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain px-5 py-4 sm:px-7">
                    {categories.map((cat) => {
                        const isEditing = editingId === cat.id;
                        const isConfirmingDelete = confirmDeleteId === cat.id;
                        const isRowBusy = rowBusyId === cat.id;

                        return (
                            <div
                                key={cat.id ?? cat.name}
                                className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3"
                            >
                                {isEditing ? (
                                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                        <input
                                            type="text"
                                            maxLength={100}
                                            value={editingName}
                                            onChange={(event) => setEditingName(event.target.value)}
                                            disabled={isRowBusy}
                                            className="min-w-0 flex-1 rounded-xl border border-blue-300 bg-white px-3 py-2 text-sm text-[#081633] outline-none focus:ring-4 focus:ring-blue-500/10"
                                        />
                                        <div className="flex items-center justify-end gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingId(null);
                                                    setEditingName('');
                                                }}
                                                disabled={isRowBusy}
                                                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                            >
                                                Batal
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleUpdate(cat)}
                                                disabled={isRowBusy || !editingName.trim()}
                                                className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-60"
                                            >
                                                {isRowBusy && <LoaderCircle className="h-3 w-3 animate-spin" />}
                                                Simpan
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <span className="truncate text-sm font-bold text-[#081633]">{cat.name}</span>
                                                <span
                                                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                                                        cat.is_default
                                                            ? 'bg-slate-200/80 text-slate-600'
                                                            : 'bg-blue-100 text-blue-700'
                                                    }`}
                                                >
                                                    {cat.is_default ? 'Bawaan' : 'Kustom'}
                                                </span>
                                            </div>
                                            <p className="mt-0.5 text-xs text-slate-500">
                                                {cat.product_count ?? 0} produk
                                            </p>
                                        </div>

                                        {!cat.is_default && (
                                            <div className="flex shrink-0 items-center gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setEditingId(cat.id);
                                                        setEditingName(cat.name);
                                                        setConfirmDeleteId(null);
                                                        setError('');
                                                    }}
                                                    disabled={isBusy}
                                                    aria-label={`Ubah nama kategori ${cat.name}`}
                                                    className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50"
                                                >
                                                    <Pencil className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(cat, false)}
                                                    disabled={isBusy}
                                                    aria-label={`Hapus kategori ${cat.name}`}
                                                    className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                                                >
                                                    {isRowBusy ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {isConfirmingDelete && (
                                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                                        <span>Pindahkan {cat.product_count} produk ke “Lainnya” &amp; hapus?</span>
                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => setConfirmDeleteId(null)}
                                                disabled={isRowBusy}
                                                className="rounded-lg border border-amber-200 bg-white px-2.5 py-1 font-semibold text-slate-600"
                                            >
                                                Batal
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(cat, true)}
                                                disabled={isRowBusy}
                                                className="rounded-lg bg-rose-600 px-2.5 py-1 font-bold text-white hover:bg-rose-700"
                                            >
                                                Ya, hapus
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </motion.section>
        </motion.div>
    );
}

function ChangePasswordDialog({ onClose, onSubmit }) {
    const [currentPassword, setCurrentPassword] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const reduceMotion = useReducedMotion();
    useModalBehavior(onClose, busy);

    const submit = async (event) => {
        event.preventDefault();
        setBusy(true);
        setError('');

        const message = await onSubmit({
            current_password: currentPassword,
            password,
            password_confirmation: passwordConfirmation,
        });

        if (message) {
            setError(message);
            setBusy(false);
            return;
        }

        onClose();
    };

    return (
        <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !busy) onClose();
            }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4"
        >
            <motion.section
                initial={reduceMotion ? false : { opacity: 0, y: 36, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 44, scale: 0.98 }}
                transition={reduceMotion ? { duration: 0.12 } : modalSpring}
                role="dialog"
                aria-modal="true"
                aria-labelledby="change-password-title"
                onMouseDown={(event) => event.stopPropagation()}
                className="flex max-h-[80dvh] w-full max-w-md flex-col overflow-hidden rounded-[24px] border border-white bg-white shadow-2xl sm:max-h-[min(90dvh,760px)] sm:rounded-3xl"
            >
                <div className="shrink-0 border-b border-slate-100 px-5 py-5 sm:px-8 sm:py-7">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-4">
                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100 text-blue-700 ring-1 ring-blue-100">
                                <KeyRound className="h-5 w-5" />
                            </span>
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-700">Keamanan akun</p>
                                <h2 id="change-password-title" className="mt-1 font-display text-xl font-extrabold text-[#081633]">
                                    Ubah password
                                </h2>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={busy}
                            aria-label="Tutup dialog"
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                    <p className="mt-4 text-sm leading-6 text-slate-500">
                        Verifikasi password saat ini untuk menjaga keamanan akun admin.
                    </p>
                </div>

                <form onSubmit={submit} className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-5 sm:px-8">
                    <label className="block">
                        <span className="mb-2 block text-sm font-semibold text-slate-700">Password saat ini</span>
                        <input
                            type="password"
                            autoComplete="current-password"
                            value={currentPassword}
                            onChange={(event) => setCurrentPassword(event.target.value)}
                            required
                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#081633] outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                        />
                    </label>
                    <label className="block">
                        <span className="mb-2 block text-sm font-semibold text-slate-700">Password baru</span>
                        <input
                            type="password"
                            autoComplete="new-password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            required
                            minLength={8}
                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#081633] outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                            placeholder="Minimal 8 karakter"
                        />
                    </label>
                    <label className="block">
                        <span className="mb-2 block text-sm font-semibold text-slate-700">Ulangi password baru</span>
                        <input
                            type="password"
                            autoComplete="new-password"
                            value={passwordConfirmation}
                            onChange={(event) => setPasswordConfirmation(event.target.value)}
                            required
                            minLength={8}
                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#081633] outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                        />
                    </label>

                    {error && (
                        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm leading-5 text-rose-700">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <div className="sticky bottom-0 -mx-5 flex flex-col-reverse gap-2 border-t border-slate-100 bg-white px-5 pb-2 pt-4 sm:static sm:mx-0 sm:flex-row sm:bg-white sm:px-0 sm:pb-0">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={busy}
                            className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-60"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={busy}
                            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-4 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-70"
                        >
                            {busy && <LoaderCircle className="h-4 w-4 animate-spin" />}
                            {busy ? 'Menyimpan...' : 'Simpan password'}
                        </button>
                    </div>
                </form>
            </motion.section>
        </motion.div>
    );
}

function DeleteProductDialog({ product, onClose, onConfirm, busy, error }) {
    const reduceMotion = useReducedMotion();
    useModalBehavior(onClose, busy);

    return (
        <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !busy) onClose();
            }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4"
        >
            <motion.section
                initial={reduceMotion ? false : { opacity: 0, y: 36, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 44, scale: 0.98 }}
                transition={reduceMotion ? { duration: 0.12 } : modalSpring}
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-product-title"
                onMouseDown={(event) => event.stopPropagation()}
                className="w-full max-w-md rounded-[24px] border border-white bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-8"
            >
                <div className="mb-5 flex items-start justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-50 to-orange-50 text-rose-600 ring-1 ring-rose-100">
                        <Trash2 className="h-5 w-5" />
                    </span>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={busy}
                        aria-label="Tutup dialog"
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-rose-600">Konfirmasi penghapusan</p>
                <h2 id="delete-product-title" className="mt-1 font-display text-xl font-extrabold text-[#081633]">
                    Hapus produk ini?
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                    Produk <span className="font-semibold text-slate-700">“{product.name}”</span> dan gambarnya akan dihapus dari katalog. Tindakan ini tidak dapat dibatalkan.
                </p>

                {error && (
                    <div role="alert" className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm leading-5 text-rose-700">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={busy}
                        className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                        Batal
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={busy}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-rose-600/20 transition hover:from-rose-700 hover:to-red-700 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                        {busy ? 'Menghapus...' : 'Hapus produk'}
                    </button>
                </div>
            </motion.section>
        </motion.div>
    );
}

function AdminAnalyticsDashboard() {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const reduceMotion = useReducedMotion();

    const loadAnalytics = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const response = await axios.get('/dsm-admin/insights/data');
            setAnalytics(response.data);
        } catch (requestError) {
            setError(getErrorMessage(requestError, 'Data pantauan gagal dimuat.'));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadAnalytics();
    }, [loadAnalytics]);

    const numberFormat = new Intl.NumberFormat('id-ID');
    const stats = analytics
        ? [
              {
                  label: 'Sesi unik hari ini',
                  value: analytics.today.unique_visitors,
                  detail: 'Dihitung sekali per sesi setiap hari',
                  Icon: Users,
                  color: 'text-blue-700 bg-blue-50',
              },
              {
                  label: 'Page views hari ini',
                  value: analytics.today.page_views,
                  detail: 'Jumlah halaman utama berhasil dimuat',
                  Icon: Eye,
                  color: 'text-indigo-700 bg-indigo-50',
              },
              {
                  label: 'Sesi unik · 7 hari',
                  value: analytics.last_7_days.unique_visitors,
                  detail: 'Akumulasi sesi unik per hari',
                  Icon: CalendarDays,
                  color: 'text-violet-700 bg-violet-50',
              },
              {
                  label: 'Page views · 7 hari',
                  value: analytics.last_7_days.page_views,
                  detail: 'Jumlah pemuatan halaman utama',
                  Icon: BarChart3,
                  color: 'text-emerald-700 bg-emerald-50',
              },
              {
                  label: 'Sesi unik · 30 hari',
                  value: analytics.last_30_days.unique_visitors,
                  detail: 'Akumulasi sesi unik per hari',
                  Icon: Users,
                  color: 'text-cyan-700 bg-cyan-50',
              },
              {
                  label: 'Page views · 30 hari',
                  value: analytics.last_30_days.page_views,
                  detail: 'Jumlah pemuatan halaman utama',
                  Icon: BarChart3,
                  color: 'text-amber-700 bg-amber-50',
              },
          ]
        : [];
    const maxPageViews = Math.max(1, ...(analytics?.daily || []).map((day) => day.page_views));
    const formatDate = (date) =>
        new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(
            new Date(`${date}T00:00:00`)
        );

    return (
        <main className="min-h-screen bg-[#F5F8FC] px-4 py-6 pb-10 sm:px-7 sm:py-9 lg:px-10">
            <div className="mx-auto max-w-6xl">
                <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
                    <a
                        href="/dsm-admin"
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-700"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Kembali ke admin
                    </a>
                    <div className="flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Pantauan privat
                    </div>
                </header>

                <motion.section
                    initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease }}
                    className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
                >
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
                            Analitik landing page
                        </p>
                        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-[#081633] sm:text-4xl">
                            Pantauan pengunjung
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                            Statistik halaman utama. Pengunjung unik dihitung per sesi dan per hari;
                            tidak menyimpan IP, nama, atau data perangkat.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={loadAnalytics}
                        disabled={loading}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-700 disabled:cursor-wait disabled:opacity-60"
                    >
                        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                        Muat ulang
                    </button>
                </motion.section>

                {error && (
                    <div
                        role="alert"
                        className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"
                    >
                        <span>{error}</span>
                        <button
                            type="button"
                            onClick={loadAnalytics}
                            className="rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold"
                        >
                            Coba lagi
                        </button>
                    </div>
                )}

                <section aria-label="Ringkasan kunjungan" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {stats.map(({ label, value, detail, Icon, color }) => (
                        <motion.article
                            key={label}
                            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, ease }}
                            className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs font-semibold text-slate-500">{label}</p>
                                    <p className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#081633] tabular-nums">
                                        {loading ? '—' : numberFormat.format(value)}
                                    </p>
                                </div>
                                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${color}`}>
                                    <Icon className="h-5 w-5" />
                                </span>
                            </div>
                            <p className="mt-3 text-[11px] leading-5 text-slate-400">{detail}</p>
                        </motion.article>
                    ))}
                </section>

                <section className="mt-5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6">
                    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h2 className="font-display text-lg font-extrabold text-[#081633]">
                                Tren 30 hari
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Perbandingan page views dan sesi unik setiap hari
                            </p>
                        </div>
                        <div className="flex items-center gap-4 text-[11px] font-semibold text-slate-500">
                            <span className="inline-flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-sm bg-blue-600" />
                                Views
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-sm bg-cyan-400" />
                                Sesi unik
                            </span>
                        </div>
                    </div>

                    {loading && !analytics ? (
                        <div className="flex h-48 items-center justify-center gap-2 text-sm font-semibold text-slate-400">
                            <RefreshCw className="h-4 w-4 animate-spin" />
                            Memuat statistik...
                        </div>
                    ) : (
                        <div>
                            <div
                                role="img"
                                aria-label="Grafik kunjungan landing page selama 30 hari"
                                className="flex h-44 items-end gap-1 border-b border-slate-200 px-1"
                            >
                                {analytics?.daily.map((day) => {
                                    const viewsHeight = (day.page_views / maxPageViews) * 100;
                                    const visitorsHeight = (day.unique_visitors / maxPageViews) * 100;

                                    return (
                                        <div
                                            key={day.date}
                                            title={`${formatDate(day.date)}: ${numberFormat.format(day.page_views)} views, ${numberFormat.format(day.unique_visitors)} sesi unik`}
                                            className="group flex h-full min-w-0 flex-1 items-end justify-center gap-0.5"
                                        >
                                            <span
                                                className="w-[42%] min-w-[2px] rounded-t-sm bg-blue-600 transition-[height] duration-500 group-hover:bg-blue-700"
                                                style={{ height: `${viewsHeight}%` }}
                                            />
                                            <span
                                                className="w-[42%] min-w-[2px] rounded-t-sm bg-cyan-400 transition-[height] duration-500 group-hover:bg-cyan-500"
                                                style={{ height: `${visitorsHeight}%` }}
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="mt-2 flex justify-between text-[10px] font-medium text-slate-400">
                                <span>{analytics?.daily[0] ? formatDate(analytics.daily[0].date) : ''}</span>
                                <span>{analytics?.daily[14] ? formatDate(analytics.daily[14].date) : ''}</span>
                                <span>{analytics?.daily[29] ? formatDate(analytics.daily[29].date) : ''}</span>
                            </div>
                            <p className="mt-4 text-[11px] leading-5 text-slate-400">
                                Sesi unik dijumlahkan per hari, sehingga sesi dari orang yang sama pada
                                hari berbeda dapat terhitung kembali.
                            </p>
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}

function AdminApp() {
    const resetContext = useMemo(() => getResetContext(), []);
    const isAnalyticsPage = window.location.pathname.replace(/\/$/, '') === '/dsm-admin/insights';
    const [authView, setAuthView] = useState(resetContext ? 'reset' : 'login');
    const [checkingSession, setCheckingSession] = useState(true);
    const [authenticated, setAuthenticated] = useState(false);
    const [loginBusy, setLoginBusy] = useState(false);
    const [loginError, setLoginError] = useState('');
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [listError, setListError] = useState('');
    const [editorProduct, setEditorProduct] = useState(undefined);
    const [saveBusy, setSaveBusy] = useState(false);
    const [saveError, setSaveError] = useState('');
    const [deletingId, setDeletingId] = useState(null);
    const [deleteCandidate, setDeleteCandidate] = useState(null);
    const [deleteError, setDeleteError] = useState('');
    const [toast, setToast] = useState(null);
    const reduceMotion = useReducedMotion();

    useEffect(() => {
        let cancelled = false;
        axios
            .get('/dsm-admin/session')
            .then((response) => {
                if (!cancelled) setAuthenticated(response.data.authenticated);
            })
            .catch(() => {
                if (!cancelled) setLoginError('Status sesi admin tidak dapat diperiksa. Muat ulang halaman untuk mencoba kembali.');
            })
            .finally(() => {
                if (!cancelled) setCheckingSession(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        if (!authenticated || isAnalyticsPage) return undefined;

        const handleAdminShortcut = (event) => {
            const target = event.target;
            const isTypingTarget =
                target instanceof HTMLElement &&
                (target.isContentEditable || target.closest('input, textarea, select, [contenteditable="true"]'));

            if (
                isTypingTarget ||
                !event.ctrlKey ||
                !event.shiftKey ||
                event.altKey ||
                event.metaKey ||
                event.key.toLowerCase() !== 'y'
            ) {
                return;
            }

            event.preventDefault();
            window.location.assign('/dsm-admin/insights');
        };

        window.addEventListener('keydown', handleAdminShortcut);
        return () => window.removeEventListener('keydown', handleAdminShortcut);
    }, [authenticated, isAnalyticsPage]);

    const broadcastCatalogUpdate = () => {
        try {
            window.localStorage.setItem('dsm-products-updated', `${Date.now()}-${Math.random()}`);
        } catch {
            // Admin list tetap diperbarui meski storage browser dinonaktifkan.
        }
    };

    const refreshCatalog = async () => {
        const response = await axios.get('/dsm-admin/products');
        setProducts(response.data.data);
        if (Array.isArray(response.data.categories)) {
            setCategories(response.data.categories);
        }
    };

    useEffect(() => {
        if (!authenticated || isAnalyticsPage) return undefined;

        let cancelled = false;
        axios
            .get('/dsm-admin/products')
            .then((response) => {
                if (!cancelled) {
                    setProducts(response.data.data);
                    setCategories(response.data.categories || []);
                    setListError('');
                }
            })
            .catch((error) => {
                if (!cancelled) {
                    if (error.response?.status === 401) {
                        setAuthenticated(false);
                        setLoginError(error.response?.data?.message || '');
                    }
                    setListError(getErrorMessage(error, 'Produk gagal dimuat. Coba muat ulang halaman.'));
                }
            });

        return () => {
            cancelled = true;
        };
    }, [authenticated, isAnalyticsPage]);

    useEffect(() => {
        if (!toast) return undefined;
        const timer = window.setTimeout(() => setToast(null), 3200);
        return () => window.clearTimeout(timer);
    }, [toast]);

    const handleLogin = (credentials) => async (event) => {
        event.preventDefault();
        setLoginBusy(true);
        setLoginError('');
        try {
            await axios.post('/dsm-admin/login', credentials);
            window.history.replaceState({}, '', '/dsm-admin');
            setAuthView('login');
            setListError('');
            setAuthenticated(true);
        } catch (error) {
            setLoginError(getErrorMessage(error, 'Tidak dapat masuk. Silakan coba kembali.'));
        } finally {
            setLoginBusy(false);
        }
    };

    const handleBackToLogin = () => {
        window.history.replaceState({}, '', '/dsm-admin');
        setAuthView('login');
        setLoginError('');
    };

    const handleLogout = async () => {
        try {
            await axios.post('/dsm-admin/logout');
            window.location.assign('/');
        } catch (error) {
            setToast({ type: 'error', message: getErrorMessage(error, 'Gagal keluar. Coba kembali.') });
        }
    };

    const handleChangePassword = async (credentials) => {
        try {
            await axios.post('/dsm-admin/change-password', credentials);
            setToast({ type: 'success', message: 'Password berhasil diubah.' });
            return '';
        } catch (error) {
            if (error.response?.status === 401) {
                setAuthenticated(false);
                setLoginError(error.response?.data?.message || '');
            }

            return getErrorMessage(error, 'Password gagal diubah. Coba kembali.');
        }
    };

    const handleCreateCategory = async (name) => {
        try {
            const response = await axios.post('/dsm-admin/categories', { name });
            const created = response.data.data;
            await refreshCatalog();
            broadcastCatalogUpdate();
            setToast({ type: 'success', message: `Kategori “${created.name}” ditambahkan.` });
            return { category: created, error: '' };
        } catch (error) {
            if (error.response?.status === 401) {
                setAuthenticated(false);
                setLoginError(error.response?.data?.message || '');
            }
            return { category: null, error: getErrorMessage(error, 'Kategori gagal ditambahkan.') };
        }
    };

    const handleUpdateCategory = async (category, name) => {
        try {
            const response = await axios.put(`/dsm-admin/categories/${category.id}`, { name });
            await refreshCatalog();
            broadcastCatalogUpdate();
            setToast({ type: 'success', message: `Kategori diperbarui menjadi “${response.data.data.name}”.` });
            return '';
        } catch (error) {
            if (error.response?.status === 401) {
                setAuthenticated(false);
                setLoginError(error.response?.data?.message || '');
            }
            return getErrorMessage(error, 'Kategori gagal diperbarui.');
        }
    };

    const handleDeleteCategory = async (category, reassign = false) => {
        try {
            await axios.delete(`/dsm-admin/categories/${category.id}`, {
                params: reassign ? { reassign: 1 } : undefined,
            });
            await refreshCatalog();
            broadcastCatalogUpdate();
            setToast({ type: 'success', message: `Kategori “${category.name}” dihapus.` });
            return '';
        } catch (error) {
            if (error.response?.status === 401) {
                setAuthenticated(false);
                setLoginError(error.response?.data?.message || '');
            }
            return getErrorMessage(error, 'Kategori gagal dihapus.');
        }
    };

    const openEditor = (product = null) => {
        setSaveError('');
        setEditorProduct(product);
    };

    const handleSave = async (formData, product) => {
        setSaveBusy(true);
        setSaveError('');
        try {
            if (product) {
                formData.append('_method', 'PUT');
                const response = await axios.post(`/dsm-admin/products/${product.id}`, formData);
                setProducts((current) => current.map((item) => (item.id === product.id ? response.data.data : item)));
                setToast({ type: 'success', message: 'Perubahan produk berhasil disimpan.' });
            } else {
                const response = await axios.post('/dsm-admin/products', formData);
                setProducts((current) => [response.data.data, ...current]);
                setToast({ type: 'success', message: 'Produk baru berhasil ditambahkan.' });
            }
            setEditorProduct(undefined);
            broadcastCatalogUpdate();
            refreshCatalog().catch(() => {});
        } catch (error) {
            const message = getErrorMessage(error, 'Produk gagal disimpan. Coba kembali.');
            if (error.response?.status === 401) {
                setAuthenticated(false);
                setLoginError(error.response?.data?.message || '');
                setEditorProduct(undefined);
            } else {
                setSaveError(message);
            }
        } finally {
            setSaveBusy(false);
        }
    };

    const handleDelete = (product) => {
        setDeleteError('');
        setDeleteCandidate(product);
    };

    const confirmDelete = async () => {
        if (!deleteCandidate || deletingId !== null) return;

        const product = deleteCandidate;
        setDeletingId(product.id);
        setDeleteError('');
        try {
            await axios.delete(`/dsm-admin/products/${product.id}`);
            setProducts((current) => current.filter((item) => item.id !== product.id));
            setToast({ type: 'success', message: 'Produk berhasil dihapus.' });
            setDeleteCandidate(null);
            broadcastCatalogUpdate();
            try {
                await refreshCatalog();
            } catch (refreshError) {
                if (refreshError.response?.status === 401) {
                    setAuthenticated(false);
                    setLoginError(refreshError.response?.data?.message || '');
                } else {
                    setToast({ type: 'error', message: 'Produk terhapus, tetapi daftar belum dapat dimuat ulang.' });
                }
            }
        } catch (error) {
            if (error.response?.status === 401) {
                setAuthenticated(false);
                setLoginError(error.response?.data?.message || '');
                setDeleteCandidate(null);
            } else {
                setDeleteError(getErrorMessage(error, 'Produk gagal dihapus. Coba kembali.'));
            }
        } finally {
            setDeletingId(null);
        }
    };

    if (authView === 'reset' && resetContext) {
        return <ResetPasswordScreen token={resetContext.token} email={resetContext.email} onBack={handleBackToLogin} />;
    }

    if (checkingSession) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#F5F8FF]">
                <motion.div
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center gap-3 text-sm font-semibold text-slate-500"
                >
                    <LoaderCircle className="h-7 w-7 animate-spin text-blue-600" />
                    Memeriksa sesi admin...
                </motion.div>
            </main>
        );
    }

    if (!authenticated) {
        if (authView === 'forgot') {
            return <ForgotPasswordScreen onBack={() => setAuthView('login')} />;
        }

        return (
            <LoginScreen
                onLogin={handleLogin}
                onForgotPassword={() => setAuthView('forgot')}
                busy={loginBusy}
                error={loginError}
            />
        );
    }

    if (isAnalyticsPage) {
        return <AdminAnalyticsDashboard />;
    }

    return (
        <>
            {listError ? (
                <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F5F8FC] px-5 text-center">
                    <AlertCircle className="h-10 w-10 text-rose-500" />
                    <p className="max-w-md text-sm font-semibold text-slate-700">{listError}</p>
                    <button type="button" onClick={() => window.location.reload()} className="rounded-xl bg-[#081633] px-4 py-2.5 text-sm font-bold text-white">
                        Coba lagi
                    </button>
                </main>
            ) : (
                <Dashboard
                    products={products}
                    categories={categories}
                    onCreateCategory={handleCreateCategory}
                    onUpdateCategory={handleUpdateCategory}
                    onDeleteCategory={handleDeleteCategory}
                    onCreate={() => openEditor(null)}
                    onEdit={openEditor}
                    onDelete={handleDelete}
                    onLogout={handleLogout}
                    onChangePassword={handleChangePassword}
                    deletingId={deletingId}
                    toast={toast}
                    onDismissToast={() => setToast(null)}
                />
            )}
            <AnimatePresence>
                {editorProduct !== undefined && (
                    <ProductEditor
                        key={editorProduct?.id || 'new-product'}
                        product={editorProduct}
                        categories={categories}
                        onCreateCategory={handleCreateCategory}
                        onClose={() => {
                            if (!saveBusy) setEditorProduct(undefined);
                        }}
                        onSave={handleSave}
                        busy={saveBusy}
                        error={saveError}
                    />
                )}
            </AnimatePresence>
            <AnimatePresence>
                {deleteCandidate && (
                    <DeleteProductDialog
                        key={deleteCandidate.id}
                        product={deleteCandidate}
                        onClose={() => {
                            if (deletingId === null) setDeleteCandidate(null);
                        }}
                        onConfirm={confirmDelete}
                        busy={deletingId === deleteCandidate.id}
                        error={deleteError}
                    />
                )}
            </AnimatePresence>
        </>
    );
}

const rootElement = document.getElementById('admin-app');
if (rootElement) {
    createRoot(rootElement).render(
        <React.StrictMode>
            <AdminApp />
        </React.StrictMode>
    );
}
