export const BRAND = {
  name: 'TUGON-X',
  fullName: 'TUGON-X BİLGİSAYAR',
  tagline: 'Özel Toplama PC • Alım-Satım & Takas • Test, Bakım & Tamir',
  city: 'Kayseri',
  district: 'Kocasinan / Kayseri',
  streetAddress: 'Sahabiye Mah., Mustafa Kemal Paşa Blv. No: 53/D',
  fullAddress: 'Sahabiye Mah., Mustafa Kemal Paşa Blv. No: 53/D, Kocasinan / Kayseri',
  postalCode: '38010',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Tugon-x+Bilgisayar+Sahabiye+Mustafa+Kemal+Pasa+Bulvari+No+53+D+Kocasinan+Kayseri',
  mapsEmbedUrl:
    'https://maps.google.com/maps?q=Sahabiye+Mahallesi+Mustafa+Kemal+Pasa+Bulvari+No+53+Kocasinan+Kayseri&t=&z=16&ie=UTF8&iwloc=&output=embed',
  instagramUrl: 'https://www.instagram.com/tugonxbilgisayar/',
  instagramHandle: '@tugonxbilgisayar',
  phoneDisplay: '0551 512 95 27',
  phoneHref: 'tel:+905515129527',
  whatsappNumber: '905515129527',
  workingHours: 'Pzt – Cmt: 10:00 – 20:00',
  sundayHours: 'Pazar: 11:00 – 18:00',
  addressNote: 'Sahabiye Mah., Mustafa Kemal Paşa Blv. No: 53/D, Kocasinan / Kayseri',
};

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function formatTRY(amount: number): string {
  return `₺${amount.toLocaleString('tr-TR')}`;
}

export type StoreCategory =
  | 'Hazır Sistemler'
  | 'Ekran Kartları'
  | 'Laptoplar'
  | 'İşlemci & Set'
  | 'Parça & Ekipman';

export type ItemCondition = 'SIFIR' | 'TEST ONAYLI' | 'HİBRİT' | 'REVİZYONLU';

export type StockStatus =
  | 'STOKTA • KAYSERİ'
  | 'SON 1 ADET'
  | 'AYNI GÜN MONTAJ'
  | 'TÜKENDİ';

export interface StoreProduct {
  id: string;
  code: string;
  name: string;
  category: StoreCategory;
  condition: ItemCondition;
  badge: string;
  price: number;
  oldPrice?: number;
  stockStatus: StockStatus;
  image: string;
  shortSpec: string;
  specs: { label: string; value: string }[];
  telemetry: {
    temp: string;
    testResult: string;
    warranty: string;
  };
  fps?: {
    valorant: number;
    cs2: number;
    cyberpunk: number;
  };
  tradeEligible: boolean;
  featured?: boolean;
}

export const STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 'apex-5080',
    code: 'TGX-PC01',
    name: 'TUGON-X APEX RTX 5080',
    category: 'Hazır Sistemler',
    condition: 'SIFIR',
    badge: 'AMİRAL GEMİSİ',
    price: 118500,
    oldPrice: 124900,
    stockStatus: 'AYNI GÜN MONTAJ',
    image: '/images/hero-rig.jpg',
    shortSpec: 'Ryzen 7 9800X3D • RTX 5080 16GB • 32GB DDR5 6000MHz • 2TB Gen4 NVMe',
    specs: [
      { label: 'İşlemci', value: 'AMD Ryzen 7 9800X3D (8C/16T • 5.2GHz)' },
      { label: 'Ekran Kartı', value: 'NVIDIA GeForce RTX 5080 16GB GDDR7' },
      { label: 'Bellek (RAM)', value: '32GB (2x16) DDR5 6000MHz CL30 EXPO' },
      { label: 'Depolama', value: '2TB PCIe Gen4 NVMe M.2 (7300 MB/s)' },
      { label: 'Soğutma', value: '360mm Stealth Siyah Sıvı Soğutma' },
      { label: 'Güç Kaynağı', value: '850W 80+ Gold ATX 3.1 Full Modüler' },
    ],
    telemetry: {
      temp: 'GPU 61°C • CPU 66°C',
      testResult: 'OCCT + FurMark 2s / 0 Hata',
      warranty: '24 Ay Resmi Garanti',
    },
    fps: { valorant: 680, cs2: 495, cyberpunk: 142 },
    tradeEligible: true,
    featured: true,
  },
  {
    id: 'panorama-4070s',
    code: 'TGX-PC02',
    name: 'TUGON-X PANORAMA 4070 SUPER',
    category: 'Hazır Sistemler',
    condition: 'SIFIR',
    badge: 'AKVARYUM KASA • EN ÇOK SATAN',
    price: 66900,
    oldPrice: 71500,
    stockStatus: 'STOKTA • KAYSERİ',
    image: '/images/panoramic-rig.jpg',
    shortSpec: 'Ryzen 5 7600X • RTX 4070 SUPER 12GB • 32GB DDR5 • 360mm AIO',
    specs: [
      { label: 'İşlemci', value: 'AMD Ryzen 5 7600X (5.3GHz AM5)' },
      { label: 'Ekran Kartı', value: 'NVIDIA GeForce RTX 4070 SUPER 12GB' },
      { label: 'Bellek (RAM)', value: '32GB (2x16) DDR5 6000MHz' },
      { label: 'Depolama', value: '1TB PCIe Gen4 NVMe M.2 SSD' },
      { label: 'Kasa & Soğutma', value: 'Çift Odalı Panoramik Cam + 360mm AIO' },
      { label: 'Güç Kaynağı', value: '750W 80+ Gold Modüler PSU' },
    ],
    telemetry: {
      temp: 'GPU 63°C • CPU 67°C',
      testResult: '3DMark + OCCT Onaylı',
      warranty: '24 Ay Resmi Garanti',
    },
    fps: { valorant: 550, cs2: 390, cyberpunk: 114 },
    tradeEligible: true,
    featured: true,
  },
  {
    id: 'recon-3080',
    code: 'TGX-PC03',
    name: 'TUGON-X RECON 3080 LAB',
    category: 'Hazır Sistemler',
    condition: 'TEST ONAYLI',
    badge: '12-NOKTA SERTİFİKALI F/P',
    price: 39500,
    oldPrice: 43900,
    stockStatus: 'SON 1 ADET',
    image: '/images/custom-build.jpg',
    shortSpec: 'Ryzen 7 5800X3D • RTX 3080 10GB Revizyonlu • 32GB DDR4 • 1TB Sıfır NVMe',
    specs: [
      { label: 'İşlemci', value: 'AMD Ryzen 7 5800X3D (Testli)' },
      { label: 'Ekran Kartı', value: 'RTX 3080 10GB (Ped & PTM7950 Revizyonlu)' },
      { label: 'Bellek (RAM)', value: '32GB DDR4 3600MHz Dual Channel' },
      { label: 'Depolama', value: '1TB PCIe NVMe SSD (Sıfır)' },
      { label: 'Soğutma', value: 'Çift Kule 6 Bakır Borulu Pro Soğutucu' },
      { label: 'Güç Kaynağı', value: '750W 80+ Gold Sertifikalı PSU' },
    ],
    telemetry: {
      temp: 'GPU 65°C • Hotspot 76°C',
      testResult: 'FurMark + OCCT 2s / 0 Hata',
      warranty: '6 Ay TUGON-X Servis Garantisi',
    },
    fps: { valorant: 485, cs2: 348, cyberpunk: 96 },
    tradeEligible: true,
    featured: true,
  },
  {
    id: 'pulse-4060ti',
    code: 'TGX-PC04',
    name: 'TUGON-X PULSE 4060 Ti',
    category: 'Hazır Sistemler',
    condition: 'HİBRİT',
    badge: 'SIFIR KASA + TESTLİ GPU',
    price: 35900,
    stockStatus: 'AYNI GÜN MONTAJ',
    image: '/images/custom-build.jpg',
    shortSpec: 'Intel i5-13400F • RTX 4060 Ti 8GB • 16GB DDR4 • 1TB Sıfır Gen4 NVMe',
    specs: [
      { label: 'İşlemci', value: 'Intel Core i5-13400F (10 Çekirdek)' },
      { label: 'Ekran Kartı', value: 'NVIDIA RTX 4060 Ti 8GB (12-Nokta Testli)' },
      { label: 'Bellek (RAM)', value: '16GB (2x8) DDR4 3600MHz (Sıfır)' },
      { label: 'Depolama', value: '1TB Gen4 NVMe M.2 (Sıfır)' },
      { label: 'Kasa', value: 'Mesh Ön Panel + 4x PWM Sessiz Fan' },
      { label: 'Güç Kaynağı', value: '650W 80+ Bronze (Sıfır)' },
    ],
    telemetry: {
      temp: 'GPU 60°C • CPU 62°C',
      testResult: '0 Hata / Dijital Raporlu',
      warranty: 'Sıfır Parçalar 24 Ay • GPU 6 Ay',
    },
    fps: { valorant: 425, cs2: 312, cyberpunk: 88 },
    tradeEligible: true,
    featured: true,
  },
  {
    id: 'studio-9950x',
    code: 'TGX-PC05',
    name: 'TUGON-X STUDIO PRO 9950X',
    category: 'Hazır Sistemler',
    condition: 'SIFIR',
    badge: 'MİMARİ & 3D RENDER',
    price: 109000,
    stockStatus: 'AYNI GÜN MONTAJ',
    image: '/images/hero-rig.jpg',
    shortSpec: 'Ryzen 9 9950X (16C) • RTX 5070 Ti 16GB • 64GB DDR5 • 4TB NVMe',
    specs: [
      { label: 'İşlemci', value: 'AMD Ryzen 9 9950X (16C/32T • 5.7GHz)' },
      { label: 'Ekran Kartı', value: 'NVIDIA RTX 5070 Ti 16GB Studio' },
      { label: 'Bellek (RAM)', value: '64GB (2x32) DDR5 6000MHz Pro' },
      { label: 'Depolama', value: '2TB OS + 2TB Proje Gen4 NVMe' },
      { label: 'Soğutma', value: '360mm Sessiz İş İstasyonu AIO' },
      { label: 'Güç Kaynağı', value: '1000W 80+ Platinum Modüler' },
    ],
    telemetry: {
      temp: 'GPU 63°C • CPU 74°C',
      testResult: 'Cinebench + Blender 24s OK',
      warranty: '24 Ay Resmi Garanti',
    },
    fps: { valorant: 610, cs2: 430, cyberpunk: 128 },
    tradeEligible: true,
    featured: false,
  },
  {
    id: 'espor-3060',
    code: 'TGX-PC06',
    name: 'TUGON-X ESPOR 3060',
    category: 'Hazır Sistemler',
    condition: 'TEST ONAYLI',
    badge: 'ÖĞRENCİ & ESPOR F/P',
    price: 24800,
    stockStatus: 'STOKTA • KAYSERİ',
    image: '/images/panoramic-rig.jpg',
    shortSpec: 'Ryzen 5 5600 • RTX 3060 12GB • 16GB DDR4 • 512GB Sıfır NVMe',
    specs: [
      { label: 'İşlemci', value: 'AMD Ryzen 5 5600 (6C/12T)' },
      { label: 'Ekran Kartı', value: 'NVIDIA GeForce RTX 3060 12GB' },
      { label: 'Bellek (RAM)', value: '16GB (2x8) DDR4 3200MHz' },
      { label: 'Depolama', value: '512GB NVMe M.2 SSD (Sıfır)' },
      { label: 'Soğutma', value: 'Kule Tipi Sessiz Bakır Soğutucu' },
      { label: 'Güç Kaynağı', value: '600W 80+ Sertifikalı PSU' },
    ],
    telemetry: {
      temp: 'GPU 64°C • CPU 63°C',
      testResult: 'Tam Test Raporlu',
      warranty: '6 Ay TUGON-X Servis Garantisi',
    },
    fps: { valorant: 365, cs2: 268, cyberpunk: 72 },
    tradeEligible: true,
    featured: false,
  },
  {
    id: 'gpu-4070ti-tuf',
    code: 'TGX-GP01',
    name: 'ASUS TUF RTX 4070 Ti 12GB OC',
    category: 'Ekran Kartları',
    condition: 'TEST ONAYLI',
    badge: 'KUTU + FATURA • GÜVENLİK ETİKETLİ',
    price: 26500,
    oldPrice: 29500,
    stockStatus: 'SON 1 ADET',
    image: '/images/gpu-flagship.jpg',
    shortSpec: '12GB GDDR6X • 3 Fanlı TUF Soğutma • FurMark 63°C • Sessiz Rulman',
    specs: [
      { label: 'Bellek', value: '12GB GDDR6X • 192-bit' },
      { label: 'Soğutma', value: '3x Axial-Tech Fan • Metal Backplate' },
      { label: 'Durum', value: 'Kutu + Fatura Mevcut • Açılmamış Kart' },
      { label: 'Güç Girişi', value: '16-pin 12VHPWR (Dönüştürücü Dahil)' },
    ],
    telemetry: {
      temp: 'FurMark 63°C • Hotspot 74°C',
      testResult: 'OCCT VRAM 0 Hata',
      warranty: '6 Ay TUGON-X Test Garantisi',
    },
    tradeEligible: true,
    featured: true,
  },
  {
    id: 'gpu-3080-trio',
    code: 'TGX-GP02',
    name: 'MSI RTX 3080 Gaming Z Trio 10GB',
    category: 'Ekran Kartları',
    condition: 'REVİZYONLU',
    badge: 'PED & PTM7950 REVİZYONLU',
    price: 16200,
    stockStatus: 'STOKTA • KAYSERİ',
    image: '/images/gpu-flagship.jpg',
    shortSpec: '10GB GDDR6X • Yeni 15W/mK Termal Pedler • FurMark 65°C',
    specs: [
      { label: 'Bellek', value: '10GB GDDR6X • 320-bit' },
      { label: 'Bakım Durumu', value: 'TUGON-X Lab Ped & PTM7950 Yenilendi' },
      { label: 'Performans', value: '2K Ultra & 4K High Hazır' },
      { label: 'Önerilen PSU', value: '750W 80+ Kaliteli PSU' },
    ],
    telemetry: {
      temp: 'FurMark 65°C • VRAM 76°C',
      testResult: '30dk FurMark + MATS/MODS OK',
      warranty: '6 Ay TUGON-X Servis Garantisi',
    },
    tradeEligible: true,
    featured: false,
  },
  {
    id: 'gpu-4060-new',
    code: 'TGX-GP03',
    name: 'Gigabyte RTX 4060 Windforce OC 8GB',
    category: 'Ekran Kartları',
    condition: 'SIFIR',
    badge: 'KAPALI KUTU • FATURALI',
    price: 13900,
    stockStatus: 'STOKTA • KAYSERİ',
    image: '/images/gpu-flagship.jpg',
    shortSpec: '8GB GDDR6 • DLSS 3 Frame Generation • 115W Düşük Güç Tüketimi',
    specs: [
      { label: 'Bellek', value: '8GB GDDR6 • PCIe 4.0' },
      { label: 'Özellik', value: 'DLSS 3.5 • AV1 Encoder • Ultra Sessiz' },
      { label: 'Kutu Durumu', value: 'Sıfır Açılmamış Kapalı Kutu' },
      { label: 'Güç İhtiyacı', value: '550W PSU ile Sorunsuz Çalışır' },
    ],
    telemetry: {
      temp: 'Sıfır Kapalı Kutu',
      testResult: 'Distribütör Onaylı',
      warranty: '24 Ay Türkiye Resmi Garanti',
    },
    tradeEligible: true,
    featured: false,
  },
  {
    id: 'laptop-rog-g16',
    code: 'TGX-LP01',
    name: 'ASUS ROG Strix G16 • i7-13650HX / RTX 4060',
    category: 'Laptoplar',
    condition: 'TEST ONAYLI',
    badge: 'BAKIMLI • %94 PİL SAĞLIĞI',
    price: 37500,
    oldPrice: 41000,
    stockStatus: 'SON 1 ADET',
    image: '/images/gaming-laptop.jpg',
    shortSpec: 'i7-13650HX • RTX 4060 140W • 16GB DDR5 • 1TB NVMe • 165Hz Ekran',
    specs: [
      { label: 'İşlemci', value: 'Intel Core i7-13650HX (14 Çekirdek)' },
      { label: 'Ekran Kartı', value: 'NVIDIA RTX 4060 8GB (140W Tam Güç)' },
      { label: 'Bellek & Disk', value: '16GB DDR5 4800MHz • 1TB Gen4 NVMe' },
      { label: 'Ekran', value: '16" FHD+ 165Hz %100 sRGB IPS' },
    ],
    telemetry: {
      temp: 'TUGON-X Yeni Bakımlı • 71°C',
      testResult: 'Ölü Piksel Yok • Pil %94',
      warranty: '6 Ay TUGON-X Garanti',
    },
    tradeEligible: true,
    featured: true,
  },
  {
    id: 'laptop-legion-5pro',
    code: 'TGX-LP02',
    name: 'Lenovo Legion 5 Pro • R7 6800H / RTX 3070 Ti',
    category: 'Laptoplar',
    condition: 'TEST ONAYLI',
    badge: '2K 165Hz • 150W TAM GÜÇ',
    price: 34900,
    stockStatus: 'STOKTA • KAYSERİ',
    image: '/images/gaming-laptop.jpg',
    shortSpec: 'Ryzen 7 6800H • RTX 3070 Ti 150W • 32GB DDR5 • 1TB NVMe • 2K 165Hz',
    specs: [
      { label: 'İşlemci', value: 'AMD Ryzen 7 6800H (8C/16T)' },
      { label: 'Ekran Kartı', value: 'NVIDIA RTX 3070 Ti 8GB (150W MUX Switch)' },
      { label: 'Bellek & Disk', value: '32GB DDR5 • 1TB NVMe SSD' },
      { label: 'Ekran', value: '16" WQXGA (2560x1600) 165Hz 500 Nit' },
    ],
    telemetry: {
      temp: 'PTM7950 Bakımlı • 72°C',
      testResult: 'OCCT + FurMark Raporlu',
      warranty: '6 Ay TUGON-X Garanti',
    },
    tradeEligible: true,
    featured: false,
  },
  {
    id: 'bundle-am5-7500f',
    code: 'TGX-ST01',
    name: 'AM5 DDR5 Upgrade Seti • Ryzen 5 7500F + B650M + 32GB',
    category: 'İşlemci & Set',
    condition: 'SIFIR',
    badge: 'BIOS GÜNCEL • TAKAS İMKANI',
    price: 18400,
    stockStatus: 'STOKTA • KAYSERİ',
    image: '/images/hardware-trade.jpg',
    shortSpec: 'Ryzen 5 7500F + B650M Anakart + 32GB DDR5 6000MHz CL30 Hazır Set',
    specs: [
      { label: 'İşlemci', value: 'AMD Ryzen 5 7500F (AM5 • 5.0GHz)' },
      { label: 'Anakart', value: 'B650M DDR5 M.2 Soğutuculu (Son BIOS)' },
      { label: 'Bellek', value: '32GB (2x16) DDR5 6000MHz EXPO' },
      { label: 'Montaj', value: 'Kayseri’de Ücretsiz Kasa İçi Montaj Desteği' },
    ],
    telemetry: {
      temp: 'Sıfır Parçalar • Testli Teslim',
      testResult: 'EXPO Stabilite Onaylı',
      warranty: '24 Ay Resmi Garanti',
    },
    tradeEligible: true,
    featured: false,
  },
  {
    id: 'bundle-ssd-ram',
    code: 'TGX-PR01',
    name: 'Samsung 990 PRO 2TB Gen4 NVMe M.2 SSD',
    category: 'Parça & Ekipman',
    condition: 'SIFIR',
    badge: '7450 MB/s OKUMA HIZI',
    price: 6850,
    stockStatus: 'STOKTA • KAYSERİ',
    image: '/images/hardware-trade.jpg',
    shortSpec: '2TB PCIe 4.0 x4 • 7450/6900 MB/s • Windows & Veri Aktarım Desteği',
    specs: [
      { label: 'Kapasite', value: '2TB M.2 2280 NVMe PCIe 4.0' },
      { label: 'Hız', value: '7450 MB/s Okuma • 6900 MB/s Yazma' },
      { label: 'Uyumluluk', value: 'Masaüstü PC, Laptop & PS5 Uyumlu' },
      { label: 'Hizmet', value: 'İsteğe Bağlı Klonlama & Montaj' },
    ],
    telemetry: {
      temp: 'Sıfır Orijinal Ürün',
      testResult: 'Samsung Magician Doğrulamalı',
      warranty: '24 Ay Resmi Garanti',
    },
    tradeEligible: false,
    featured: false,
  },
];

export const TEST_PROTOCOL_STEPS = [
  {
    code: '01',
    title: 'Mikroskobik PCB & Fiziksel Denetim',
    tool: 'Stereo Mikroskop + ESD Tezgah',
    desc: 'PCB oksitlenmesi, kapasitör şişmesi, pin eğikliği ve müdahale geçmişi mikroskop altında milimetrik incelenir.',
    metric: '100% PCB DENETİMİ',
  },
  {
    code: '02',
    title: 'GPU Stres & Hotspot Analizi',
    tool: 'FurMark + 3DMark Time Spy',
    desc: 'Çekirdek sıcaklığı, VRAM ve Hotspot farkı tam yükte takip edilir; artifact veya throttling varsa elenir.',
    metric: 'ΔT < 14°C HOTSPOT',
  },
  {
    code: '03',
    title: 'CPU, VRM & Güç Kararlılık Testi',
    tool: 'OCCT Power + Cinebench R24',
    desc: 'İşlemci, anakart VRM ve PSU hatları aynı anda %100 yüke sokularak voltaj kararlılığı belgelenir.',
    metric: '0 HATA TOLERANSI',
  },
  {
    code: '04',
    title: 'RAM & NVMe Sağlık Doğrulaması',
    tool: 'MemTest86 + CrystalDiskInfo',
    desc: 'Bellek modüllerinde bit hatası taraması, SSD blok sağlığı ve okuma-yazma hızları eksiksiz kontrol edilir.',
    metric: '98%+ SAĞLIK EŞİĞİ',
  },
  {
    code: '05',
    title: 'Termal Optimizasyon & Akustik Eğri',
    tool: 'MX-6 / PTM7950 + PWM Kalibrasyon',
    desc: 'Yüksek iletkenlikli macun/ped uygulaması ve sessiz fan profili ile hem serin hem sessiz çalışma sağlanır.',
    metric: '-18°C ORT. DÜŞÜŞ',
  },
  {
    code: '06',
    title: 'BIOS, Sürücü & Teslim Raporu',
    tool: 'XMP/EXPO + Dijital Test Raporu',
    desc: 'En güncel stabil BIOS, chipset ve GPU sürücüleri kurulur; tüm test sonuçlarıyla tak-çalıştır teslim edilir.',
    metric: 'TAK & ÇALIŞTIR',
  },
];

export type BuilderCategoryKey =
  | 'cpu'
  | 'gpu'
  | 'motherboard'
  | 'ram'
  | 'storage'
  | 'cooling';

export interface BuilderOption {
  id: string;
  label: string;
  sublabel: string;
  priceNew: number;
  priceUsed: number;
  watts: number;
  score: number;
  inStock?: boolean;
}

export type BuilderCatalog = Record<BuilderCategoryKey, BuilderOption[]>;

export const BUILDER_CATALOG: BuilderCatalog = {
  cpu: [
    {
      id: 'r5-5600',
      label: 'AMD Ryzen 5 5600',
      sublabel: '6 Çekirdek • AM4 Fiyat/Performans',
      priceNew: 4600,
      priceUsed: 3200,
      watts: 65,
      score: 68,
    },
    {
      id: 'i5-14400f',
      label: 'Intel Core i5-14400F',
      sublabel: '10 Çekirdek • Oyun & Çoklu Görev',
      priceNew: 7900,
      priceUsed: 5900,
      watts: 95,
      score: 79,
    },
    {
      id: 'r5-7600x',
      label: 'AMD Ryzen 5 7600X',
      sublabel: 'AM5 DDR5 • 5.3GHz Yüksek FPS',
      priceNew: 8800,
      priceUsed: 6800,
      watts: 105,
      score: 86,
    },
    {
      id: 'r7-9800x3d',
      label: 'AMD Ryzen 7 9800X3D',
      sublabel: '3D V-Cache • Zirve Oyun İşlemcisi',
      priceNew: 21500,
      priceUsed: 18500,
      watts: 120,
      score: 100,
    },
    {
      id: 'r9-9950x',
      label: 'AMD Ryzen 9 9950X',
      sublabel: '16 Çekirdek • Render & İş İstasyonu',
      priceNew: 27900,
      priceUsed: 23500,
      watts: 170,
      score: 98,
    },
  ],
  gpu: [
    {
      id: 'rtx-3060',
      label: 'GeForce RTX 3060 12GB',
      sublabel: '1080p Espor & Giriş Render',
      priceNew: 12900,
      priceUsed: 8600,
      watts: 170,
      score: 62,
    },
    {
      id: 'rtx-4060ti',
      label: 'GeForce RTX 4060 Ti 8GB/16GB',
      sublabel: 'DLSS 3 Frame Gen • 1080p Ultra',
      priceNew: 18500,
      priceUsed: 13800,
      watts: 165,
      score: 75,
    },
    {
      id: 'rtx-3080',
      label: 'GeForce RTX 3080 10GB',
      sublabel: 'Revizyonlu 2K Saf Kas Gücü',
      priceNew: 24500,
      priceUsed: 15900,
      watts: 320,
      score: 83,
    },
    {
      id: 'rtx-4070s',
      label: 'GeForce RTX 4070 SUPER 12GB',
      sublabel: '2K Ultra & Yüksek Verimlilik',
      priceNew: 28900,
      priceUsed: 22900,
      watts: 220,
      score: 89,
    },
    {
      id: 'rtx-5080',
      label: 'GeForce RTX 5080 16GB GDDR7',
      sublabel: '4K Ultra • Yeni Nesil Amiral Gemisi',
      priceNew: 56500,
      priceUsed: 49500,
      watts: 360,
      score: 100,
    },
  ],
  motherboard: [
    {
      id: 'mb-b550',
      label: 'B550M / H610M Pro Serisi',
      sublabel: 'M.2 Soğutuculu Stabil Anakart',
      priceNew: 3600,
      priceUsed: 2400,
      watts: 35,
      score: 76,
    },
    {
      id: 'mb-b650',
      label: 'B650M Wi-Fi DDR5 Gaming',
      sublabel: 'Güçlü VRM • PCIe 4.0 • Bluetooth & Wi-Fi',
      priceNew: 6400,
      priceUsed: 4900,
      watts: 45,
      score: 90,
    },
    {
      id: 'mb-x870',
      label: 'X870E / Z790 ProArt & ROG',
      sublabel: 'PCIe 5.0 • 18+2 Faz Overclock Hazır',
      priceNew: 13900,
      priceUsed: 10800,
      watts: 55,
      score: 100,
    },
  ],
  ram: [
    {
      id: 'ram-16',
      label: '16GB (2x8) 3600MHz Dual',
      sublabel: 'Dual Channel Stabil Performans',
      priceNew: 1950,
      priceUsed: 1250,
      watts: 10,
      score: 72,
    },
    {
      id: 'ram-32',
      label: '32GB (2x16) DDR5 6000MHz CL30',
      sublabel: 'EXPO / XMP Düşük Gecikme',
      priceNew: 4900,
      priceUsed: 3700,
      watts: 14,
      score: 92,
    },
    {
      id: 'ram-64',
      label: '64GB (2x32) DDR5 6000MHz Pro',
      sublabel: '4K Video Kurgu, 3D & AI Hazır',
      priceNew: 9400,
      priceUsed: 7600,
      watts: 18,
      score: 100,
    },
  ],
  storage: [
    {
      id: 'ssd-512',
      label: '512GB NVMe M.2 Gen4',
      sublabel: 'Hızlı Açılış & Temel Oyun Arşivi',
      priceNew: 1650,
      priceUsed: 1200,
      watts: 6,
      score: 75,
    },
    {
      id: 'ssd-1tb',
      label: '1TB PCIe Gen4 NVMe (7000 MB/s)',
      sublabel: 'DRAM Önbellekli Yüksek Hız',
      priceNew: 3250,
      priceUsed: 2500,
      watts: 8,
      score: 90,
    },
    {
      id: 'ssd-2tb',
      label: '2TB PCIe Gen4 Pro NVMe',
      sublabel: 'Geniş Kütüphane & Proje Diski',
      priceNew: 6400,
      priceUsed: 5100,
      watts: 10,
      score: 100,
    },
  ],
  cooling: [
    {
      id: 'cool-tower',
      label: 'Kule Soğutucu + Mesh Kasa + 650W 80+',
      sublabel: 'Sessiz & Ekonomik Hava Akışı',
      priceNew: 5800,
      priceUsed: 4100,
      watts: 25,
      score: 78,
    },
    {
      id: 'cool-240',
      label: '240mm AIO + Panoramik Cam Kasa + 750W Gold',
      sublabel: 'Dengeli Termal Performans & Modüler PSU',
      priceNew: 10200,
      priceUsed: 7800,
      watts: 35,
      score: 90,
    },
    {
      id: 'cool-360',
      label: '360mm Flagship AIO + Premium Kasa + 850W ATX 3.1',
      sublabel: 'Maksimum Soğutma & Özel Örgü Kablolama',
      priceNew: 15800,
      priceUsed: 12400,
      watts: 45,
      score: 100,
    },
  ],
};

export interface ThermalPackage {
  id: string;
  code: string;
  tag: string;
  title: string;
  subtitle: string;
  duration: string;
  price: number;
  priceLabel: string;
  features: string[];
}

export const THERMAL_PACKAGES: ThermalPackage[] = [
  {
    id: 'srv-standart-bakim',
    code: 'TGX-SRV01',
    tag: 'EN POPÜLER',
    title: 'Pro Kasa & Laptop Termal Bakım',
    subtitle: 'Isınma, fan uğultusu ve FPS düşüşüne kesin çözüm',
    duration: '60 – 90 Dakika',
    price: 950,
    priceLabel: '₺950',
    features: [
      'Komple toz, blok ve fan kanalı anti-statik derin temizliği',
      'Arctic MX-6 veya Honeywell PTM7950 faz değişimli termal uygulama',
      'Fan rulman kontrolü & BIOS akıllı sessiz fan eğrisi kalibrasyonu',
      'Bakım öncesi ve sonrası sıcaklık karşılaştırma raporu',
    ],
  },
  {
    id: 'srv-gpu-revizyon',
    code: 'TGX-SRV02',
    tag: 'EKRAN KARTI ÖZEL',
    title: 'GPU Termal Ped & Hotspot Revizyonu',
    subtitle: 'Yüksek VRAM ve Hotspot sıcaklıklarını fabrika değerinin altına indirin',
    duration: '2 – 3 Saat',
    price: 1650,
    priceLabel: '₺1.650',
    features: [
      'Mikrometre ile kart modeline özel 15W/mK+ termal ped değişimi',
      'Pump-out yapmayan endüstriyel faz değişimli GPU çekirdek uygulaması',
      'Heatsink & PCB izopropil alkol (IPA) ile kalıntısız temizlik',
      '30 Dakika FurMark + OCCT VRAM test & dijital rapor teslimi',
    ],
  },
  {
    id: 'srv-ekspertiz',
    code: 'TGX-SRV03',
    tag: 'ALIM ÖNCESİ KONTROL',
    title: 'Bilgisayar & Parça Ekspertiz',
    subtitle: 'Kayseri’de PC veya ekran kartı almadan önce riski sıfırlayın',
    duration: '45 – 60 Dakika',
    price: 600,
    priceLabel: '₺600',
    features: [
      'Mikroskobik tamir/müdahale geçmişi ve güvenlik bandı kontrolü',
      'FurMark, OCCT, MemTest86, CrystalDiskInfo tam yük stres paketi',
      'VRAM hata taraması, güç çekişi ve Hotspot sıcaklık analizi',
      'Alınır / Pazarlık Gerekir / Uzak Durun net uzman ekspertiz raporu',
    ],
  },
];

export interface DiagnosticCase {
  id: string;
  device: 'Masaüstü PC' | 'Laptop' | 'Ekran Kartı' | 'Anakart';
  symptom: string;
  causes: string[];
  solution: string;
  eta: string;
  warranty: string;
}

export const REPAIR_DIAGNOSTICS: DiagnosticCase[] = [
  {
    id: 'no-display',
    device: 'Masaüstü PC',
    symptom: 'Kasa çalışıyor ama ekrana görüntü gelmiyor',
    causes: [
      'RAM slot oksitlenmesi veya bellek arızası',
      'Ekran kartı güç/PCIe iletişim arızası veya VRAM hatası',
      'Bozuk BIOS yazılımı ya da anakart CPU besleme devresi',
    ],
    solution:
      'Debug LED & osiloskop voltaj ölçümü, yedek test donanımlarıyla izole arıza tespiti, gerekiyorsa harici programlayıcı ile BIOS yazımı veya anakart/GPU onarımı.',
    eta: 'Aynı Gün Tespit • 1–2 İş Günü Onarım',
    warranty: '6 Ay İşçilik & Parça Garantisi',
  },
  {
    id: 'gpu-artifact',
    device: 'Ekran Kartı',
    symptom: 'Ekranda çizgiler / yeşil noktalar (Artifact) veya sürücü çökmesi',
    causes: [
      'Arızalı GDDR6 / GDDR6X bellek (VRAM) modülü',
      'Soğuk lehim veya termal stres kaynaklı BGA temas sorunu',
      'VRM faz / DrMOS güç katı kararsızlığı',
    ],
    solution:
      'Özel VRAM test yazılımı (MATS/MODS) ile bozuk bellek kanalının nokta atışı tespiti, profesyonel BGA istasyonunda çip değişimi ve tam yük testi.',
    eta: '2–4 İş Günü',
    warranty: '6 Ay TUGON-X Servis Garantisi',
  },
  {
    id: 'laptop-power',
    device: 'Laptop',
    symptom: 'Şarj almıyor, hiç tetiklemiyor veya sıvı teması oldu',
    causes: [
      'Giriş mosfeti / şarj entegresi (BQ/ISL) kısa devresi',
      'DC Jack / Type-C PD kontrolcü yanığı',
      'Sıvı teması kaynaklı SMD hat oksitlenmesi',
    ],
    solution:
      'Termal kamera ve laboratuvar güç kaynağı ile kısa devre noktasının tespiti, ultrasonik temizlik, mikroskop altında mikro-lehimleme ve devre onarımı.',
    eta: '1–3 İş Günü (Sıvı temasında acil müdahale)',
    warranty: '6 Ay Onarım Garantisi',
  },
  {
    id: 'laptop-thermal',
    device: 'Laptop',
    symptom: 'Aşırı ısınıyor, oyunda aniden kapanıyor veya FPS düşüyor',
    causes: [
      'Kurumuş fabrika macunu / sıvı metal kayması',
      'Tıkanmış soğutucu ızgaralar ve arızalı fan motoru',
      'VRM termal macun/pedlerinin görevini yitirmesi',
    ],
    solution:
      'PTM7950 / yüksek performanslı termal bakım, gerekiyorsa orijinal fan değişimi, blok temizliği ve tam yük kararlılık doğrulaması.',
    eta: 'Aynı Gün (1–2 Saat)',
    warranty: '6 Ay Bakım & Fan Garantisi',
  },
  {
    id: 'laptop-screen',
    device: 'Laptop',
    symptom: 'Kırık ekran, kırık menteşe / kasa veya klavye sorunu',
    causes: [
      'Darbe kaynaklı IPS/OLED panel kırığı veya eDP flex kablo hasarı',
      'Sertleşen menteşe nedeniyle kasa vida yuvalarının kopması',
      'Tuş basmama veya sıvı kaynaklı klavye arızası',
    ],
    solution:
      'Birebir uyumlu yüksek tazeleme hızlı (60Hz–240Hz) orijinal kalite panel değişimi, çelik destekli kalıcı menteşe & kasa revizyonu.',
    eta: 'Aynı Gün – 2 İş Günü',
    warranty: '6–12 Ay Parça Garantisi',
  },
  {
    id: 'mb-bios',
    device: 'Anakart',
    symptom: 'BIOS güncellemesi yarıda kaldı, pin eğildi veya USB/ses çalışmıyor',
    causes: [
      'Elektrik kesintisi sonucu bozulan SPI BIOS çipi',
      'Montaj hatası kaynaklı LGA işlemci soket pin eğilmesi',
      'Super I/O veya ses/LAN entegre arızası',
    ],
    solution:
      'Harici EEPROM programlayıcı ile fabrika BIOS kurtarma, mikroskop altında hassas soket pin düzeltme veya entegre değişimi.',
    eta: '1–2 İş Günü',
    warranty: '6 Ay Servis Garantisi',
  },
];

export const TESTIMONIALS = [
  {
    name: 'Mertcan K.',
    role: 'Kayseri / Talas • RTX 4070 Super Sistem',
    quote:
      'Bütçeme göre özel sistem topladık. Montaj kablolaması fabrikadan çıkmış gibiydi, teslim almadan önce 2 saatlik OCCT ve FurMark raporunu önüme koydular. Kayseri’de böyle şeffaf yer zor bulunur.',
    tag: 'TOPLAMA PC',
  },
  {
    name: 'Emre Y.',
    role: 'Kayseri / Melikgazi • GPU Revizyon & Bakım',
    quote:
      'RTX 3080 kartım oyunda 88 dereceye fırlayıp fanları uçak gibi bağırıyordu. TUGON-X’te ped ve macun revizyonu sonrası 64 dereceyi geçmiyor. Hem sessizleşti hem FPS dropları bitti.',
    tag: 'TEST & BAKIM',
  },
  {
    name: 'Hakan D.',
    role: 'Kayseri / Kocasinan • Takas & Alım-Satım',
    quote:
      'Eski bilgisayarımı öldürmeden piyasa değerinde sayıp üstüne fark vererek DDR5 sisteme geçtim. Hiç laf kalabalığı yok, testini yapıp anında net rakam veriyorlar.',
    tag: 'ALIM-SATIM',
  },
  {
    name: 'Zeynep A.',
    role: 'Mimar • Laptop Anakart Tamiri',
    quote:
      'Başka iki yerin "anakart değişecek, kurtulmaz" dediği iş laptopumu 2 günde çip seviyesinde kurtardılar. Projelerimin tek bir dosyası bile kaybolmadı, gerçekten işinin ehli.',
    tag: 'TAMİR',
  },
];

export const FAQS = [
  {
    q: 'Sepete eklediğim ürünler nasıl sipariş edilir?',
    a: 'Beğendiğiniz hazır sistemleri, ekran kartlarını, laptopları veya bakım paketlerini sepete ekledikten sonra “WhatsApp ile Siparişi Gönder” butonuna basmanız yeterlidir. Tüm sepet özetiniz otomatik olarak 0551 512 95 27 WhatsApp hattımıza düşer; stok, güncel fiyat ve Kayseri elden teslim / kargo detayını anında netleştiririz.',
  },
  {
    q: 'Toplama sistem veya ekran kartı alırken nasıl güvenebilirim?',
    a: 'TUGON-X’te hiçbir donanım sadece “çalışıyor” diye satılmaz. Her parça FurMark, OCCT, MemTest86 ve mikroskobik PCB kontrolünden geçer. Test sonuçlarını Kayseri’de gözünüzün önünde canlı izleyebilir, yazılı/görsel test raporu ve TUGON-X servis garantisi ile teslim alabilirsiniz.',
  },
  {
    q: 'Eski bilgisayarımı veya parçalarımı getirip yeni sistemle takas edebilir miyim?',
    a: 'Evet! Çalışan ve temiz masaüstü PC, laptop, ekran kartı, işlemci-anakart seti ve monitörlerinizi gerçek piyasa değerinde nakit alıyor ya da yeni toplayacağınız sistemin fiyatından anında düşüyoruz.',
  },
  {
    q: 'Arıza tespiti ücretli mi? Tamir fiyatı sürpriz çıkar mı?',
    a: 'Ön arıza tespiti şeffaf şekilde yapılır ve size net fiyat + onarım süresi bilgisi verilir. Sizin onayınız olmadan hiçbir ücretli parça değişimi veya işlem uygulanmaz.',
  },
  {
    q: 'Kayseri dışından alım, satım veya toplama sistem için gönderim yapabilir miyim?',
    a: 'Kayseri içi elden teslim ve yerinde test önceliğimizdir; ayrıca Türkiye’nin 81 iline çift kat köpüklü, ekran kartı destekli korumalı paketleme ile güvenli kargo gönderimi sağlıyoruz.',
  },
];
