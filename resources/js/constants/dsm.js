export const DSM_CONTACT = {
    companyName: 'Distributor Sukses Makmur',
    shortName: 'DSM',
    phoneDisplay: '+62 812-8865-7880',
    whatsappNumber: '6281288657880',
    whatsappUrl:
        'https://wa.me/6281288657880?text=' +
        encodeURIComponent(
            'Halo DSM (Distributor Sukses Makmur), saya ingin berkonsultasi mengenai produk dan harga distributor.'
        ),
};

export function buildProductWhatsappUrl(product) {
    const message = [
        `Halo DSM (Distributor Sukses Makmur), saya tertarik dengan produk berikut:`,
        `• Produk: ${product.name}`,
        `• Kategori: ${product.category}`,
        `• Min. Order: ${product.min_order || 1} ${product.unit || 'pack'}`,
        ``,
        `Mohon info ketersediaan stok dan penawaran harga grosirnya. Terima kasih!`,
    ].join('\n');

    return `https://wa.me/${DSM_CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const ANNOUNCEMENT_ITEMS = [
    'Harga distributor',
    'MOQ fleksibel',
    'Respon < 5 menit',
];

export const NAV_LINKS = [
    { id: 'beranda', label: 'Beranda', href: '#beranda' },
    { id: 'katalog', label: 'Katalog Produk', href: '#katalog' },
    { id: 'cara-pesan', label: 'Cara Pesan', href: '#cara-pesan' },
];

export const CATEGORY_HIGHLIGHTS = [
    {
        name: 'Kemasan Plastik',
        tagline: 'Food-grade & tahan panas',
        description:
            'Thinwall, gelas cup PP, plastik HD/PE, dan wadah takeaway higienis untuk F&B dan katering.',
        accent: 'from-blue-500/15 to-cyan-500/10 text-blue-700 border-blue-200/70',
        badge: 'bg-blue-50 text-blue-700 border-blue-200',
    },
    {
        name: 'Kemasan Kertas',
        tagline: 'Kraft, ivory & anti rembes',
        description:
            'Lunch box paper kraft, paper bowl, dan dus kue/bakery box kokoh untuk brand kuliner modern.',
        accent: 'from-amber-500/15 to-orange-500/10 text-amber-800 border-amber-200/70',
        badge: 'bg-amber-50 text-amber-800 border-amber-200',
    },
    {
        name: 'Bahan Roti',
        tagline: 'Kualitas bakery profesional',
        description:
            'Tepung terigu protein tinggi, margarin bakery, cokelat compound, dan bahan baku roti pilihan.',
        accent: 'from-emerald-500/15 to-teal-500/10 text-emerald-800 border-emerald-200/70',
        badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    },
];

export const ORDER_STEPS = [
    {
        step: '01',
        title: 'Pilih Produk di Katalog',
        description:
            'Telusuri kebutuhan kemasan plastik, kemasan kertas, atau bahan roti menggunakan fitur pencarian dan filter kategori.',
    },
    {
        step: '02',
        title: 'Klik Pesan / Hubungi Kami',
        description:
            `Tekan tombol Pesan WA pada produk pilihan atau Hubungi Kami untuk langsung terhubung ke tim Sukses Makmur (${DSM_CONTACT.phoneDisplay}).`,
    },
    {
        step: '03',
        title: 'Konfirmasi Stok & Harga Grosir',
        description:
            'Admin kami merespon dalam < 5 menit untuk memastikan stok, MOQ fleksibel, dan negosiasi harga partai besar.',
    },
    {
        step: '04',
        title: 'Pembayaran & Pengiriman',
        description:
            'Setelah kesepakatan melalui WhatsApp, pesanan segera diproses dan dikirim sesuai jadwal ke lokasi usaha Anda.',
    },
];

