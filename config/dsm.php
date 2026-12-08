<?php

return [
    'company_name' => 'Distributor Sukses Makmur',
    'short_name' => 'DSM',
    'phone_display' => '+62 812-8865-7880',
    'whatsapp_number' => env('DSM_WHATSAPP_NUMBER', '6281288657880'),
    'categories' => [
        'Kemasan Plastik',
        'Kemasan Kertas',
        'Bahan Roti',
    ],
    'admin' => [
        'name' => env('DSM_ADMIN_USERNAME', 'Administrator'),
        'email' => env('DSM_ADMIN_EMAIL', 'admin@dsm.local'),
    ],
];
