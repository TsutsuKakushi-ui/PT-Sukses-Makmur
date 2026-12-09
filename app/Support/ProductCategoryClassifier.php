<?php

namespace App\Support;

use Illuminate\Support\Str;

class ProductCategoryClassifier
{
    public static function classify(string $name, string $description = ''): string
    {
        $name = Str::lower(Str::ascii($name.' '.$description));

        if (preg_match('/\b(kertas|paper|kraft|ivory|dus|box|bowl)\b/', $name)) {
            return 'Kemasan Kertas';
        }

        if (preg_match('/\b(tepung|terigu|margarin|cokelat|coklat|chocolate|compound|butter|ragi|yeast|baking|flour|bakery|meses)\b/', $name)) {
            return 'Bahan Roti';
        }

        if (preg_match('/\b(plastik|plastic|styrofoam|sterofoam|thinwall|polypropylene|pp|pe|hdpe|ldpe|cup)\b/', $name)) {
            return 'Kemasan Plastik';
        }

        return 'Lainnya';
    }
}
