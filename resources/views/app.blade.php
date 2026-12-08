<!DOCTYPE html>
<html lang="id">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="dsm-admin-authenticated" content="{{ ($adminAuthenticated ?? false) ? '1' : '0' }}" />
        <title>DSM — Distributor Sukses Makmur | Kemasan Plastik, Kertas & Bahan Roti</title>
        <meta
            name="description"
            content="Distributor Sukses Makmur (DSM) — Pusat grosir dan distributor kemasan plastik, kemasan kertas, dan bahan roti dengan harga distributor dan MOQ fleksibel."
        />

        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link
            href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Caveat:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
            rel="stylesheet"
        />

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/main.jsx'])
    </head>
    <body>
        <div id="app"></div>
    </body>

</html>
