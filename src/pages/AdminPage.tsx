import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Cloud,
  Database,
  Edit3,
  ExternalLink,
  HardDrive,
  ImagePlus,
  Lock,
  LogOut,
  Package,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  formatTRY,
  ItemCondition,
  StockStatus,
  StoreCategory,
  StoreProduct,
} from '../data/siteData';
import { useStore } from '../context/StoreContext';

const SESSION_AUTH_KEY = 'tugonx_admin_session_pwd_v1';

const CATEGORIES: StoreCategory[] = [
  'Hazır Sistemler',
  'Ekran Kartları',
  'Laptoplar',
  'İşlemci & Set',
  'Parça & Ekipman',
];

const CONDITIONS: ItemCondition[] = ['SIFIR', 'TESTLİ 2. EL', 'HİBRİT', 'REVİZYONLU'];

const STOCK_STATUSES: StockStatus[] = [
  'STOKTA • KAYSERİ',
  'SON 1 ADET',
  'AYNI GÜN MONTAJ',
  'TÜKENDİ',
];

const PRESET_IMAGES = [
  { label: 'Amiral Kasa', url: '/images/hero-rig.jpg' },
  { label: 'Akvaryum Kasa', url: '/images/panoramic-rig.jpg' },
  { label: 'Özel Montaj', url: '/images/custom-build.jpg' },
  { label: 'Ekran Kartı', url: '/images/gpu-flagship.jpg' },
  { label: 'Oyuncu Laptop', url: '/images/gaming-laptop.jpg' },
  { label: 'Parça & Set', url: '/images/hardware-trade.jpg' },
];

interface ProductFormState {
  id: string;
  code: string;
  name: string;
  category: StoreCategory;
  condition: ItemCondition;
  stockStatus: StockStatus;
  badge: string;
  price: string;
  oldPrice: string;
  image: string;
  shortSpec: string;
  specsText: string;
  temp: string;
  testResult: string;
  warranty: string;
  tradeEligible: boolean;
  featured: boolean;
}

function createEmptyForm(): ProductFormState {
  return {
    id: '',
    code: `TGX-${Math.floor(100 + Math.random() * 900)}`,
    name: '',
    category: 'Hazır Sistemler',
    condition: 'TESTLİ 2. EL',
    stockStatus: 'STOKTA • KAYSERİ',
    badge: 'KAYSERİ STOK',
    price: '',
    oldPrice: '',
    image: '/images/hero-rig.jpg',
    shortSpec: '',
    specsText: 'İşlemci: \nEkran Kartı: \nRAM: \nSSD: ',
    temp: 'GPU 63°C • Testli',
    testResult: 'FurMark + OCCT / 0 Hata',
    warranty: '6 Ay TUGON-X Servis Garantisi',
    tradeEligible: true,
    featured: false,
  };
}

function productToForm(p: StoreProduct): ProductFormState {
  return {
    id: p.id,
    code: p.code,
    name: p.name,
    category: p.category,
    condition: p.condition,
    stockStatus: p.stockStatus,
    badge: p.badge,
    price: String(p.price),
    oldPrice: p.oldPrice ? String(p.oldPrice) : '',
    image: p.image,
    shortSpec: p.shortSpec,
    specsText: p.specs.map((s) => `${s.label}: ${s.value}`).join('\n'),
    temp: p.telemetry.temp,
    testResult: p.telemetry.testResult,
    warranty: p.telemetry.warranty,
    tradeEligible: p.tradeEligible,
    featured: Boolean(p.featured),
  };
}

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Görsel okunamadı.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Geçersiz görsel dosyası.'));
      img.onload = () => {
        const maxSide = 880;
        let w = img.width;
        let h = img.height;
        if (w > maxSide || h > maxSide) {
          if (w >= h) {
            h = Math.round((h * maxSide) / w);
            w = maxSide;
          } else {
            w = Math.round((w * maxSide) / h);
            h = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Tarayıcı görsel işlemeyi desteklemiyor.'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const AdminPage: React.FC = () => {
  const {
    products,
    storageMode,
    verifyAdminPassword,
    saveProduct,
    setStockStatus,
    deleteProduct,
    resetToDefaults,
  } = useStore();

  const [adminPassword, setAdminPassword] = useState<string>(() => {
    try {
      return sessionStorage.getItem(SESSION_AUTH_KEY) || '';
    } catch {
      return '';
    }
  });
  const [authenticated, setAuthenticated] = useState<boolean>(() => Boolean(adminPassword));
  const [loginInput, setLoginInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState<'ALL' | 'IN_STOCK' | 'SOLD_OUT'>('ALL');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  // Add / Edit Product Modal State
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(createEmptyForm);
  const [savingForm, setSavingForm] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const flashNotice = (type: 'ok' | 'err', text: string) => {
    setStatusNotice({ type, text });
    window.setTimeout(() => setStatusNotice(null), 3200);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError('');
    const res = await verifyAdminPassword(loginInput);
    setLoginBusy(false);
    if (!res.ok) {
      setLoginError(res.error || 'Şifre doğrulanamadı.');
      return;
    }
    const clean = loginInput.trim();
    setAdminPassword(clean);
    setAuthenticated(true);
    try {
      sessionStorage.setItem(SESSION_AUTH_KEY, clean);
    } catch {
      // ignore
    }
  };

  const handleLogout = () => {
    setAuthenticated(false);
    setAdminPassword('');
    setLoginInput('');
    try {
      sessionStorage.removeItem(SESSION_AUTH_KEY);
    } catch {
      // ignore
    }
  };

  const stats = useMemo(() => {
    const soldOut = products.filter((p) => p.stockStatus === 'TÜKENDİ').length;
    const lastOne = products.filter((p) => p.stockStatus === 'SON 1 ADET').length;
    return {
      total: products.length,
      inStock: products.length - soldOut,
      lastOne,
      soldOut,
    };
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (stockFilter === 'IN_STOCK' && p.stockStatus === 'TÜKENDİ') return false;
      if (stockFilter === 'SOLD_OUT' && p.stockStatus !== 'TÜKENDİ') return false;
      if (q) {
        const hay = `${p.name} ${p.code} ${p.category} ${p.shortSpec}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, search, stockFilter]);

  const handleQuickStock = async (id: string, nextStatus: StockStatus) => {
    setBusyId(id);
    const res = await setStockStatus(id, nextStatus, adminPassword);
    setBusyId(null);
    if (!res.ok) {
      flashNotice('err', res.error || 'Güncelleme başarısız.');
      if (res.error?.toLowerCase().includes('şifre')) handleLogout();
      return;
    }
    flashNotice(
      'ok',
      nextStatus === 'TÜKENDİ'
        ? 'Ürün TÜKENDİ olarak işaretlendi.'
        : `Stok durumu "${nextStatus}" olarak güncellendi.`
    );
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    const res = await deleteProduct(id, adminPassword);
    setBusyId(null);
    setConfirmDeleteId(null);
    if (!res.ok) {
      flashNotice('err', res.error || 'Ürün silinemedi.');
      return;
    }
    flashNotice('ok', 'Ürün mağazadan kaldırıldı.');
  };

  const openNewEditor = () => {
    setForm(createEmptyForm());
    setEditorOpen(true);
  };

  const openEditEditor = (p: StoreProduct) => {
    setForm(productToForm(p));
    setEditorOpen(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const compressed = await compressImageFile(file);
      setForm((prev) => ({ ...prev, image: compressed }));
      flashNotice('ok', 'Fotoğraf optimize edilip eklendi.');
    } catch (err) {
      flashNotice('err', err instanceof Error ? err.message : 'Fotoğraf yüklenemedi.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(form.price.replace(/[^\d]/g, ''));
    if (!form.name.trim() || !numericPrice) {
      flashNotice('err', 'Ürün adı ve geçerli bir fiyat girin.');
      return;
    }

    const numericOldPrice = form.oldPrice.trim()
      ? Number(form.oldPrice.replace(/[^\d]/g, ''))
      : undefined;

    const specs = form.specsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const idx = line.indexOf(':');
        if (idx === -1) return { label: 'Özellik', value: line };
        return {
          label: line.slice(0, idx).trim() || 'Özellik',
          value: line.slice(idx + 1).trim(),
        };
      })
      .filter((s) => s.value.length > 0);

    const existing = form.id ? products.find((x) => x.id === form.id) : undefined;

    const payload: StoreProduct = {
      id:
        form.id ||
        `tgx-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      code: form.code.trim().toUpperCase() || `TGX-${Math.floor(100 + Math.random() * 900)}`,
      name: form.name.trim(),
      category: form.category,
      condition: form.condition,
      stockStatus: form.stockStatus,
      badge: form.badge.trim().toUpperCase() || 'KAYSERİ STOK',
      price: numericPrice,
      ...(numericOldPrice && numericOldPrice > numericPrice
        ? { oldPrice: numericOldPrice }
        : {}),
      image: form.image.trim() || '/images/hero-rig.jpg',
      shortSpec: form.shortSpec.trim() || specs.map((s) => s.value).slice(0, 3).join(' • '),
      specs: specs.length > 0 ? specs : [{ label: 'Durum', value: form.condition }],
      telemetry: {
        temp: form.temp.trim() || 'TUGON-X Testli',
        testResult: form.testResult.trim() || '12-Nokta Onaylı / 0 Hata',
        warranty: form.warranty.trim() || 'TUGON-X Garanti',
      },
      ...(existing?.fps ? { fps: existing.fps } : {}),
      tradeEligible: form.tradeEligible,
      featured: form.featured,
    };

    setSavingForm(true);
    const res = await saveProduct(payload, adminPassword);
    setSavingForm(false);

    if (!res.ok) {
      flashNotice('err', res.error || 'Ürün kaydedilemedi.');
      return;
    }

    setEditorOpen(false);
    flashNotice('ok', form.id ? 'Ürün güncellendi!' : 'Yeni ürün mağazaya eklendi!');
  };

  const handleResetDefaults = async () => {
    if (!window.confirm('Mağazayı varsayılan 13 ürüne döndürmek istediğinize emin misiniz?')) {
      return;
    }
    const res = await resetToDefaults(adminPassword);
    if (res.ok) flashNotice('ok', 'Varsayılan mağaza kataloğu geri yüklendi.');
    else flashNotice('err', res.error || 'Sıfırlama başarısız.');
  };

  // =========================================================================
  // LOCK SCREEN (PASSWORD GATE)
  // =========================================================================
  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 pt-32 pb-20">
        <div className="monolith-surface w-full max-w-md p-7 sm:p-9">
          <div className="flex items-center gap-3 border-b border-white/10 pb-5">
            <div className="flex h-11 w-11 items-center justify-center border border-[var(--accent)]/60 bg-[rgba(var(--accent-rgb),0.14)] text-[var(--accent)]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <span className="font-[var(--font-mono)] text-[10px] tracking-[0.22em] text-[var(--accent-soft)]">
                TUGON-X // YETKİLİ GİRİŞİ
              </span>
              <h1 className="font-[var(--font-display)] text-2xl font-extrabold text-[#F4F2EC]">
                Mağaza Yönetimi
              </h1>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-[#F4F2EC]/60">
            Mağazaya ürün eklemek, fiyat/bilgi düzenlemek veya tek dokunuşla{' '}
            <strong className="text-white">Stokta Var / Tükendi</strong> yapmak için yönetici
            şifrenizi girin.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block font-[var(--font-mono)] text-[10px] tracking-[0.2em] text-[#F4F2EC]/55">
                YÖNETİCİ ŞİFRESİ
              </label>
              <input
                type="password"
                required
                autoFocus
                value={loginInput}
                onChange={(e) => setLoginInput(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-white/15 bg-black/70 px-4 py-3.5 font-[var(--font-mono)] text-sm text-white placeholder:text-[#F4F2EC]/30 focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            {loginError && (
              <div className="flex items-center gap-2 border border-red-500/50 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loginBusy}
              className="clip-notch-tr w-full bg-[var(--accent)] py-3.5 font-[var(--font-poster)] text-base font-bold tracking-[0.18em] text-[#050506] transition hover:bg-[#F4F2EC] disabled:opacity-60"
            >
              {loginBusy ? 'DOĞRULANIYOR...' : 'PANELE GİRİŞ YAP'}
            </button>
          </form>

          <div className="mt-6 border-t border-white/10 pt-4 text-center">
            <Link
              to="/magaza"
              className="font-[var(--font-mono)] text-[11px] text-[#F4F2EC]/50 transition hover:text-white"
            >
              ← Mağazaya Geri Dön
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // AUTHENTICATED STORE MANAGEMENT CONSOLE
  // =========================================================================
  return (
    <div className="min-h-screen pt-32 pb-24 lg:pt-36">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
        {/* Top Action Bar */}
        <div className="flex flex-col justify-between gap-5 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-[var(--font-mono)] text-[10px] font-semibold tracking-[0.24em] text-[var(--accent-soft)]">
                TUGON-X // MAĞAZA KONTROL MERKEZİ
              </span>
              {storageMode === 'cloud' ? (
                <span className="inline-flex items-center gap-1.5 border border-[#00E599]/45 bg-[#00E599]/12 px-2.5 py-0.5 font-[var(--font-mono)] text-[10px] font-semibold text-[#00E599]">
                  <Cloud className="h-3 w-3" />
                  <span>BULUT SENKRON AKTİF</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 border border-amber-400/50 bg-amber-400/12 px-2.5 py-0.5 font-[var(--font-mono)] text-[10px] font-semibold text-amber-300">
                  <HardDrive className="h-3 w-3" />
                  <span>YEREL ÖNİZLEME MODU</span>
                </span>
              )}
            </div>
            <h1 className="mt-2 font-[var(--font-display)] text-3xl font-extrabold text-[#F4F2EC] sm:text-5xl">
              Stok &amp; Ürün <span className="text-molten">Yönetimi.</span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={openNewEditor}
              className="clip-notch-tr inline-flex items-center gap-2 bg-[var(--accent)] px-5 py-3 font-[var(--font-poster)] text-sm font-bold tracking-[0.16em] text-[#050506] transition hover:bg-[#F4F2EC]"
            >
              <Plus className="h-4.5 w-4.5" />
              <span>YENİ ÜRÜN EKLE</span>
            </button>

            <Link
              to="/magaza"
              className="inline-flex items-center gap-1.5 border border-white/15 bg-black/60 px-4 py-3 font-[var(--font-mono)] text-xs text-[#F4F2EC] transition hover:border-[var(--accent)]"
            >
              <span>MAĞAZAYI GÖR</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 border border-white/15 bg-white/[0.03] px-3.5 py-3 font-[var(--font-mono)] text-xs text-[#F4F2EC]/70 transition hover:border-red-500/60 hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>ÇIKIŞ</span>
            </button>
          </div>
        </div>

        {/* Cloud Connection Hint (shown only when Upstash Redis isn't attached yet) */}
        {storageMode === 'local' && (
          <div className="mt-6 flex items-start gap-3.5 border border-amber-400/35 bg-amber-400/[0.07] p-4 text-xs leading-relaxed text-amber-100/90">
            <Database className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
            <div>
              <strong className="font-semibold text-amber-200">
                Şu an Yerel Modda test ediyorsunuz:
              </strong>{' '}
              Yaptığınız değişiklikler şu an bu tarayıcıda anında görünür. Tüm müşterilerin
              telefonunda canlı senkron olması için Vercel panelinde projenize girip{' '}
              <strong className="text-white">
                Storage → Create Database → Upstash Redis (Ücretsiz)
              </strong>{' '}
              eklemeniz yeterli — kodda başka hiçbir ayar yapmadan otomatik{' '}
              <strong className="text-[#00E599]">BULUT SENKRON AKTİF</strong> moduna geçer.
            </div>
          </div>
        )}

        {/* Toast Status Bar */}
        {statusNotice && (
          <div
            className={`mt-5 flex items-center gap-2.5 border px-4 py-3 font-[var(--font-mono)] text-xs ${
              statusNotice.type === 'ok'
                ? 'border-[#00E599]/50 bg-[#00E599]/12 text-[#00E599]'
                : 'border-red-500/50 bg-red-500/12 text-red-300'
            }`}
          >
            {statusNotice.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{statusNotice.text}</span>
          </div>
        )}

        {/* 4 Summary Metrics */}
        <div className="mt-7 grid grid-cols-2 gap-px border border-white/12 bg-white/12 sm:grid-cols-4">
          <div className="bg-[#08080B] p-5">
            <div className="font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/45">
              TOPLAM ÜRÜN
            </div>
            <div className="mt-1 font-[var(--font-poster)] text-4xl font-bold text-white">
              {stats.total}
            </div>
          </div>
          <div className="bg-[#08080B] p-5">
            <div className="font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#00E599]/80">
              STOKTA VAR
            </div>
            <div className="mt-1 font-[var(--font-poster)] text-4xl font-bold text-[#00E599]">
              {stats.inStock}
            </div>
          </div>
          <div className="bg-[#08080B] p-5">
            <div className="font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-amber-300/80">
              SON 1 ADET
            </div>
            <div className="mt-1 font-[var(--font-poster)] text-4xl font-bold text-amber-300">
              {stats.lastOne}
            </div>
          </div>
          <div className="bg-[#08080B] p-5">
            <div className="font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-red-400/80">
              TÜKENDİ
            </div>
            <div className="mt-1 font-[var(--font-poster)] text-4xl font-bold text-red-400">
              {stats.soldOut}
            </div>
          </div>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="monolith-plate mt-6 flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F4F2EC]/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ürün adı, kodu veya kategori ara..."
              className="w-full border border-white/12 bg-black/70 py-2.5 pr-4 pl-10 text-sm text-white placeholder:text-[#F4F2EC]/35 focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'ALL', label: `TÜMÜ (${stats.total})` },
              { id: 'IN_STOCK', label: `STOKTA (${stats.inStock})` },
              { id: 'SOLD_OUT', label: `TÜKENDİ (${stats.soldOut})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStockFilter(tab.id as 'ALL' | 'IN_STOCK' | 'SOLD_OUT')}
                className={`border px-3 py-2 font-[var(--font-mono)] text-[10px] font-semibold tracking-wider transition ${
                  stockFilter === tab.id
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[#050506]'
                    : 'border-white/12 bg-black/60 text-[#F4F2EC]/65 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}

            <button
              type="button"
              onClick={handleResetDefaults}
              title="Varsayılan kataloğu geri yükle"
              className="inline-flex items-center gap-1 border border-white/12 bg-black/60 px-3 py-2 font-[var(--font-mono)] text-[10px] text-[#F4F2EC]/55 transition hover:border-white/30 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">VARSAYILAN</span>
            </button>
          </div>
        </div>

        {/* Product Management List (Phone + Desktop Optimized) */}
        <div className="mt-5 space-y-3">
          {filtered.length === 0 ? (
            <div className="monolith-plate p-10 text-center">
              <Package className="mx-auto h-8 w-8 text-[#F4F2EC]/35" />
              <p className="mt-3 font-[var(--font-display)] text-lg font-bold text-[#F4F2EC]">
                Listelenecek ürün bulunamadı
              </p>
            </div>
          ) : (
            filtered.map((item) => {
              const isSoldOut = item.stockStatus === 'TÜKENDİ';
              const isLastOne = item.stockStatus === 'SON 1 ADET';
              const isNormalStock = !isSoldOut && !isLastOne;
              const isBusy = busyId === item.id;

              return (
                <div
                  key={item.id}
                  className={`monolith-plate flex flex-col gap-4 p-4 transition lg:flex-row lg:items-center lg:justify-between ${
                    isSoldOut ? 'border-red-500/35 bg-red-950/15' : ''
                  }`}
                >
                  {/* Product Identity */}
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="relative h-18 w-22 shrink-0 overflow-hidden border border-white/12 bg-black">
                      <img
                        src={item.image}
                        alt={item.name}
                        className={`h-full w-full object-cover ${
                          isSoldOut ? 'brightness-50 grayscale' : ''
                        }`}
                      />
                      {isSoldOut && (
                        <span className="absolute inset-x-0 bottom-0 bg-red-600 py-0.5 text-center font-[var(--font-mono)] text-[8px] font-bold tracking-widest text-white">
                          TÜKENDİ
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 font-[var(--font-mono)] text-[10px]">
                        <span className="text-[var(--accent-soft)]">{item.code}</span>
                        <span className="text-white/20">/</span>
                        <span className="text-[#F4F2EC]/55">{item.category}</span>
                        <span className="text-white/20">/</span>
                        <span className="text-[#F4F2EC]/70">{item.condition}</span>
                      </div>
                      <h3 className="mt-0.5 truncate font-[var(--font-display)] text-base font-bold text-[#F4F2EC]">
                        {item.name}
                      </h3>
                      <div className="mt-1 flex items-baseline gap-2.5">
                        <span className="font-[var(--font-poster)] text-2xl font-bold text-white">
                          {formatTRY(item.price)}
                        </span>
                        {item.oldPrice && (
                          <span className="font-[var(--font-mono)] text-xs text-[#F4F2EC]/35 line-through">
                            {formatTRY(item.oldPrice)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Quick 1-Tap Stock Controls + Edit/Delete */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 lg:justify-end lg:border-t-0 lg:pt-0">
                    {/* 3-State Instant Stock Switcher */}
                    <div className="flex items-center border border-white/12 bg-black/70 p-0.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleQuickStock(item.id, 'STOKTA • KAYSERİ')}
                        className={`px-3 py-2 font-[var(--font-mono)] text-[10px] font-semibold tracking-wider transition ${
                          isNormalStock
                            ? 'bg-[#00E599] text-[#050506]'
                            : 'text-[#F4F2EC]/55 hover:text-white'
                        }`}
                      >
                        STOKTA VAR
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleQuickStock(item.id, 'SON 1 ADET')}
                        className={`px-3 py-2 font-[var(--font-mono)] text-[10px] font-semibold tracking-wider transition ${
                          isLastOne
                            ? 'bg-amber-400 text-[#050506]'
                            : 'text-[#F4F2EC]/55 hover:text-white'
                        }`}
                      >
                        SON 1
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleQuickStock(item.id, 'TÜKENDİ')}
                        className={`px-3 py-2 font-[var(--font-mono)] text-[10px] font-semibold tracking-wider transition ${
                          isSoldOut
                            ? 'bg-red-500 text-white'
                            : 'text-[#F4F2EC]/55 hover:text-red-300'
                        }`}
                      >
                        TÜKENDİ
                      </button>
                    </div>

                    {/* Edit & Delete Buttons */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditEditor(item)}
                        className="inline-flex items-center gap-1.5 border border-white/15 bg-white/[0.03] px-3 py-2 font-[var(--font-mono)] text-[10px] font-semibold text-[#F4F2EC] transition hover:border-[var(--accent)] hover:text-white"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>DÜZENLE</span>
                      </button>

                      {confirmDeleteId === item.id ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDelete(item.id)}
                          className="inline-flex items-center gap-1 border border-red-500 bg-red-500 px-3 py-2 font-[var(--font-mono)] text-[10px] font-bold text-white"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>SİL ONAY</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="inline-flex items-center justify-center border border-white/15 bg-white/[0.03] p-2 text-[#F4F2EC]/55 transition hover:border-red-500/60 hover:text-red-400"
                          aria-label={`${item.name} sil`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* ADD / EDIT PRODUCT MODAL                                              */}
      {/* ===================================================================== */}
      {editorOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            onClick={() => setEditorOpen(false)}
            className="absolute inset-0 bg-black/85 backdrop-blur-sm"
          />

          <div className="relative z-10 max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-white/15 bg-[#09090D] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#09090D] px-6 py-4">
              <div>
                <span className="font-[var(--font-mono)] text-[10px] tracking-[0.2em] text-[var(--accent-soft)]">
                  {form.id ? 'ÜRÜN GÜNCELLE' : 'YENİ MAĞAZA ÜRÜNÜ'}
                </span>
                <h2 className="font-[var(--font-display)] text-xl font-bold text-white">
                  {form.id ? form.name : 'Mağazaya Yeni Ürün Ekle'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="border border-white/15 p-2 text-[#F4F2EC]/70 hover:border-[var(--accent)] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-5 p-6">
              {/* Photo Upload + Preset Studio Picker */}
              <div className="border border-white/12 bg-black/50 p-4">
                <label className="block font-[var(--font-mono)] text-[10px] tracking-[0.2em] text-[#F4F2EC]/60">
                  ÜRÜN FOTOĞRAFI (TELEFON/PC’DEN YÜKLE VEYA HAZIR SEÇ)
                </label>

                <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <img
                    src={form.image}
                    alt="Önizleme"
                    className="h-24 w-32 shrink-0 border border-white/15 object-cover"
                  />

                  <div className="flex-1 space-y-2.5">
                    <label className="inline-flex cursor-pointer items-center gap-2 border border-[var(--accent)]/60 bg-[rgba(var(--accent-rgb),0.14)] px-4 py-2 font-[var(--font-mono)] text-[11px] font-semibold text-white transition hover:bg-[var(--accent)] hover:text-[#050506]">
                      <ImagePlus className="h-4 w-4" />
                      <span>
                        {uploadingPhoto ? 'OPTİMİZE EDİLİYOR...' : 'FOTOĞRAF YÜKLE (GALERİ / PC)'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>

                    <div className="flex flex-wrap gap-1.5">
                      {PRESET_IMAGES.map((img) => (
                        <button
                          key={img.url}
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, image: img.url }))}
                          className={`border px-2 py-1 font-[var(--font-mono)] text-[9px] transition ${
                            form.image === img.url
                              ? 'border-[var(--accent)] bg-[var(--accent)] font-semibold text-[#050506]'
                              : 'border-white/12 bg-black/60 text-[#F4F2EC]/60 hover:text-white'
                          }`}
                        >
                          {img.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Core Fields */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                    ÜRÜN ADI *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Örn: ASUS Dual RTX 4070 SUPER 12GB"
                    className="w-full border border-white/12 bg-black/70 px-3.5 py-2.5 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                    ÜRÜN KODU
                  </label>
                  <input
                    type="text"
                    value={form.code}
                    onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
                    className="w-full border border-white/12 bg-black/70 px-3.5 py-2.5 font-[var(--font-mono)] text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                    KATEGORİ
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, category: e.target.value as StoreCategory }))
                    }
                    className="w-full border border-white/12 bg-black/70 px-3 py-2.5 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                    DURUM
                  </label>
                  <select
                    value={form.condition}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, condition: e.target.value as ItemCondition }))
                    }
                    className="w-full border border-white/12 bg-black/70 px-3 py-2.5 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                  >
                    {CONDITIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                    STOK DURUMU
                  </label>
                  <select
                    value={form.stockStatus}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, stockStatus: e.target.value as StockStatus }))
                    }
                    className="w-full border border-white/12 bg-black/70 px-3 py-2.5 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                  >
                    {STOCK_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                    SATIŞ FİYATI (₺) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                    placeholder="28500"
                    className="w-full border border-white/12 bg-black/70 px-3.5 py-2.5 font-[var(--font-mono)] text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                    ESKİ FİYAT (İNDİRİM İÇİN)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.oldPrice}
                    onChange={(e) => setForm((p) => ({ ...p, oldPrice: e.target.value }))}
                    placeholder="Opsiyonel"
                    className="w-full border border-white/12 bg-black/70 px-3.5 py-2.5 font-[var(--font-mono)] text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                    ROZET ETİKETİ
                  </label>
                  <input
                    type="text"
                    value={form.badge}
                    onChange={(e) => setForm((p) => ({ ...p, badge: e.target.value }))}
                    placeholder="Örn: KUTU + FATURA"
                    className="w-full border border-white/12 bg-black/70 px-3.5 py-2.5 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                  KISA ÖZET (KART ÜZERİNDE GÖRÜNÜR)
                </label>
                <input
                  type="text"
                  value={form.shortSpec}
                  onChange={(e) => setForm((p) => ({ ...p, shortSpec: e.target.value }))}
                  placeholder="Örn: Ryzen 5 7600X • RTX 4070 SUPER 12GB • 32GB DDR5 • 1TB NVMe"
                  className="w-full border border-white/12 bg-black/70 px-3.5 py-2.5 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                  DETAYLI ÖZELLİKLER (HER SATIRA “ETİKET: DEĞER” YAZIN)
                </label>
                <textarea
                  rows={4}
                  value={form.specsText}
                  onChange={(e) => setForm((p) => ({ ...p, specsText: e.target.value }))}
                  className="w-full border border-white/12 bg-black/70 px-3.5 py-2.5 font-[var(--font-mono)] text-xs text-white focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-[var(--font-mono)] text-[10px] tracking-[0.16em] text-[#F4F2EC]/55">
                    SICAKLIK NOTU
                  </label>
                  <input
                    type="text"
                    value={form.temp}
                    onChange={(e) => setForm((p) => ({ ...p, temp: e.target.value }))}
                    className="w-full border border-white/12 bg-black/70 px-3 py-2 text-xs text-white focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-[var(--font-mono)] text-[10px] tracking-[0.16em] text-[#F4F2EC]/55">
                    TEST SONUCU
                  </label>
                  <input
                    type="text"
                    value={form.testResult}
                    onChange={(e) => setForm((p) => ({ ...p, testResult: e.target.value }))}
                    className="w-full border border-white/12 bg-black/70 px-3 py-2 text-xs text-white focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-[var(--font-mono)] text-[10px] tracking-[0.16em] text-[#F4F2EC]/55">
                    GARANTİ
                  </label>
                  <input
                    type="text"
                    value={form.warranty}
                    onChange={(e) => setForm((p) => ({ ...p, warranty: e.target.value }))}
                    className="w-full border border-white/12 bg-black/70 px-3 py-2 text-xs text-white focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 border-t border-white/10 pt-4 text-xs text-[#F4F2EC]/80">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.tradeEligible}
                    onChange={(e) => setForm((p) => ({ ...p, tradeEligible: e.target.checked }))}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>Takasa Uygun</span>
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>Ana Sayfa Vitrininde Öne Çıkar</span>
                </label>
              </div>

              <div className="flex justify-end gap-2.5 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="border border-white/15 px-5 py-3 font-[var(--font-mono)] text-xs text-[#F4F2EC]/70 hover:text-white"
                >
                  İPTAL
                </button>
                <button
                  type="submit"
                  disabled={savingForm}
                  className="clip-notch-tr bg-[var(--accent)] px-7 py-3 font-[var(--font-poster)] text-base font-bold tracking-[0.16em] text-[#050506] transition hover:bg-[#F4F2EC] disabled:opacity-60"
                >
                  {savingForm ? 'KAYDEDİLİYOR...' : form.id ? 'DEĞİŞİKLİKLERİ KAYDET' : 'ÜRÜNÜ YAYINLA'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
