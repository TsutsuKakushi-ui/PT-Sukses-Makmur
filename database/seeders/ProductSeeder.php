<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    /**
     * Seed initial DSM product catalog items.
     */
    public function run(): void
    {
        $products = [
            [
                'name' => 'Thinwall Rectangle 750ml (Isi 25 Pcs)',
                'description' => 'Wadah makan plastik food grade tahan panas dan microwave, tutup rapat anti bocor untuk usaha kuliner & katering.',
                'category' => 'Kemasan Plastik',
                'price' => 32000,
                'discount_price' => 28500,
                'unit' => 'pack',
                'min_order' => 5,
                'image' => null,
                'is_featured' => true,
                'is_available' => true,
                'is_published' => true,
            ],
            [
                'name' => 'Gelas Cup PP 16oz + Tutup Datar (Isi 50 Pcs)',
                'description' => 'Cup minuman dingin berbahan PP bening tebal, cocok untuk es teh, kopi susu, dan boba.',
                'category' => 'Kemasan Plastik',
                'price' => 24000,
                'discount_price' => null,
                'unit' => 'slop',
                'min_order' => 10,
                'image' => null,
                'is_featured' => true,
                'is_available' => true,
                'is_published' => true,
            ],
            [
                'name' => 'Kantong Plastik HD Takeaway Lipat 24x40',
                'description' => 'Plastik kresek HD kuat dan higienis khusus kemasan dus makanan dan box minuman.',
                'category' => 'Kemasan Plastik',
                'price' => 18500,
                'discount_price' => 16500,
                'unit' => 'pack',
                'min_order' => 10,
                'image' => null,
                'is_featured' => false,
                'is_available' => true,
                'is_published' => true,
            ],
            [
                'name' => 'Lunch Box Paper Kraft M Laminasi (Isi 50 Pcs)',
                'description' => 'Kotak makan kertas kraft food grade dengan lapisan anti minyak dan anti rembes, praktis lipat tanpa lem.',
                'category' => 'Kemasan Kertas',
                'price' => 48000,
                'discount_price' => 44000,
                'unit' => 'pack',
                'min_order' => 4,
                'image' => null,
                'is_featured' => true,
                'is_available' => true,
                'is_published' => true,
            ],
            [
                'name' => 'Dus Kue / Bakery Box 22x22cm Putih Ivory',
                'description' => 'Kotak kue kokoh bahan ivory 310gsm dengan finishing bersih elegan untuk cake, bolu, dan pastry.',
                'category' => 'Kemasan Kertas',
                'price' => 65000,
                'discount_price' => null,
                'unit' => 'pack',
                'min_order' => 3,
                'image' => null,
                'is_featured' => true,
                'is_available' => true,
                'is_published' => true,
            ],
            [
                'name' => 'Paper Bowl 650ml + Tutup (Isi 25 Pcs)',
                'description' => 'Mangkuk kertas tebal tahan kuah panas untuk rice bowl, bakmi, dan sup.',
                'category' => 'Kemasan Kertas',
                'price' => 36000,
                'discount_price' => 33500,
                'unit' => 'pack',
                'min_order' => 5,
                'image' => null,
                'is_featured' => false,
                'is_available' => true,
                'is_published' => true,
            ],
            [
                'name' => 'Tepung Terigu Protein Tinggi Cakra Kembar 25kg',
                'description' => 'Tepung terigu berkualitas tinggi untuk pembuatan roti manis, roti tawar, dan donat bertekstur lembut.',
                'category' => 'Bahan Roti',
                'price' => 268000,
                'discount_price' => 259000,
                'unit' => 'sak',
                'min_order' => 1,
                'image' => null,
                'is_featured' => true,
                'is_available' => true,
                'is_published' => true,
            ],
            [
                'name' => 'Margarin Serbaguna Blue Band Master 15kg',
                'description' => 'Margarin khusus bakery dengan aroma harum dan daya emulsi stabil untuk kue kering, bolu, dan olesan roti.',
                'category' => 'Bahan Roti',
                'price' => 385000,
                'discount_price' => null,
                'unit' => 'karton',
                'min_order' => 1,
                'image' => null,
                'is_featured' => true,
                'is_available' => true,
                'is_published' => true,
            ],
            [
                'name' => 'Cokelat Batang Dark Compound 1kg',
                'description' => 'Dark chocolate compound mudah dilelehkan dengan rasa cokelat pekat untuk ganache, glaze, dan isian roti.',
                'category' => 'Bahan Roti',
                'price' => 58000,
                'discount_price' => 54000,
                'unit' => 'pcs',
                'min_order' => 5,
                'image' => null,
                'is_featured' => false,
                'is_available' => true,
                'is_published' => true,
            ],
        ];

        foreach ($products as $item) {
            Product::query()->updateOrCreate(
                ['slug' => Product::generateUniqueSlug($item['name'])],
                $item
            );
        }
    }
}
