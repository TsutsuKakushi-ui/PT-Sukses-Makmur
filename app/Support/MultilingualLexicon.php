<?php

namespace App\Support;

use App\Models\Product;
use App\Models\ProductLexicon;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class MultilingualLexicon
{
    /**
     * Connector words that can be ignored in multi-word AND matching when other terms exist.
     */
    private const QUERY_CONNECTORS = [
        'dan', 'atau', 'yang', 'untuk', 'dari', 'dengan', 'di', 'ke', 'yg', 'utk', 'dgn',
        'the', 'and', 'for', 'with',
    ];

    /**
     * Built-in stopwords that should never be learned as category terms.
     */
    private const STOPWORDS = [
        'dan', 'atau', 'yang', 'untuk', 'dari', 'dengan', 'isi', 'pcs', 'pack', 'slop', 'sak',
        'box', 'dus', 'karton', 'lusin', 'kodi', 'gram', 'kg', 'ml', 'liter', 'oz', 'cm', 'mm',
        'ukuran', 'besar', 'kecil', 'sedang', 'murah', 'bagus', 'berkualitas', 'custom', 'item',
        'produk', 'barang', 'baru', 'stok', 'ready', 'promo', 'the', 'and', 'for', 'with',
        'sing', 'kanggo', 'karo', 'lan', 'saking', 'neng', 'ning', 'ing', 'iki', 'iku', 'kuwi',
        'ora', 'ono', 'ana', 'akeh', 'sithik', 'murah', 'apik',
    ];

    /**
     * Modifier words (Jawa / Sunda / Indonesian / English) translated for search & readability,
     * without forcing a product category on their own.
     *
     * @return array<string, array{meaning: string, language: string, synonyms?: array<int, string>}>
     */
    public static function modifierEntries(): array
    {
        return [
            'abang' => ['meaning' => 'merah', 'language' => 'jv', 'synonyms' => ['red']],
            'abrit' => ['meaning' => 'merah', 'language' => 'jv'],
            'ireng' => ['meaning' => 'hitam', 'language' => 'jv', 'synonyms' => ['cemeng', 'black']],
            'cemeng' => ['meaning' => 'hitam', 'language' => 'jv', 'synonyms' => ['ireng']],
            'pethak' => ['meaning' => 'putih', 'language' => 'jv', 'synonyms' => ['putih', 'white']],
            'ijo' => ['meaning' => 'hijau', 'language' => 'jv', 'synonyms' => ['green']],
            'jene' => ['meaning' => 'kuning', 'language' => 'jv', 'synonyms' => ['kuning']],
            'biru' => ['meaning' => 'biru', 'language' => 'id', 'synonyms' => ['blue']],
            'gedhe' => ['meaning' => 'besar', 'language' => 'jv', 'synonyms' => ['gede', 'ageng', 'jumbo']],
            'gede' => ['meaning' => 'besar', 'language' => 'jv', 'synonyms' => ['gedhe', 'jumbo']],
            'ageng' => ['meaning' => 'besar', 'language' => 'jv'],
            'cilik' => ['meaning' => 'kecil', 'language' => 'jv', 'synonyms' => ['alit', 'mini']],
            'alit' => ['meaning' => 'kecil', 'language' => 'jv', 'synonyms' => ['cilik']],
            'alus' => ['meaning' => 'halus', 'language' => 'jv', 'synonyms' => ['lembut']],
            'kandel' => ['meaning' => 'tebal', 'language' => 'jv', 'synonyms' => ['tebal']],
            'bening' => ['meaning' => 'transparan', 'language' => 'id', 'synonyms' => ['clear', 'transparan']],
            'panas' => ['meaning' => 'tahan panas', 'language' => 'id'],
            'adem' => ['meaning' => 'dingin', 'language' => 'jv', 'synonyms' => ['dingin']],
            'asrep' => ['meaning' => 'dingin', 'language' => 'jv'],
            'anyep' => ['meaning' => 'tawar / dingin', 'language' => 'jv'],
            'legi' => ['meaning' => 'manis', 'language' => 'jv', 'synonyms' => ['manis']],
            'gurih' => ['meaning' => 'gurih', 'language' => 'id'],
            'resik' => ['meaning' => 'bersih / higienis', 'language' => 'jv', 'synonyms' => ['higienis']],
            'landhung' => ['meaning' => 'panjang', 'language' => 'jv', 'synonyms' => ['dawa', 'panjang']],
            'dawa' => ['meaning' => 'panjang', 'language' => 'jv', 'synonyms' => ['panjang']],
            'cendhak' => ['meaning' => 'pendek', 'language' => 'jv', 'synonyms' => ['pendek']],
            'bunder' => ['meaning' => 'bulat', 'language' => 'jv', 'synonyms' => ['round', 'bulat']],
            'kothak' => ['meaning' => 'kotak', 'language' => 'jv', 'synonyms' => ['persegi', 'rectangle']],
            'kotak' => ['meaning' => 'kotak', 'language' => 'id', 'synonyms' => ['kothak', 'persegi']],
        ];
    }

    /**
     * Built-in multilingual & regional dictionary for packaging and bakery goods.
     *
     * @return array<string, array{meaning: string, language: string, category: string, group: string, weight: int, synonyms?: array<int, string>}>
     */
    public static function builtInEntries(): array
    {
        return [
            // === BAHAN ROTI (Jawa, Sunda, Pasar, Inggris, Merek) ===
            'glepung' => [
                'meaning' => 'tepung',
                'language' => 'jv',
                'category' => 'Bahan Roti',
                'group' => 'Tepung & Bahan Kering',
                'weight' => 16,
                'synonyms' => ['tepung', 'terigu', 'flour'],
            ],
            'glpung' => [
                'meaning' => 'tepung',
                'language' => 'jv',
                'category' => 'Bahan Roti',
                'group' => 'Tepung & Bahan Kering',
                'weight' => 15,
                'synonyms' => ['glepung', 'tepung', 'terigu'],
            ],
            'glepung terigu' => [
                'meaning' => 'tepung terigu',
                'language' => 'jv',
                'category' => 'Bahan Roti',
                'group' => 'Tepung & Bahan Kering',
                'weight' => 22,
                'synonyms' => ['tepung terigu', 'terigu', 'tepung roti'],
            ],
            'glepung roti' => [
                'meaning' => 'tepung roti / terigu',
                'language' => 'jv',
                'category' => 'Bahan Roti',
                'group' => 'Tepung & Bahan Kering',
                'weight' => 22,
                'synonyms' => ['tepung roti', 'tepung terigu'],
            ],
            'pathi' => [
                'meaning' => 'tepung kanji / tapioka',
                'language' => 'jv',
                'category' => 'Bahan Roti',
                'group' => 'Tepung & Bahan Kering',
                'weight' => 14,
                'synonyms' => ['pati', 'kanji', 'tapioka', 'tepung tapioka'],
            ],
            'kanji' => [
                'meaning' => 'tepung tapioka / kanji',
                'language' => 'id',
                'category' => 'Bahan Roti',
                'group' => 'Tepung & Bahan Kering',
                'weight' => 14,
                'synonyms' => ['tapioka', 'aci', 'pathi', 'tepung'],
            ],
            'aci' => [
                'meaning' => 'tepung tapioka / kanji',
                'language' => 'su',
                'category' => 'Bahan Roti',
                'group' => 'Tepung & Bahan Kering',
                'weight' => 14,
                'synonyms' => ['tapioka', 'kanji', 'tepung'],
            ],
            'tepung' => [
                'meaning' => 'tepung',
                'language' => 'id',
                'category' => 'Bahan Roti',
                'group' => 'Tepung & Bahan Kering',
                'weight' => 16,
                'synonyms' => ['glepung', 'terigu', 'flour'],
            ],
            'terigu' => [
                'meaning' => 'tepung terigu',
                'language' => 'id',
                'category' => 'Bahan Roti',
                'group' => 'Tepung & Bahan Kering',
                'weight' => 16,
                'synonyms' => ['tepung', 'glepung', 'flour'],
            ],
            'flour' => [
                'meaning' => 'tepung',
                'language' => 'en',
                'category' => 'Bahan Roti',
                'group' => 'Tepung & Bahan Kering',
                'weight' => 16,
                'synonyms' => ['tepung', 'terigu', 'glepung'],
            ],
            'cakra kembar' => [
                'meaning' => 'tepung terigu protein tinggi cakra kembar',
                'language' => 'brand',
                'category' => 'Bahan Roti',
                'group' => 'Tepung & Bahan Kering',
                'weight' => 20,
                'synonyms' => ['tepung', 'terigu', 'cakra', 'glepung'],
            ],
            'segitiga biru' => [
                'meaning' => 'tepung terigu protein sedang segitiga biru',
                'language' => 'brand',
                'category' => 'Bahan Roti',
                'group' => 'Tepung & Bahan Kering',
                'weight' => 20,
                'synonyms' => ['tepung', 'terigu', 'glepung'],
            ],
            'kunci biru' => [
                'meaning' => 'tepung terigu protein rendah kunci biru',
                'language' => 'brand',
                'category' => 'Bahan Roti',
                'group' => 'Tepung & Bahan Kering',
                'weight' => 20,
                'synonyms' => ['tepung', 'terigu', 'glepung'],
            ],
            'tapioka' => [
                'meaning' => 'tepung tapioka',
                'language' => 'id',
                'category' => 'Bahan Roti',
                'group' => 'Tepung & Bahan Kering',
                'weight' => 15,
                'synonyms' => ['kanji', 'aci', 'pathi'],
            ],
            'maizena' => [
                'meaning' => 'tepung jagung / maizena',
                'language' => 'id',
                'category' => 'Bahan Roti',
                'group' => 'Tepung & Bahan Kering',
                'weight' => 15,
                'synonyms' => ['tepung jagung', 'cornstarch'],
            ],
            'panir' => [
                'meaning' => 'tepung roti / panir',
                'language' => 'id',
                'category' => 'Bahan Roti',
                'group' => 'Tepung & Bahan Kering',
                'weight' => 15,
                'synonyms' => ['tepung panir', 'breadcrumb'],
            ],
            'mertega' => [
                'meaning' => 'mentega / margarin',
                'language' => 'jv',
                'category' => 'Bahan Roti',
                'group' => 'Margarin & Mentega',
                'weight' => 16,
                'synonyms' => ['mentega', 'margarin', 'butter'],
            ],
            'mentega' => [
                'meaning' => 'mentega / margarin',
                'language' => 'id',
                'category' => 'Bahan Roti',
                'group' => 'Margarin & Mentega',
                'weight' => 16,
                'synonyms' => ['mertega', 'margarin', 'butter'],
            ],
            'margarin' => [
                'meaning' => 'margarin',
                'language' => 'id',
                'category' => 'Bahan Roti',
                'group' => 'Margarin & Mentega',
                'weight' => 16,
                'synonyms' => ['mentega', 'mertega', 'margarine', 'blue band'],
            ],
            'margarine' => [
                'meaning' => 'margarin',
                'language' => 'en',
                'category' => 'Bahan Roti',
                'group' => 'Margarin & Mentega',
                'weight' => 16,
                'synonyms' => ['margarin', 'mentega'],
            ],
            'butter' => [
                'meaning' => 'mentega',
                'language' => 'en',
                'category' => 'Bahan Roti',
                'group' => 'Margarin & Mentega',
                'weight' => 16,
                'synonyms' => ['mentega', 'margarin', 'roombutter'],
            ],
            'bluben' => [
                'meaning' => 'margarin blue band',
                'language' => 'slang',
                'category' => 'Bahan Roti',
                'group' => 'Margarin & Mentega',
                'weight' => 16,
                'synonyms' => ['blue band', 'margarin', 'mentega'],
            ],
            'blue band' => [
                'meaning' => 'margarin blue band',
                'language' => 'brand',
                'category' => 'Bahan Roti',
                'group' => 'Margarin & Mentega',
                'weight' => 18,
                'synonyms' => ['margarin', 'bluben', 'mentega'],
            ],
            'palmia' => [
                'meaning' => 'margarin palmia',
                'language' => 'brand',
                'category' => 'Bahan Roti',
                'group' => 'Margarin & Mentega',
                'weight' => 16,
                'synonyms' => ['margarin', 'mentega'],
            ],
            'simas' => [
                'meaning' => 'margarin simas',
                'language' => 'brand',
                'category' => 'Bahan Roti',
                'group' => 'Margarin & Mentega',
                'weight' => 16,
                'synonyms' => ['margarin', 'mentega'],
            ],
            'roombutter' => [
                'meaning' => 'mentega wangi / roombutter',
                'language' => 'en',
                'category' => 'Bahan Roti',
                'group' => 'Margarin & Mentega',
                'weight' => 16,
                'synonyms' => ['butter', 'wisman', 'mentega'],
            ],
            'soklat' => [
                'meaning' => 'cokelat',
                'language' => 'jv',
                'category' => 'Bahan Roti',
                'group' => 'Cokelat & Topping',
                'weight' => 16,
                'synonyms' => ['cokelat', 'coklat', 'chocolate'],
            ],
            'cokelat' => [
                'meaning' => 'cokelat',
                'language' => 'id',
                'category' => 'Bahan Roti',
                'group' => 'Cokelat & Topping',
                'weight' => 16,
                'synonyms' => ['soklat', 'coklat', 'chocolate'],
            ],
            'coklat' => [
                'meaning' => 'cokelat',
                'language' => 'id',
                'category' => 'Bahan Roti',
                'group' => 'Cokelat & Topping',
                'weight' => 16,
                'synonyms' => ['cokelat', 'soklat', 'chocolate'],
            ],
            'chocolate' => [
                'meaning' => 'cokelat',
                'language' => 'en',
                'category' => 'Bahan Roti',
                'group' => 'Cokelat & Topping',
                'weight' => 16,
                'synonyms' => ['cokelat', 'coklat', 'soklat'],
            ],
            'compound' => [
                'meaning' => 'cokelat compound',
                'language' => 'en',
                'category' => 'Bahan Roti',
                'group' => 'Cokelat & Topping',
                'weight' => 14,
                'synonyms' => ['cokelat batang', 'cokelat'],
            ],
            'meses' => [
                'meaning' => 'cokelat butir / meses',
                'language' => 'id',
                'category' => 'Bahan Roti',
                'group' => 'Cokelat & Topping',
                'weight' => 16,
                'synonyms' => ['meises', 'cokelat', 'topping'],
            ],
            'meises' => [
                'meaning' => 'cokelat butir / meses',
                'language' => 'id',
                'category' => 'Bahan Roti',
                'group' => 'Cokelat & Topping',
                'weight' => 16,
                'synonyms' => ['meses', 'cokelat'],
            ],
            'colatta' => [
                'meaning' => 'cokelat colatta',
                'language' => 'brand',
                'category' => 'Bahan Roti',
                'group' => 'Cokelat & Topping',
                'weight' => 16,
                'synonyms' => ['cokelat', 'compound'],
            ],
            'ragi' => [
                'meaning' => 'ragi roti',
                'language' => 'id',
                'category' => 'Bahan Roti',
                'group' => 'Ragi & Pengembang',
                'weight' => 16,
                'synonyms' => ['yeast', 'fermipan', 'pengembang'],
            ],
            'yeast' => [
                'meaning' => 'ragi roti',
                'language' => 'en',
                'category' => 'Bahan Roti',
                'group' => 'Ragi & Pengembang',
                'weight' => 16,
                'synonyms' => ['ragi', 'fermipan'],
            ],
            'fermipan' => [
                'meaning' => 'ragi instan fermipan',
                'language' => 'brand',
                'category' => 'Bahan Roti',
                'group' => 'Ragi & Pengembang',
                'weight' => 18,
                'synonyms' => ['ragi', 'yeast', 'pengembang roti'],
            ],
            'pengembang' => [
                'meaning' => 'pengembang kue / roti',
                'language' => 'id',
                'category' => 'Bahan Roti',
                'group' => 'Ragi & Pengembang',
                'weight' => 15,
                'synonyms' => ['baking powder', 'ragi', 'sp', 'ovalet'],
            ],
            'baking' => [
                'meaning' => 'bahan baking / kue',
                'language' => 'en',
                'category' => 'Bahan Roti',
                'group' => 'Ragi & Pengembang',
                'weight' => 14,
                'synonyms' => ['roti', 'kue', 'bakery'],
            ],
            'bakery' => [
                'meaning' => 'kebutuhan roti / bakery',
                'language' => 'en',
                'category' => 'Bahan Roti',
                'group' => 'Bahan Tambahan Roti',
                'weight' => 10,
                'synonyms' => ['roti', 'kue'],
            ],
            'gulo' => [
                'meaning' => 'gula',
                'language' => 'jv',
                'category' => 'Bahan Roti',
                'group' => 'Gula & Pemanis',
                'weight' => 15,
                'synonyms' => ['gula', 'gendis', 'gula halus'],
            ],
            'gendis' => [
                'meaning' => 'gula',
                'language' => 'jv',
                'category' => 'Bahan Roti',
                'group' => 'Gula & Pemanis',
                'weight' => 15,
                'synonyms' => ['gula', 'gulo', 'pemanis'],
            ],
            'gula' => [
                'meaning' => 'gula',
                'language' => 'id',
                'category' => 'Bahan Roti',
                'group' => 'Gula & Pemanis',
                'weight' => 14,
                'synonyms' => ['gulo', 'gendis', 'sugar'],
            ],
            'gula alus' => [
                'meaning' => 'gula halus',
                'language' => 'jv',
                'category' => 'Bahan Roti',
                'group' => 'Gula & Pemanis',
                'weight' => 20,
                'synonyms' => ['gula halus', 'icing sugar', 'gula donat'],
            ],
            'gula halus' => [
                'meaning' => 'gula halus',
                'language' => 'id',
                'category' => 'Bahan Roti',
                'group' => 'Gula & Pemanis',
                'weight' => 20,
                'synonyms' => ['gula alus', 'icing sugar', 'gula donat'],
            ],
            'endog' => [
                'meaning' => 'telur',
                'language' => 'jv',
                'category' => 'Bahan Roti',
                'group' => 'Bahan Tambahan Roti',
                'weight' => 13,
                'synonyms' => ['telur', 'tigan'],
            ],
            'tigan' => [
                'meaning' => 'telur',
                'language' => 'jv',
                'category' => 'Bahan Roti',
                'group' => 'Bahan Tambahan Roti',
                'weight' => 13,
                'synonyms' => ['telur', 'endog'],
            ],
            'keju' => [
                'meaning' => 'keju',
                'language' => 'id',
                'category' => 'Bahan Roti',
                'group' => 'Bahan Tambahan Roti',
                'weight' => 14,
                'synonyms' => ['cheese', 'cheddar', 'mozzarella'],
            ],
            'selai' => [
                'meaning' => 'selai isian roti',
                'language' => 'id',
                'category' => 'Bahan Roti',
                'group' => 'Cokelat & Topping',
                'weight' => 14,
                'synonyms' => ['filling', 'isian roti', 'jam'],
            ],
            'susu bubuk' => [
                'meaning' => 'susu bubuk bahan roti',
                'language' => 'id',
                'category' => 'Bahan Roti',
                'group' => 'Bahan Tambahan Roti',
                'weight' => 16,
                'synonyms' => ['susu', 'milk powder'],
            ],

            // === KEMASAN KERTAS (Jawa, Sunda, Pasar, Inggris) ===
            'kertas' => [
                'meaning' => 'kertas',
                'language' => 'id',
                'category' => 'Kemasan Kertas',
                'group' => 'Kemasan & Alas Kertas',
                'weight' => 16,
                'synonyms' => ['paper', 'dlancang'],
            ],
            'dlancang' => [
                'meaning' => 'kertas',
                'language' => 'jv',
                'category' => 'Kemasan Kertas',
                'group' => 'Kemasan & Alas Kertas',
                'weight' => 16,
                'synonyms' => ['kertas', 'paper', 'dlopo'],
            ],
            'dlopo' => [
                'meaning' => 'kertas pembungkus / sampul',
                'language' => 'jv',
                'category' => 'Kemasan Kertas',
                'group' => 'Kemasan & Alas Kertas',
                'weight' => 16,
                'synonyms' => ['kertas', 'dlancang', 'kertas minyak'],
            ],
            'paper' => [
                'meaning' => 'kertas',
                'language' => 'en',
                'category' => 'Kemasan Kertas',
                'group' => 'Kemasan & Alas Kertas',
                'weight' => 16,
                'synonyms' => ['kertas'],
            ],
            'kraft' => [
                'meaning' => 'kertas kraft cokelat',
                'language' => 'en',
                'category' => 'Kemasan Kertas',
                'group' => 'Kemasan & Alas Kertas',
                'weight' => 16,
                'synonyms' => ['kertas kraft', 'paper kraft', 'dus cokelat'],
            ],
            'ivory' => [
                'meaning' => 'kertas ivory putih tebal',
                'language' => 'en',
                'category' => 'Kemasan Kertas',
                'group' => 'Dus & Kotak Kertas',
                'weight' => 16,
                'synonyms' => ['dus ivory', 'kotak kue'],
            ],
            'duplex' => [
                'meaning' => 'kertas karton duplex',
                'language' => 'en',
                'category' => 'Kemasan Kertas',
                'group' => 'Dus & Kotak Kertas',
                'weight' => 16,
                'synonyms' => ['kardus', 'dus kue'],
            ],
            'dus' => [
                'meaning' => 'kotak / dus kertas',
                'language' => 'id',
                'category' => 'Kemasan Kertas',
                'group' => 'Dus & Kotak Kertas',
                'weight' => 16,
                'synonyms' => ['kardus', 'kerdus', 'box', 'kotak'],
            ],
            'kardus' => [
                'meaning' => 'kotak kardus',
                'language' => 'id',
                'category' => 'Kemasan Kertas',
                'group' => 'Dus & Kotak Kertas',
                'weight' => 16,
                'synonyms' => ['dus', 'kerdus', 'dos', 'karton'],
            ],
            'kerdus' => [
                'meaning' => 'kotak kardus',
                'language' => 'jv',
                'category' => 'Kemasan Kertas',
                'group' => 'Dus & Kotak Kertas',
                'weight' => 16,
                'synonyms' => ['kardus', 'dus', 'dos', 'box'],
            ],
            'dos' => [
                'meaning' => 'dus / kotak kemasan',
                'language' => 'jv',
                'category' => 'Kemasan Kertas',
                'group' => 'Dus & Kotak Kertas',
                'weight' => 16,
                'synonyms' => ['dus', 'kerdus', 'kardus'],
            ],
            'box' => [
                'meaning' => 'kotak kemasan',
                'language' => 'en',
                'category' => 'Kemasan Kertas',
                'group' => 'Dus & Kotak Kertas',
                'weight' => 14,
                'synonyms' => ['dus', 'kotak', 'kerdus'],
            ],
            'bowl' => [
                'meaning' => 'mangkuk kertas / paper bowl',
                'language' => 'en',
                'category' => 'Kemasan Kertas',
                'group' => 'Kemasan & Alas Kertas',
                'weight' => 15,
                'synonyms' => ['paper bowl', 'mangkuk kertas'],
            ],
            'lunch box' => [
                'meaning' => 'kotak makan kertas',
                'language' => 'en',
                'category' => 'Kemasan Kertas',
                'group' => 'Dus & Kotak Kertas',
                'weight' => 20,
                'synonyms' => ['kotak nasi', 'bungkus sego', 'paper lunch box'],
            ],
            'bungkus sego' => [
                'meaning' => 'pembungkus nasi / kotak nasi kertas',
                'language' => 'jv',
                'category' => 'Kemasan Kertas',
                'group' => 'Kemasan & Alas Kertas',
                'weight' => 22,
                'synonyms' => ['kertas nasi', 'kertas minyak', 'kotak nasi', 'lunch box'],
            ],
            'sego kotak' => [
                'meaning' => 'kotak nasi / dus nasi',
                'language' => 'jv',
                'category' => 'Kemasan Kertas',
                'group' => 'Dus & Kotak Kertas',
                'weight' => 22,
                'synonyms' => ['dus nasi', 'kotak nasi', 'lunch box'],
            ],
            'dus sego' => [
                'meaning' => 'dus nasi / kotak nasi',
                'language' => 'jv',
                'category' => 'Kemasan Kertas',
                'group' => 'Dus & Kotak Kertas',
                'weight' => 22,
                'synonyms' => ['dus nasi', 'kotak nasi', 'kerdus'],
            ],
            'kertas minyak' => [
                'meaning' => 'kertas minyak pembungkus nasi',
                'language' => 'id',
                'category' => 'Kemasan Kertas',
                'group' => 'Kemasan & Alas Kertas',
                'weight' => 20,
                'synonyms' => ['bungkus sego', 'kertas nasi', 'dlopo'],
            ],
            'paper bag' => [
                'meaning' => 'tas kertas belanja',
                'language' => 'en',
                'category' => 'Kemasan Kertas',
                'group' => 'Kemasan & Alas Kertas',
                'weight' => 20,
                'synonyms' => ['tas kertas', 'kantong kertas'],
            ],
            'baking paper' => [
                'meaning' => 'kertas panggang anti lengket',
                'language' => 'en',
                'category' => 'Kemasan Kertas',
                'group' => 'Kemasan & Alas Kertas',
                'weight' => 20,
                'synonyms' => ['kertas roti', 'alas panggang'],
            ],

            // === KEMASAN PLASTIK (Jawa, Sunda, Pasar, Inggris) ===
            'plastik' => [
                'meaning' => 'kemasan plastik',
                'language' => 'id',
                'category' => 'Kemasan Plastik',
                'group' => 'Plastik Kemasan & Pouch',
                'weight' => 16,
                'synonyms' => ['plastic', 'kresek', 'kantong'],
            ],
            'plastic' => [
                'meaning' => 'plastik',
                'language' => 'en',
                'category' => 'Kemasan Plastik',
                'group' => 'Plastik Kemasan & Pouch',
                'weight' => 16,
                'synonyms' => ['plastik', 'kresek'],
            ],
            'styrofoam food box' => [
                'meaning' => 'wadah makanan styrofoam',
                'language' => 'id',
                'category' => 'Kemasan Plastik',
                'group' => 'Wadah & Thinwall',
                'weight' => 26,
                'synonyms' => ['kotak styrofoam makanan', 'food foam box'],
            ],
            'styrofoam' => [
                'meaning' => 'wadah makanan styrofoam',
                'language' => 'id',
                'category' => 'Kemasan Plastik',
                'group' => 'Wadah & Thinwall',
                'weight' => 24,
                'synonyms' => ['sterofoam', 'foam food container', 'kotak styrofoam'],
            ],
            'sterofoam' => [
                'meaning' => 'wadah makanan styrofoam',
                'language' => 'id',
                'category' => 'Kemasan Plastik',
                'group' => 'Wadah & Thinwall',
                'weight' => 22,
                'synonyms' => ['styrofoam', 'kotak styrofoam'],
            ],
            'kresek' => [
                'meaning' => 'kantong plastik belanja',
                'language' => 'jv',
                'category' => 'Kemasan Plastik',
                'group' => 'Kantong Plastik',
                'weight' => 18,
                'synonyms' => ['kantong plastik', 'tas plastik', 'asoy', 'hd'],
            ],
            'asoy' => [
                'meaning' => 'kantong plastik / kresek',
                'language' => 'slang',
                'category' => 'Kemasan Plastik',
                'group' => 'Kantong Plastik',
                'weight' => 18,
                'synonyms' => ['kresek', 'kantong plastik'],
            ],
            'kantong' => [
                'meaning' => 'kantong plastik',
                'language' => 'id',
                'category' => 'Kemasan Plastik',
                'group' => 'Kantong Plastik',
                'weight' => 14,
                'synonyms' => ['kresek', 'tas plastik'],
            ],
            'thinwall' => [
                'meaning' => 'wadah makan plastik thinwall',
                'language' => 'en',
                'category' => 'Kemasan Plastik',
                'group' => 'Wadah & Thinwall',
                'weight' => 18,
                'synonyms' => ['thinwal', 'tw', 'wadah plastik', 'kotak makan plastik'],
            ],
            'thinwal' => [
                'meaning' => 'wadah makan plastik thinwall',
                'language' => 'slang',
                'category' => 'Kemasan Plastik',
                'group' => 'Wadah & Thinwall',
                'weight' => 18,
                'synonyms' => ['thinwall', 'wadah plastik'],
            ],
            'mika' => [
                'meaning' => 'wadah plastik mika bening',
                'language' => 'id',
                'category' => 'Kemasan Plastik',
                'group' => 'Wadah & Thinwall',
                'weight' => 16,
                'synonyms' => ['kotak mika', 'wadah kue plastik', 'cething'],
            ],
            'cething' => [
                'meaning' => 'wadah makanan / bakul plastik',
                'language' => 'jv',
                'category' => 'Kemasan Plastik',
                'group' => 'Wadah & Thinwall',
                'weight' => 16,
                'synonyms' => ['wadah makanan', 'thinwall', 'mika', 'wakul'],
            ],
            'wakul' => [
                'meaning' => 'wadah nasi / bakul plastik',
                'language' => 'jv',
                'category' => 'Kemasan Plastik',
                'group' => 'Wadah & Thinwall',
                'weight' => 15,
                'synonyms' => ['cething', 'wadah nasi'],
            ],
            'toples' => [
                'meaning' => 'toples plastik kue',
                'language' => 'id',
                'category' => 'Kemasan Plastik',
                'group' => 'Wadah & Thinwall',
                'weight' => 16,
                'synonyms' => ['jar', 'wadah kue kering'],
            ],
            'cup' => [
                'meaning' => 'gelas plastik',
                'language' => 'en',
                'category' => 'Kemasan Plastik',
                'group' => 'Gelas Cup & Sedotan',
                'weight' => 16,
                'synonyms' => ['gelas plastik', 'cup minuman', 'pp'],
            ],
            'gelas plastik' => [
                'meaning' => 'gelas cup plastik',
                'language' => 'id',
                'category' => 'Kemasan Plastik',
                'group' => 'Gelas Cup & Sedotan',
                'weight' => 20,
                'synonyms' => ['cup', 'cup pp', 'gelas minuman'],
            ],
            'sedotan' => [
                'meaning' => 'sedotan plastik',
                'language' => 'id',
                'category' => 'Kemasan Plastik',
                'group' => 'Gelas Cup & Sedotan',
                'weight' => 16,
                'synonyms' => ['pipet', 'straw'],
            ],
            'pipet' => [
                'meaning' => 'sedotan minuman',
                'language' => 'jv',
                'category' => 'Kemasan Plastik',
                'group' => 'Gelas Cup & Sedotan',
                'weight' => 16,
                'synonyms' => ['sedotan', 'straw'],
            ],
            'sealer' => [
                'meaning' => 'plastik tutup cup / cup sealer',
                'language' => 'en',
                'category' => 'Kemasan Plastik',
                'group' => 'Gelas Cup & Sedotan',
                'weight' => 15,
                'synonyms' => ['lid sealer', 'tutup gelas'],
            ],
            'polypropylene' => [
                'meaning' => 'plastik pp',
                'language' => 'en',
                'category' => 'Kemasan Plastik',
                'group' => 'Plastik Kemasan & Pouch',
                'weight' => 16,
                'synonyms' => ['pp', 'plastik pp'],
            ],
            'pp' => [
                'meaning' => 'plastik pp bening',
                'language' => 'slang',
                'category' => 'Kemasan Plastik',
                'group' => 'Plastik Kemasan & Pouch',
                'weight' => 14,
                'synonyms' => ['polypropylene', 'plastik'],
            ],
            'pe' => [
                'meaning' => 'plastik pe lentur',
                'language' => 'slang',
                'category' => 'Kemasan Plastik',
                'group' => 'Plastik Kemasan & Pouch',
                'weight' => 14,
                'synonyms' => ['ldpe', 'plastik es', 'plastik gula'],
            ],
            'hd' => [
                'meaning' => 'plastik hdpe / kresek',
                'language' => 'slang',
                'category' => 'Kemasan Plastik',
                'group' => 'Kantong Plastik',
                'weight' => 14,
                'synonyms' => ['hdpe', 'kresek', 'plastik hd'],
            ],
            'hdpe' => [
                'meaning' => 'plastik hdpe',
                'language' => 'en',
                'category' => 'Kemasan Plastik',
                'group' => 'Kantong Plastik',
                'weight' => 16,
                'synonyms' => ['hd', 'kresek'],
            ],
            'ldpe' => [
                'meaning' => 'plastik ldpe',
                'language' => 'en',
                'category' => 'Kemasan Plastik',
                'group' => 'Plastik Kemasan & Pouch',
                'weight' => 16,
                'synonyms' => ['pe', 'plastik'],
            ],
            'opp' => [
                'meaning' => 'plastik opp perekat bening',
                'language' => 'slang',
                'category' => 'Kemasan Plastik',
                'group' => 'Plastik Kemasan & Pouch',
                'weight' => 16,
                'synonyms' => ['plastik roti', 'plastik opp', 'plastik bening'],
            ],
            'pouch' => [
                'meaning' => 'kemasan plastik standing pouch',
                'language' => 'en',
                'category' => 'Kemasan Plastik',
                'group' => 'Plastik Kemasan & Pouch',
                'weight' => 16,
                'synonyms' => ['standing pouch', 'ziplock', 'plastik klip'],
            ],
            'ziplock' => [
                'meaning' => 'plastik klip / ziplock',
                'language' => 'en',
                'category' => 'Kemasan Plastik',
                'group' => 'Plastik Kemasan & Pouch',
                'weight' => 16,
                'synonyms' => ['klip', 'pouch', 'plastik'],
            ],
            'botol plastik' => [
                'meaning' => 'botol minuman plastik pet',
                'language' => 'id',
                'category' => 'Kemasan Plastik',
                'group' => 'Gelas Cup & Sedotan',
                'weight' => 18,
                'synonyms' => ['botol pet', 'botol kale'],
            ],
        ];
    }

    /**
     * Load combined lexicon (built-in + database learned/custom terms).
     *
     * @return array<string, array{meaning: string, language: string, category: string, group: string, weight: int, synonyms: array<int, string>, source: string}>
     */
    public static function allEntries(): array
    {
        $entries = [];

        foreach (self::builtInEntries() as $term => $entry) {
            $entries[$term] = [
                'meaning' => $entry['meaning'],
                'language' => $entry['language'],
                'category' => $entry['category'],
                'group' => $entry['group'],
                'weight' => $entry['weight'],
                'synonyms' => $entry['synonyms'] ?? [],
                'source' => 'built-in',
            ];
        }

        if (self::hasLexiconTable()) {
            foreach (ProductLexicon::query()->orderBy('id')->get() as $row) {
                $term = self::normalizeText($row->term);
                if ($term === '') {
                    continue;
                }

                $entries[$term] = [
                    'meaning' => $row->indonesian_meaning,
                    'language' => $row->language ?: 'custom',
                    'category' => in_array($row->category, Product::CATEGORIES, true) ? $row->category : 'Lainnya',
                    'group' => $row->product_group ?: 'Lainnya',
                    'weight' => max(5, (int) $row->weight),
                    'synonyms' => is_array($row->synonyms) ? $row->synonyms : [],
                    'source' => $row->is_system ? 'system-db' : 'learned',
                ];
            }
        }

        return $entries;
    }

    public static function normalizeText(string $text): string
    {
        $clean = Str::lower(Str::ascii($text));
        $clean = preg_replace('/[^a-z0-9\s]+/', ' ', $clean) ?? $clean;

        return trim(preg_replace('/\s+/', ' ', $clean) ?? $clean);
    }

    /**
     * @return array<int, string>
     */
    public static function tokenize(string $text): array
    {
        $normalized = self::normalizeText($text);
        if ($normalized === '') {
            return [];
        }

        return array_values(array_filter(
            explode(' ', $normalized),
            static fn (string $token): bool => $token !== ''
        ));
    }

    /**
     * Expand search terms across regional dialects, Indonesian, and synonyms.
     *
     * @return array<int, string>
     */
    public static function expandSearchTerms(string $query): array
    {
        $analysis = self::buildSearchTokenGroups($query);
        if ($analysis['normalized'] === '') {
            return [];
        }

        $terms = [
            trim($query),
            $analysis['normalized'],
            ...$analysis['phrase_synonyms'],
        ];

        foreach ($analysis['groups'] as $group) {
            $terms[] = $group['token'];
            array_push($terms, ...$group['synonyms']);
        }

        return array_values(array_unique(array_filter(array_map('trim', $terms))));
    }

    /**
     * Build structured token groups with per-token synonyms and typo expansions
     * for accurate multi-word AND matching and relevance ranking.
     *
     * @return array{
     *     normalized: string,
     *     compact: string,
     *     phrase_synonyms: array<int, string>,
     *     groups: array<int, array{token: string, synonyms: array<int, string>}>
     * }
     */
    public static function buildSearchTokenGroups(string $query): array
    {
        $normalized = self::normalizeText($query);
        if ($normalized === '') {
            return [
                'normalized' => '',
                'compact' => '',
                'phrase_synonyms' => [],
                'groups' => [],
            ];
        }

        $compact = str_replace(' ', '', $normalized);
        $entries = self::allEntries();
        $modifiers = self::modifierEntries();
        $rawTokens = self::tokenize($query);

        $meaningfulTokens = array_values(array_filter(
            $rawTokens,
            static fn (string $token): bool => ! in_array($token, self::QUERY_CONNECTORS, true)
        ));
        if ($meaningfulTokens === []) {
            $meaningfulTokens = $rawTokens;
        }

        $phraseSynonyms = [];
        foreach ($entries as $lexTerm => $entry) {
            $normTerm = self::normalizeText($lexTerm);
            $normMeaning = self::normalizeText($entry['meaning']);
            $compactTerm = str_replace(' ', '', $normTerm);
            $normSynonyms = array_values(array_filter(array_map(
                static fn (string $syn): string => self::normalizeText($syn),
                $entry['synonyms']
            )));

            $phraseMatch = $normTerm === $normalized
                || ($compact !== '' && $compactTerm === $compact)
                || $normMeaning === $normalized
                || in_array($normalized, $normSynonyms, true);

            if (! $phraseMatch && str_contains($normTerm, ' ') && self::containsWord($normalized, $normTerm)) {
                $phraseMatch = true;
            }

            if ($phraseMatch) {
                array_push($phraseSynonyms, $normTerm, $normMeaning, ...$normSynonyms);
            }
        }

        $groups = [];
        foreach ($meaningfulTokens as $token) {
            $synonyms = [];

            foreach ($entries as $lexTerm => $entry) {
                $normTerm = self::normalizeText($lexTerm);
                $normMeaning = self::normalizeText($entry['meaning']);
                $compactTerm = str_replace(' ', '', $normTerm);
                $normSynonyms = array_values(array_filter(array_map(
                    static fn (string $syn): string => self::normalizeText($syn),
                    $entry['synonyms']
                )));

                $matchesToken = $normTerm === $token
                    || ($compactTerm !== '' && $compactTerm === $token)
                    || $normMeaning === $token
                    || in_array($token, $normSynonyms, true);

                if (! $matchesToken && strlen($token) >= 5) {
                    $maxDist = strlen($token) >= 8 ? 2 : 1;
                    $candidates = array_merge([$normTerm], $normSynonyms);
                    foreach ($candidates as $candidate) {
                        if ($candidate === '' || str_contains($candidate, ' ') || strlen($candidate) < 4) {
                            continue;
                        }
                        if (
                            abs(strlen($candidate) - strlen($token)) <= $maxDist
                            && levenshtein($token, $candidate) <= $maxDist
                        ) {
                            $matchesToken = true;
                            break;
                        }
                    }
                }

                if ($matchesToken) {
                    $synonyms[] = $normTerm;
                    $synonyms[] = $normMeaning;
                    array_push($synonyms, ...$normSynonyms);
                }
            }

            foreach ($modifiers as $modTerm => $mod) {
                $normModTerm = self::normalizeText($modTerm);
                $normModMeaning = self::normalizeText($mod['meaning']);
                $normModSynonyms = array_values(array_filter(array_map(
                    static fn (string $syn): string => self::normalizeText($syn),
                    $mod['synonyms'] ?? []
                )));

                $matchesMod = $normModTerm === $token
                    || $normModMeaning === $token
                    || in_array($token, $normModSynonyms, true);

                if (! $matchesMod && strlen($token) >= 5 && strlen($normModTerm) >= 4) {
                    $maxDist = strlen($token) >= 8 ? 2 : 1;
                    if (
                        abs(strlen($normModTerm) - strlen($token)) <= $maxDist
                        && levenshtein($token, $normModTerm) <= $maxDist
                    ) {
                        $matchesMod = true;
                    }
                }

                if ($matchesMod) {
                    $synonyms[] = $normModTerm;
                    $synonyms[] = $normModMeaning;
                    array_push($synonyms, ...$normModSynonyms);
                }
            }

            $synonyms = array_values(array_unique(array_filter(
                $synonyms,
                static fn (string $syn): bool => $syn !== '' && $syn !== $token
            )));

            $groups[] = [
                'token' => $token,
                'synonyms' => $synonyms,
            ];
        }

        return [
            'normalized' => $normalized,
            'compact' => $compact,
            'phrase_synonyms' => array_values(array_unique(array_filter($phraseSynonyms))),
            'groups' => $groups,
        ];
    }

    /**
     * Learn new regional / store vocabulary automatically when an admin corrects
     * a product's category or Indonesian meaning.
     */
    public static function learnFromCorrection(
        string $rawName,
        string $category,
        ?string $productGroup = null,
        ?string $indonesianMeaning = null,
        string $language = 'jv'
    ): array {
        $meaning = trim((string) $indonesianMeaning);
        if (
            ! self::hasLexiconTable()
            || ! in_array($category, Product::CATEGORIES, true)
            || $category === 'Lainnya'
            || $meaning === ''
            || self::normalizeText($meaning) === self::normalizeText($rawName)
        ) {
            return [];
        }
        $meaning = Str::limit($meaning, 150, '');

        $entries = self::allEntries();
        $modifiers = self::modifierEntries();
        $tokens = self::tokenize($rawName);
        $learned = [];

        foreach ($tokens as $token) {
            if (strlen($token) < 3 || strlen($token) > 100 || is_numeric($token)) {
                continue;
            }
            if (in_array($token, self::STOPWORDS, true)) {
                continue;
            }
            if (isset($entries[$token]) || isset($modifiers[$token])) {
                continue;
            }

            $record = ProductLexicon::query()->updateOrCreate(
                ['term' => $token],
                [
                    'indonesian_meaning' => $meaning,
                    'language' => $language,
                    'category' => $category,
                    'product_group' => $productGroup ?: 'Lainnya',
                    'synonyms' => array_values(array_unique(array_filter([$meaning, $rawName]))),
                    'weight' => 14,
                    'is_system' => false,
                ]
            );
            $record->increment('usage_count');
            $learned[] = $token;
        }

        return $learned;
    }

    public static function isStopword(string $token): bool
    {
        return in_array($token, self::STOPWORDS, true);
    }

    public static function containsWord(string $haystack, string $needle): bool
    {
        if ($haystack === '' || $needle === '') {
            return false;
        }

        return preg_match('/\b'.preg_quote($needle, '/').'\b/', $haystack) === 1;
    }

    private static function hasLexiconTable(): bool
    {
        try {
            return Schema::hasTable('product_lexicons');
        } catch (\Throwable) {
            return false;
        }
    }
}
