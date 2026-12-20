import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Cloud,
  Cpu,
  Database,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  HardDrive,
  ImagePlus,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Package,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  BuilderCategoryKey,
  BuilderOption,
  formatTRY,
  ItemCondition,
  StockStatus,
  StoreCategory,
  StoreProduct,
} from '../data/siteData';
import { type AdminAccountInfo, useStore } from '../context/StoreContext';

const SESSION_TOKEN_KEY = 'tugonx_admin_session_token_v2';
const LEGACY_SESSION_KEY = 'tugonx_admin_session_pwd_v1';

function getPasswordStrength(pwd: string): { label: string; pct: number; color: string } {
  if (!pwd) return { label: '', pct: 0, color: '' };
  let score = 0;
  if (pwd.length >= 6) score += 1;
  if (pwd.length >= 10) score += 1;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
  if (/\d/.test(pwd)) score += 1;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

  if (score <= 2) return { label: 'ZAYIF', pct: 33, color: '#EF4444' };
  if (score <= 3) return { label: 'ORTA', pct: 66, color: '#F59E0B' };
  return { label: 'GÜÇLÜ', pct: 100, color: '#00E599' };
}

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

const BUILDER_CATEGORIES: { key: BuilderCategoryKey; label: string; short: string }[] = [
  { key: 'cpu', label: 'İşlemci (CPU)', short: 'İşlemci' },
  { key: 'gpu', label: 'Ekran Kartı (GPU)', short: 'Ekran Kartı' },
  { key: 'motherboard', label: 'Anakart', short: 'Anakart' },
  { key: 'ram', label: 'Bellek (RAM)', short: 'RAM' },
  { key: 'storage', label: 'NVMe SSD Depolama', short: 'SSD' },
  { key: 'cooling', label: 'Soğutma, Kasa & PSU', short: 'Kasa / PSU' },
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

interface BuilderPartFormState {
  id: string;
  category: BuilderCategoryKey;
  label: string;
  sublabel: string;
  priceNew: string;
  priceUsed: string;
  watts: string;
  score: string;
  inStock: boolean;
}

function createEmptyProductForm(): ProductFormState {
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

function createEmptyPartForm(category: BuilderCategoryKey): BuilderPartFormState {
  const defaultWatts: Record<BuilderCategoryKey, number> = {
    cpu: 95,
    gpu: 220,
    motherboard: 45,
    ram: 14,
    storage: 8,
    cooling: 35,
  };
  return {
    id: '',
    category,
    label: '',
    sublabel: '',
    priceNew: '',
    priceUsed: '',
    watts: String(defaultWatts[category]),
    score: '85',
    inStock: true,
  };
}

function partToForm(category: BuilderCategoryKey, opt: BuilderOption): BuilderPartFormState {
  return {
    id: opt.id,
    category,
    label: opt.label,
    sublabel: opt.sublabel,
    priceNew: String(opt.priceNew),
    priceUsed: String(opt.priceUsed),
    watts: String(opt.watts),
    score: String(opt.score),
    inStock: opt.inStock !== false,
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
        const qualities = [0.78, 0.66, 0.54, 0.42];
        let output = canvas.toDataURL('image/jpeg', qualities[0]);
        for (let i = 1; i < qualities.length && output.length > 360_000; i++) {
          output = canvas.toDataURL('image/jpeg', qualities[i]);
        }
        if (output.length > 395_000) {
          reject(new Error('Fotoğraf boyutu çok büyük. Lütfen daha küçük bir görsel seçin.'));
          return;
        }
        resolve(output);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const AdminPage: React.FC = () => {
  const {
    products,
    builderCatalog,
    loading,
    storageMode,
    refreshProducts,
    loginAdmin,
    checkAdminSession,
    updateAdminCredentials,
    logoutAdmin,
    saveProduct,
    setStockStatus,
    deleteProduct,
    resetToDefaults,
    saveBuilderPart,
    toggleBuilderPartStock,
    deleteBuilderPart,
    resetBuilderDefaults,
  } = useStore();

  const [adminToken, setAdminToken] = useState<string>(() => {
    try {
      sessionStorage.removeItem(LEGACY_SESSION_KEY);
      return sessionStorage.getItem(SESSION_TOKEN_KEY) || '';
    } catch {
      return '';
    }
  });
  const [checkingSession, setCheckingSession] = useState<boolean>(() => Boolean(adminToken));
  const [authenticated, setAuthenticated] = useState<boolean>(false);
  const [accountInfo, setAccountInfo] = useState<AdminAccountInfo>({
    identifier: 'yonetim@tugonx.com',
    updatedAt: null,
    customized: false,
  });

  // Login screen fields
  const [loginIdInput, setLoginIdInput] = useState('');
  const [loginPasswordInput, setLoginPasswordInput] = useState('');
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  // Active top tab: Store Products vs PC Builder Parts vs Account & Security
  const [activeTab, setActiveTab] = useState<'store' | 'builder' | 'security'>('store');

  // Security / Credentials Self-Service Form state
  const [secCurrentPwd, setSecCurrentPwd] = useState('');
  const [secNewIdentifier, setSecNewIdentifier] = useState('');
  const [secNewPwd, setSecNewPwd] = useState('');
  const [secConfirmPwd, setSecConfirmPwd] = useState('');
  const [showSecCurrentPwd, setShowSecCurrentPwd] = useState(false);
  const [showSecNewPwd, setShowSecNewPwd] = useState(false);
  const [savingSecurity, setSavingSecurity] = useState(false);
  const [securityError, setSecurityError] = useState('');
  const [securitySavedOnce, setSecuritySavedOnce] = useState(false);

  // Store tab state
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState<'ALL' | 'IN_STOCK' | 'SOLD_OUT'>('ALL');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Builder tab state
  const [builderCategory, setBuilderCategory] = useState<BuilderCategoryKey>('gpu');
  const [confirmDeletePartId, setConfirmDeletePartId] = useState<string | null>(null);

  // Notifications
  const [statusNotice, setStatusNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const noticeTimerRef = useRef<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Product Editor Modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(createEmptyProductForm);
  const [savingForm, setSavingForm] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Builder Part Editor Modal
  const [partModalOpen, setPartModalOpen] = useState(false);
  const [partForm, setPartForm] = useState<BuilderPartFormState>(() =>
    createEmptyPartForm('gpu')
  );
  const [savingPart, setSavingPart] = useState(false);

  const flashNotice = useCallback((type: 'ok' | 'err', text: string) => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    setStatusNotice({ type, text });
    noticeTimerRef.current = window.setTimeout(() => {
      setStatusNotice(null);
      noticeTimerRef.current = null;
    }, 3600);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const handleLogout = useCallback(
    (reason?: string, revokeRemote = false) => {
      const tokenToRevoke = adminToken;
      setAuthenticated(false);
      setAdminToken('');
      setLoginPasswordInput('');
      setSecCurrentPwd('');
      setSecNewPwd('');
      setSecConfirmPwd('');
      setEditorOpen(false);
      setPartModalOpen(false);
      if (reason) setLoginError(reason);
      try {
        sessionStorage.removeItem(SESSION_TOKEN_KEY);
      } catch {
        // ignore
      }
      if (revokeRemote && tokenToRevoke) {
        void logoutAdmin(tokenToRevoke);
      }
    },
    [adminToken, logoutAdmin]
  );

  // Verify existing session token on mount (never stores plaintext password in browser!)
  useEffect(() => {
    if (!adminToken) {
      setCheckingSession(false);
      return;
    }
    let active = true;
    void checkAdminSession(adminToken).then((res) => {
      if (!active) return;
      if (res.authenticated && res.account) {
        setAccountInfo(res.account);
        setSecNewIdentifier(res.account.identifier);
        setAuthenticated(true);
      } else {
        try {
          sessionStorage.removeItem(SESSION_TOKEN_KEY);
        } catch {
          // ignore
        }
        setAdminToken('');
        setAuthenticated(false);
      }
      setCheckingSession(false);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Clear armed delete buttons when changing tabs, categories, or search filters
  useEffect(() => {
    setConfirmDeleteId(null);
    setConfirmDeletePartId(null);
  }, [activeTab, builderCategory, search, stockFilter]);

  // Lock background scroll & support ESC close whenever an editor modal is open
  useEffect(() => {
    if (!editorOpen && !partModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEditorOpen(false);
        setPartModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [editorOpen, partModalOpen]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError('');
    const res = await loginAdmin(loginIdInput, loginPasswordInput);
    setLoginBusy(false);
    if (!res.ok || !res.token) {
      setLoginError(res.error || 'Giriş bilgileri doğrulanamadı.');
      return;
    }
    setAdminToken(res.token);
    if (res.account) {
      setAccountInfo(res.account);
      setSecNewIdentifier(res.account.identifier);
    }
    setLoginPasswordInput('');
    setAuthenticated(true);
    try {
      sessionStorage.setItem(SESSION_TOKEN_KEY, res.token);
    } catch {
      // ignore
    }
  };

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityError('');
    setSecuritySavedOnce(false);

    const cleanId = secNewIdentifier.trim();
    const cleanCur = secCurrentPwd.trim();
    const cleanNew = secNewPwd.trim();
    const cleanConfirm = secConfirmPwd.trim();

    if (!cleanCur) {
      setSecurityError('Değişiklik yapabilmek için mevcut şifrenizi girin.');
      return;
    }
    if (cleanId.length < 3 || /\s/.test(cleanId)) {
      setSecurityError('Yeni Gmail veya ID boşluk içermemeli ve en az 3 karakter olmalıdır.');
      return;
    }
    if (cleanNew) {
      if (cleanNew.length < 6) {
        setSecurityError('Yeni şifreniz en az 6 karakter olmalıdır.');
        return;
      }
      if (cleanNew !== cleanConfirm) {
        setSecurityError('Yeni şifre ile şifre tekrarı birbiriyle eşleşmiyor.');
        return;
      }
    }

    setSavingSecurity(true);
    const res = await updateAdminCredentials(
      {
        currentPassword: cleanCur,
        newIdentifier: cleanId,
        ...(cleanNew ? { newPassword: cleanNew } : {}),
      },
      adminToken
    );
    setSavingSecurity(false);

    if (!res.ok) {
      if (res.unauthorized) {
        handleLogout('Oturumunuz sona erdi. Lütfen tekrar giriş yapın.');
        return;
      }
      setSecurityError(res.error || 'Giriş bilgileri güncellenemedi.');
      return;
    }

    if (res.token) {
      setAdminToken(res.token);
      try {
        sessionStorage.setItem(SESSION_TOKEN_KEY, res.token);
      } catch {
        // ignore
      }
    }
    if (res.account) {
      setAccountInfo(res.account);
      setSecNewIdentifier(res.account.identifier);
    }
    setSecCurrentPwd('');
    setSecNewPwd('');
    setSecConfirmPwd('');
    setSecuritySavedOnce(true);
    flashNotice(
      'ok',
      cleanNew
        ? 'Yeni Gmail/ID ve şifreniz güvenle kaydedildi! Diğer tüm oturumlar kapatıldı.'
        : 'Yönetici Gmail / ID bilginiz güncellendi! Diğer tüm oturumlar kapatıldı.'
    );
  };

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await refreshProducts();
    setRefreshing(false);
    flashNotice('ok', 'Güncel stok verileri senkronize edildi.');
  };

  // Store stats
  const storeStats = useMemo(() => {
    const soldOut = products.filter((p) => p.stockStatus === 'TÜKENDİ').length;
    const lastOne = products.filter((p) => p.stockStatus === 'SON 1 ADET').length;
    return {
      total: products.length,
      inStock: products.length - soldOut,
      lastOne,
      soldOut,
    };
  }, [products]);

  // Builder total parts stats
  const builderStats = useMemo(() => {
    const all = BUILDER_CATEGORIES.flatMap((c) => builderCatalog[c.key] ?? []);
    const soldOut = all.filter((p) => p.inStock === false).length;
    return { total: all.length, inStock: all.length - soldOut, soldOut };
  }, [builderCatalog]);

  const filteredProducts = useMemo(() => {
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

  const activeBuilderList = builderCatalog[builderCategory] ?? [];

  // ---------------- STORE HANDLERS ----------------
  const handleQuickStock = async (id: string, nextStatus: StockStatus) => {
    setBusyId(id);
    const res = await setStockStatus(id, nextStatus, adminToken);
    setBusyId(null);
    if (!res.ok) {
      flashNotice('err', res.error || 'Güncelleme başarısız.');
      if (res.unauthorized) handleLogout('Oturumunuz geçersiz. Lütfen tekrar giriş yapın.');
      return;
    }
    flashNotice(
      'ok',
      nextStatus === 'TÜKENDİ'
        ? 'Ürün TÜKENDİ olarak işaretlendi.'
        : `Stok durumu "${nextStatus}" olarak güncellendi.`
    );
  };

  const handleDeleteProduct = async (id: string) => {
    setBusyId(id);
    const res = await deleteProduct(id, adminToken);
    setBusyId(null);
    setConfirmDeleteId(null);
    if (!res.ok) {
      flashNotice('err', res.error || 'Ürün silinemedi.');
      if (res.unauthorized) handleLogout('Oturumunuz geçersiz. Lütfen tekrar giriş yapın.');
      return;
    }
    flashNotice('ok', 'Ürün mağazadan kaldırıldı.');
  };

  const openNewProductEditor = () => {
    setForm(createEmptyProductForm());
    setEditorOpen(true);
  };

  const openEditProductEditor = (p: StoreProduct) => {
    setForm(productToForm(p));
    setEditorOpen(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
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

  const handleSaveProductForm = async (e: React.FormEvent) => {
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
    const res = await saveProduct(payload, adminToken);
    setSavingForm(false);

    if (!res.ok) {
      flashNotice('err', res.error || 'Ürün kaydedilemedi.');
      if (res.unauthorized) handleLogout('Oturumunuz geçersiz. Lütfen tekrar giriş yapın.');
      return;
    }

    setEditorOpen(false);
    flashNotice('ok', form.id ? 'Ürün güncellendi!' : 'Yeni ürün mağazaya eklendi!');
  };

  const handleResetStoreDefaults = async () => {
    if (!window.confirm('Mağazayı varsayılan 13 ürüne döndürmek istediğinize emin misiniz?')) {
      return;
    }
    const res = await resetToDefaults(adminToken);
    if (res.ok) {
      flashNotice('ok', 'Varsayılan mağaza kataloğu geri yüklendi.');
    } else {
      flashNotice('err', res.error || 'Sıfırlama başarısız.');
      if (res.unauthorized) handleLogout('Oturumunuz geçersiz. Lütfen tekrar giriş yapın.');
    }
  };

  // ---------------- PC BUILDER HANDLERS ----------------
  const openNewPartEditor = () => {
    setPartForm(createEmptyPartForm(builderCategory));
    setPartModalOpen(true);
  };

  const openEditPartEditor = (opt: BuilderOption) => {
    setPartForm(partToForm(builderCategory, opt));
    setPartModalOpen(true);
  };

  const handleTogglePartStock = async (id: string, inStock: boolean) => {
    setBusyId(id);
    const res = await toggleBuilderPartStock(builderCategory, id, inStock, adminToken);
    setBusyId(null);
    if (!res.ok) {
      flashNotice('err', res.error || 'Parça stoğu güncellenemedi.');
      if (res.unauthorized) handleLogout('Oturumunuz geçersiz. Lütfen tekrar giriş yapın.');
      return;
    }
    flashNotice(
      'ok',
      inStock ? 'Parça PC Topla listesinde STOKTA VAR yapıldı.' : 'Parça TÜKENDİ olarak kilitlendi.'
    );
  };

  const handleDeletePart = async (id: string) => {
    setBusyId(id);
    const res = await deleteBuilderPart(builderCategory, id, adminToken);
    setBusyId(null);
    setConfirmDeletePartId(null);
    if (!res.ok) {
      flashNotice('err', res.error || 'Parça silinemedi.');
      if (res.unauthorized) handleLogout('Oturumunuz geçersiz. Lütfen tekrar giriş yapın.');
      return;
    }
    flashNotice('ok', 'Parça PC Topla listesinden silindi.');
  };

  const handleSavePartForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawNew = partForm.priceNew.replace(/[^\d]/g, '');
    const rawUsed = partForm.priceUsed.replace(/[^\d]/g, '');
    const pNew = Number(rawNew);
    const pUsed = Number(rawUsed);
    if (
      !partForm.label.trim() ||
      !rawNew ||
      !rawUsed ||
      !Number.isFinite(pNew) ||
      !Number.isFinite(pUsed)
    ) {
      flashNotice('err', 'Parça adı, sıfır fiyatı ve 2. el fiyatını girin.');
      return;
    }

    const payload: BuilderOption = {
      id:
        partForm.id ||
        `part-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      label: partForm.label.trim(),
      sublabel: partForm.sublabel.trim() || 'TUGON-X Uyumlu Donanım',
      priceNew: pNew,
      priceUsed: pUsed,
      watts: Math.max(5, Math.min(800, Number(partForm.watts) || 65)),
      score: Math.max(30, Math.min(100, Number(partForm.score) || 80)),
      inStock: partForm.inStock,
    };

    setSavingPart(true);
    const res = await saveBuilderPart(partForm.category, payload, adminToken);
    setSavingPart(false);

    if (!res.ok) {
      flashNotice('err', res.error || 'Parça kaydedilemedi.');
      if (res.unauthorized) handleLogout('Oturumunuz geçersiz. Lütfen tekrar giriş yapın.');
      return;
    }

    setBuilderCategory(partForm.category);
    setPartModalOpen(false);
    flashNotice(
      'ok',
      partForm.id ? 'PC Topla parçası güncellendi!' : 'Yeni parça PC Topla sihirbazına eklendi!'
    );
  };

  const handleResetBuilderDefaults = async () => {
    if (
      !window.confirm(
        'PC Topla parça listesini varsayılan parçalara döndürmek istediğinize emin misiniz?'
      )
    ) {
      return;
    }
    const res = await resetBuilderDefaults(adminToken);
    if (res.ok) {
      flashNotice('ok', 'PC Topla parçaları varsayılana döndürüldü.');
    } else {
      flashNotice('err', res.error || 'Sıfırlama başarısız.');
      if (res.unauthorized) handleLogout('Oturumunuz geçersiz. Lütfen tekrar giriş yapın.');
    }
  };

  // =========================================================================
  // SESSION CHECK LOADER
  // =========================================================================
  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 pt-32 pb-20">
        <div className="monolith-surface flex items-center gap-3.5 px-6 py-5 font-[var(--font-mono)] text-xs text-[#F4F2EC]/75">
          <RefreshCw className="h-4 w-4 animate-spin text-[var(--accent)]" />
          <span>YÖNETİCİ OTURUMU DOĞRULANIYOR...</span>
        </div>
      </div>
    );
  }

  // =========================================================================
  // LOCK SCREEN (GMAIL / ID + PASSWORD GATE)
  // =========================================================================
  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 pt-32 pb-20">
        <div className="monolith-surface w-full max-w-md p-7 sm:p-9">
          <div className="flex items-center gap-3 border-b border-white/10 pb-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-[var(--accent)]/60 bg-[rgba(var(--accent-rgb),0.14)] text-[var(--accent)]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <span className="font-[var(--font-mono)] text-[10px] tracking-[0.22em] text-[var(--accent-soft)]">
                TUGON-X // YETKİLİ GİRİŞİ
              </span>
              <h1 className="font-[var(--font-display)] text-2xl font-extrabold text-[#F4F2EC]">
                Mağaza &amp; PC Topla Yönetimi
              </h1>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-[#F4F2EC]/60">
            Mağaza ürünlerini, PC Topla parçalarını ve hesap güvenliğini yönetmek için{' '}
            <strong className="text-white">Yönetici Gmail / ID</strong> ve{' '}
            <strong className="text-white">Şifreniz</strong> ile giriş yapın.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block font-[var(--font-mono)] text-[10px] tracking-[0.2em] text-[#F4F2EC]/55">
                YÖNETİCİ GMAIL VEYA ID
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F4F2EC]/40" />
                <input
                  type="text"
                  required
                  autoFocus
                  autoComplete="username"
                  value={loginIdInput}
                  onChange={(e) => setLoginIdInput(e.target.value)}
                  placeholder="ornek@gmail.com veya yönetici ID"
                  className="w-full border border-white/15 bg-black/70 py-3.5 pr-4 pl-10 font-[var(--font-mono)] text-sm text-white placeholder:text-[#F4F2EC]/30 focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block font-[var(--font-mono)] text-[10px] tracking-[0.2em] text-[#F4F2EC]/55">
                YÖNETİCİ ŞİFRESİ
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F4F2EC]/40" />
                <input
                  type={showLoginPwd ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={loginPasswordInput}
                  onChange={(e) => setLoginPasswordInput(e.target.value)}
                  placeholder="••••••••"
                  className="w-full border border-white/15 bg-black/70 py-3.5 pr-11 pl-10 font-[var(--font-mono)] text-sm text-white placeholder:text-[#F4F2EC]/30 focus:border-[var(--accent)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPwd((v) => !v)}
                  aria-label={showLoginPwd ? 'Şifreyi gizle' : 'Şifreyi göster'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 p-1 text-[#F4F2EC]/45 transition hover:text-white"
                >
                  {showLoginPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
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

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 font-[var(--font-mono)] text-[10px] text-[#F4F2EC]/45">
            <span>PBKDF2 ŞİFRELİ KORUMA</span>
            <Link to="/magaza" className="transition hover:text-white">
              ← Mağazaya Dön
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pwdStrength = getPasswordStrength(secNewPwd);

  // =========================================================================
  // AUTHENTICATED STORE + PC BUILDER + SECURITY CONSOLE
  // =========================================================================
  return (
    <div className="min-h-screen pt-24 pb-20 sm:pt-28 lg:pt-36">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
        {/* Top Action Bar */}
        <div className="flex flex-col justify-between gap-5 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-[var(--font-mono)] text-[10px] font-semibold tracking-[0.24em] text-[var(--accent-soft)]">
                TUGON-X // ENVANTER KONTROL MERKEZİ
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
              <span className="inline-flex items-center gap-1.5 border border-white/12 bg-white/[0.03] px-2.5 py-0.5 font-[var(--font-mono)] text-[10px] text-[#F4F2EC]/70">
                <Mail className="h-3 w-3 text-[var(--accent-soft)]" />
                <span>{accountInfo.identifier}</span>
              </span>
            </div>
            <h1 className="mt-2 font-[var(--font-display)] text-[26px] leading-[1.08] font-extrabold text-[#F4F2EC] sm:text-4xl lg:text-5xl">
              Mağaza &amp; PC Topla <span className="text-molten">Yönetimi.</span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {activeTab === 'store' && (
              <button
                type="button"
                onClick={openNewProductEditor}
                className="clip-notch-tr inline-flex items-center gap-2 bg-[var(--accent)] px-5 py-3 font-[var(--font-poster)] text-sm font-bold tracking-[0.16em] text-[#050506] transition hover:bg-[#F4F2EC]"
              >
                <Plus className="h-4.5 w-4.5" />
                <span>MAĞAZAYA YENİ ÜRÜN EKLE</span>
              </button>
            )}

            {activeTab === 'builder' && (
              <button
                type="button"
                onClick={openNewPartEditor}
                className="clip-notch-tr inline-flex items-center gap-2 bg-[var(--accent)] px-5 py-3 font-[var(--font-poster)] text-sm font-bold tracking-[0.16em] text-[#050506] transition hover:bg-[#F4F2EC]"
              >
                <Plus className="h-4.5 w-4.5" />
                <span>PC TOPLA’YA YENİ PARÇA EKLE</span>
              </button>
            )}

            <Link
              to={activeTab === 'builder' ? '/toplama-pc' : '/magaza'}
              className="inline-flex items-center gap-1.5 border border-white/15 bg-black/60 px-4 py-3 font-[var(--font-mono)] text-xs text-[#F4F2EC] transition hover:border-[var(--accent)]"
            >
              <span>{activeTab === 'builder' ? 'PC TOPLA’YI GÖR' : 'MAĞAZAYI GÖR'}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={refreshing || loading}
              title="Buluttan güncel stokları yenile"
              className="inline-flex items-center gap-1.5 border border-white/15 bg-black/60 px-3.5 py-3 font-[var(--font-mono)] text-xs text-[#F4F2EC]/80 transition hover:border-[var(--accent)] hover:text-white disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing || loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">YENİLE</span>
            </button>

            <button
              type="button"
              onClick={() => handleLogout(undefined, true)}
              className="inline-flex items-center gap-1.5 border border-white/15 bg-white/[0.03] px-3.5 py-3 font-[var(--font-mono)] text-xs text-[#F4F2EC]/70 transition hover:border-red-500/60 hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>ÇIKIŞ</span>
            </button>
          </div>
        </div>

        {/* 3-TAB MAIN SECTION SWITCHER */}
        <div className="mt-6 grid grid-cols-1 gap-px border border-white/15 bg-white/15 lg:grid-cols-3">
          <button
            type="button"
            onClick={() => setActiveTab('store')}
            className={`flex items-center justify-between p-4 text-left transition sm:p-5 ${
              activeTab === 'store'
                ? 'bg-[rgba(var(--accent-rgb),0.16)]'
                : 'bg-[#08080B] hover:bg-[#101116]'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center border ${
                  activeTab === 'store'
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[#050506]'
                    : 'border-white/15 text-[#F4F2EC]/60'
                }`}
              >
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div>
                <div className="font-[var(--font-mono)] text-[9px] tracking-[0.18em] text-[var(--accent-soft)] sm:text-[10px]">
                  01 // VİTRİN &amp; MAĞAZA
                </div>
                <div className="font-[var(--font-display)] text-base font-bold text-white sm:text-lg">
                  Mağaza Ürünleri ({storeStats.total})
                </div>
              </div>
            </div>
            <span className="hidden font-[var(--font-mono)] text-xs text-[#F4F2EC]/55 xl:inline">
              {storeStats.inStock} stokta • {storeStats.soldOut} tükendi
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('builder')}
            className={`flex items-center justify-between p-4 text-left transition sm:p-5 ${
              activeTab === 'builder'
                ? 'bg-[rgba(var(--accent-rgb),0.16)]'
                : 'bg-[#08080B] hover:bg-[#101116]'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center border ${
                  activeTab === 'builder'
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[#050506]'
                    : 'border-white/15 text-[#F4F2EC]/60'
                }`}
              >
                <Cpu className="h-5 w-5" />
              </div>
              <div>
                <div className="font-[var(--font-mono)] text-[9px] tracking-[0.18em] text-[var(--accent-soft)] sm:text-[10px]">
                  02 // SİSTEM SİHİRBAZI
                </div>
                <div className="font-[var(--font-display)] text-base font-bold text-white sm:text-lg">
                  PC Topla Parçaları ({builderStats.total})
                </div>
              </div>
            </div>
            <span className="hidden font-[var(--font-mono)] text-xs text-[#F4F2EC]/55 xl:inline">
              {builderStats.inStock} stokta • {builderStats.soldOut} tükendi
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('security');
              setSecurityError('');
              setSecuritySavedOnce(false);
            }}
            className={`flex items-center justify-between p-4 text-left transition sm:p-5 ${
              activeTab === 'security'
                ? 'bg-[rgba(var(--accent-rgb),0.16)]'
                : 'bg-[#08080B] hover:bg-[#101116]'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div
                className={`relative flex h-10 w-10 shrink-0 items-center justify-center border ${
                  activeTab === 'security'
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[#050506]'
                    : 'border-white/15 text-[#F4F2EC]/60'
                }`}
              >
                <ShieldCheck className="h-5 w-5" />
                {!accountInfo.customized && (
                  <span
                    title="İlk kurulum şifresini kişiselleştirin"
                    className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_#F59E0B]"
                  />
                )}
              </div>
              <div className="min-w-0">
                <div className="font-[var(--font-mono)] text-[9px] tracking-[0.18em] text-[var(--accent-soft)] sm:text-[10px]">
                  03 // YETKİLİ HESAP
                </div>
                <div className="font-[var(--font-display)] text-base font-bold text-white sm:text-lg">
                  Gmail / ID &amp; Şifre
                </div>
              </div>
            </div>
            <span className="hidden font-[var(--font-mono)] text-[10px] text-[#F4F2EC]/55 xl:inline">
              {accountInfo.customized ? 'KİŞİSEL' : 'İLK KURULUM'}
            </span>
          </button>
        </div>

        {/* Cloud Connection Hint (local preview only) */}
        {storageMode === 'local' && (
          <div className="mt-5 flex items-start gap-3.5 border border-amber-400/35 bg-amber-400/[0.07] p-4 text-xs leading-relaxed text-amber-100/90">
            <Database className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
            <div>
              <strong className="font-semibold text-amber-200">
                Şu an Yerel Önizleme Modundasınız:
              </strong>{' '}
              Değişiklikler bu tarayıcıda anında görünür. Tüm müşterilerde canlı senkron olması
              için Vercel’de{' '}
              <strong className="text-white">
                Storage → Create Database → Upstash Redis (Ücretsiz)
              </strong>{' '}
              ekleyip 1 kez Redeploy etmeniz yeterli — hem Mağaza hem PC Topla otomatik buluta
              bağlanır.
            </div>
          </div>
        )}

        {/* Floating Portaled Toast Notification (Always visible even when scrolled down) */}
        {statusNotice &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              style={{ bottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
              className="pointer-events-none fixed inset-x-4 z-[140] flex justify-center"
            >
              <div
                className={`flex max-w-md items-center gap-2.5 border px-4 py-3 font-[var(--font-mono)] text-xs shadow-[0_20px_50px_rgba(0,0,0,0.85)] ${
                  statusNotice.type === 'ok'
                    ? 'border-[#00E599]/65 bg-[#07150F]/95 text-[#00E599]'
                    : 'border-red-500/65 bg-[#1B090B]/95 text-red-200'
                }`}
              >
                {statusNotice.type === 'ok' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{statusNotice.text}</span>
              </div>
            </div>,
            document.body
          )}

        {/* ================================================================= */}
        {/* TAB 1: MAĞAZA ÜRÜNLERİ                                            */}
        {/* ================================================================= */}
        {activeTab === 'store' && (
          <>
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
                  { id: 'ALL', label: `TÜMÜ (${storeStats.total})` },
                  { id: 'IN_STOCK', label: `STOKTA (${storeStats.inStock})` },
                  { id: 'SOLD_OUT', label: `TÜKENDİ (${storeStats.soldOut})` },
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
                  onClick={handleResetStoreDefaults}
                  title="Varsayılan kataloğu geri yükle"
                  className="inline-flex items-center gap-1 border border-white/12 bg-black/60 px-3 py-2 font-[var(--font-mono)] text-[10px] text-[#F4F2EC]/55 transition hover:border-white/30 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">VARSAYILAN</span>
                </button>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              {filteredProducts.length === 0 ? (
                <div className="monolith-plate p-10 text-center">
                  <Package className="mx-auto h-8 w-8 text-[#F4F2EC]/35" />
                  <p className="mt-3 font-[var(--font-display)] text-lg font-bold text-[#F4F2EC]">
                    Listelenecek ürün bulunamadı
                  </p>
                </div>
              ) : (
                filteredProducts.map((item) => {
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

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 lg:justify-end lg:border-t-0 lg:pt-0">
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

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditProductEditor(item)}
                            className="inline-flex items-center gap-1.5 border border-white/15 bg-white/[0.03] px-3 py-2 font-[var(--font-mono)] text-[10px] font-semibold text-[#F4F2EC] transition hover:border-[var(--accent)] hover:text-white"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>DÜZENLE</span>
                          </button>

                          {confirmDeleteId === item.id ? (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDeleteProduct(item.id)}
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
          </>
        )}

        {/* ================================================================= */}
        {/* TAB 2: PC TOPLA PARÇALARI                                         */}
        {/* ================================================================= */}
        {activeTab === 'builder' && (
          <>
            {/* 6 Builder Category Pills */}
            <div className="monolith-plate mt-6 flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="flex flex-wrap items-center gap-2">
                {BUILDER_CATEGORIES.map((cat) => {
                  const list = builderCatalog[cat.key] ?? [];
                  const active = builderCategory === cat.key;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => setBuilderCategory(cat.key)}
                      className={`inline-flex items-center gap-2 border px-3.5 py-2 font-[var(--font-mono)] text-[11px] font-semibold tracking-wider transition ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[#050506]'
                          : 'border-white/12 bg-black/60 text-[#F4F2EC]/65 hover:border-white/30 hover:text-white'
                      }`}
                    >
                      <span>{cat.short}</span>
                      <span
                        className={`px-1.5 py-0.5 text-[10px] ${
                          active ? 'bg-black/20 text-[#050506]' : 'bg-white/10'
                        }`}
                      >
                        {list.length}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleResetBuilderDefaults}
                className="inline-flex items-center gap-1.5 border border-white/12 bg-black/60 px-3 py-2 font-[var(--font-mono)] text-[10px] text-[#F4F2EC]/55 transition hover:border-white/30 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>VARSAYILAN PARÇALAR</span>
              </button>
            </div>

            {/* Active Category Parts List */}
            <div className="mt-5 space-y-3">
              {activeBuilderList.length === 0 ? (
                <div className="monolith-plate p-10 text-center">
                  <Cpu className="mx-auto h-8 w-8 text-[#F4F2EC]/35" />
                  <p className="mt-3 font-[var(--font-display)] text-lg font-bold text-[#F4F2EC]">
                    Bu kategoride parça yok — yukarıdan yeni parça ekleyin
                  </p>
                </div>
              ) : (
                activeBuilderList.map((part) => {
                  const isInStock = part.inStock !== false;
                  const isBusy = busyId === part.id;

                  return (
                    <div
                      key={part.id}
                      className={`monolith-plate flex flex-col gap-4 p-4 transition lg:flex-row lg:items-center lg:justify-between ${
                        !isInStock ? 'border-red-500/35 bg-red-950/15' : ''
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 font-[var(--font-mono)] text-[10px]">
                          <span className="text-[var(--accent-soft)]">
                            {BUILDER_CATEGORIES.find((c) => c.key === builderCategory)?.label.toUpperCase()}
                          </span>
                          <span className="text-white/20">/</span>
                          <span className="text-[#F4F2EC]/55">{part.watts}W</span>
                          <span className="text-white/20">/</span>
                          <span className="text-[#F4F2EC]/55">Skor: {part.score}/100</span>
                        </div>

                        <h3
                          className={`mt-1 font-[var(--font-display)] text-base font-bold ${
                            isInStock ? 'text-[#F4F2EC]' : 'text-[#F4F2EC]/55 line-through'
                          }`}
                        >
                          {part.label}
                        </h3>
                        <p className="text-xs text-[#F4F2EC]/55">{part.sublabel}</p>

                        <div className="mt-2 flex flex-wrap items-center gap-4 font-[var(--font-mono)] text-xs">
                          <span className="text-[#F4F2EC]">
                            Sıfır: <strong className="text-white">{formatTRY(part.priceNew)}</strong>
                          </span>
                          <span className="text-[#F4F2EC]/75">
                            Testli 2. El:{' '}
                            <strong className="text-[var(--accent-soft)]">
                              {formatTRY(part.priceUsed)}
                            </strong>
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 lg:justify-end lg:border-t-0 lg:pt-0">
                        <div className="flex items-center border border-white/12 bg-black/70 p-0.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleTogglePartStock(part.id, true)}
                            className={`px-3.5 py-2 font-[var(--font-mono)] text-[10px] font-semibold tracking-wider transition ${
                              isInStock
                                ? 'bg-[#00E599] text-[#050506]'
                                : 'text-[#F4F2EC]/55 hover:text-white'
                            }`}
                          >
                            STOKTA VAR
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleTogglePartStock(part.id, false)}
                            className={`px-3.5 py-2 font-[var(--font-mono)] text-[10px] font-semibold tracking-wider transition ${
                              !isInStock
                                ? 'bg-red-500 text-white'
                                : 'text-[#F4F2EC]/55 hover:text-red-300'
                            }`}
                          >
                            TÜKENDİ
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditPartEditor(part)}
                            className="inline-flex items-center gap-1.5 border border-white/15 bg-white/[0.03] px-3 py-2 font-[var(--font-mono)] text-[10px] font-semibold text-[#F4F2EC] transition hover:border-[var(--accent)] hover:text-white"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>DÜZENLE</span>
                          </button>

                          {confirmDeletePartId === part.id ? (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDeletePart(part.id)}
                              className="inline-flex items-center gap-1 border border-red-500 bg-red-500 px-3 py-2 font-[var(--font-mono)] text-[10px] font-bold text-white"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>SİL ONAY</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeletePartId(part.id)}
                              className="inline-flex items-center justify-center border border-white/15 bg-white/[0.03] p-2 text-[#F4F2EC]/55 transition hover:border-red-500/60 hover:text-red-400"
                              aria-label={`${part.label} sil`}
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
          </>
        )}

        {/* ================================================================= */}
        {/* TAB 3: GİRİŞ BİLGİLERİ & GÜVENLİK (SELF-SERVICE OWNER ONLY)       */}
        {/* ================================================================= */}
        {activeTab === 'security' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: Current Account Status & Zero-Knowledge Privacy Card */}
            <div className="space-y-5 lg:col-span-5">
              <div className="monolith-plate p-6">
                <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--accent)]/60 bg-[rgba(var(--accent-rgb),0.14)] text-[var(--accent)]">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="font-[var(--font-mono)] text-[10px] tracking-[0.2em] text-[var(--accent-soft)]">
                      AKTİF YETKİLİ HESAP
                    </span>
                    <h2 className="font-[var(--font-display)] text-lg font-bold text-white">
                      Giriş Kimliği &amp; Güvenlik
                    </h2>
                  </div>
                </div>

                <div className="mt-5 space-y-3.5 text-xs">
                  <div className="border border-white/10 bg-black/55 p-3.5">
                    <div className="font-[var(--font-mono)] text-[9px] tracking-[0.2em] text-[#F4F2EC]/45">
                      AKTİF GİRİŞ KİMLİĞİ (GMAIL / ID)
                    </div>
                    <div className="mt-1 break-all font-[var(--font-mono)] text-sm font-semibold text-white">
                      {accountInfo.identifier}
                    </div>
                  </div>

                  <div className="border border-white/10 bg-black/55 p-3.5">
                    <div className="font-[var(--font-mono)] text-[9px] tracking-[0.2em] text-[#F4F2EC]/45">
                      GÜVENLİK DURUMU
                    </div>
                    {accountInfo.customized ? (
                      <div className="mt-1.5 flex items-center gap-2 font-[var(--font-mono)] text-xs font-semibold text-[#00E599]">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>KİŞİSELLEŞTİRİLDİ • PBKDF2-SHA256 ŞİFRELİ</span>
                      </div>
                    ) : (
                      <div className="mt-1.5 flex items-center gap-2 font-[var(--font-mono)] text-xs font-semibold text-amber-300">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>İLK KURULUM BİLGİSİ — KENDİ BİLGİNİZİ BELİRLEYİN</span>
                      </div>
                    )}
                    {accountInfo.updatedAt && (
                      <div className="mt-1.5 font-[var(--font-mono)] text-[10px] text-[#F4F2EC]/45">
                        Son güncelleme:{' '}
                        {new Date(accountInfo.updatedAt).toLocaleString('tr-TR', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="border border-[#00E599]/30 bg-[#00E599]/[0.06] p-5 text-xs leading-relaxed text-[#F4F2EC]/80">
                <div className="flex items-start gap-3">
                  <Lock className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#00E599]" />
                  <div>
                    <strong className="font-semibold text-[#00E599]">
                      Sadece Siz Bilir ve Değiştirirsiniz:
                    </strong>
                    <p className="mt-1.5 text-[#F4F2EC]/70">
                      Belirlediğiniz şifre veritabanında düz metin olarak <strong>asla</strong>{' '}
                      tutulmaz; 210.000 tur tek yönlü <strong>PBKDF2-SHA256</strong> kriptografik
                      özetle şifrelenir. Siteyi yapan geliştirici dahil hiç kimse yeni şifrenizi
                      göremez. Bilgilerinizi güncellediğiniz saniye diğer tüm cihazlardaki eski
                      oturumlar otomatik kapatılır.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Self-Service Update Form */}
            <form
              onSubmit={handleUpdateCredentials}
              className="monolith-surface p-6 sm:p-8 lg:col-span-7"
            >
              <div className="border-b border-white/10 pb-5">
                <span className="font-[var(--font-mono)] text-[10px] tracking-[0.22em] text-[var(--accent-soft)]">
                  YÖNETİCİ KİMLİK &amp; ŞİFRE DEĞİŞTİRME
                </span>
                <h2 className="mt-1 font-[var(--font-display)] text-xl font-bold text-white sm:text-2xl">
                  Gmail / ID ve Şifreni Güncelle
                </h2>
                <p className="mt-1.5 text-xs text-[#F4F2EC]/55">
                  İsterseniz sadece Gmail/ID bilginizi, isterseniz hem Gmail/ID hem de şifrenizi
                  tek seferde değiştirebilirsiniz.
                </p>
              </div>

              {securitySavedOnce && (
                <div className="mt-5 flex items-center gap-2.5 border border-[#00E599]/50 bg-[#00E599]/10 px-4 py-3 text-xs text-[#00E599]">
                  <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
                  <span>
                    Giriş bilgileriniz başarıyla güncellendi! Bir sonraki girişinizde yeni{' '}
                    <strong className="text-white">{accountInfo.identifier}</strong> kimliğinizi ve
                    şifrenizi kullanabilirsiniz.
                  </span>
                </div>
              )}

              {securityError && (
                <div className="mt-5 flex items-center gap-2.5 border border-red-500/50 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                  <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                  <span>{securityError}</span>
                </div>
              )}

              <div className="mt-6 space-y-5">
                {/* Step 1: Current Password Confirmation */}
                <div>
                  <label className="mb-1.5 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/60">
                    1. MEVCUT ŞİFRENİZ (GÜVENLİK ONAYI) *
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F4F2EC]/40" />
                    <input
                      type={showSecCurrentPwd ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={secCurrentPwd}
                      onChange={(e) => setSecCurrentPwd(e.target.value)}
                      placeholder="Şu an giriş yaptığınız şifreyi yazın"
                      className="w-full border border-white/15 bg-black/70 py-3 pr-11 pl-10 font-[var(--font-mono)] text-sm text-white placeholder:text-[#F4F2EC]/30 focus:border-[var(--accent)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecCurrentPwd((v) => !v)}
                      aria-label={showSecCurrentPwd ? 'Şifreyi gizle' : 'Şifreyi göster'}
                      className="absolute top-1/2 right-3 -translate-y-1/2 p-1 text-[#F4F2EC]/45 transition hover:text-white"
                    >
                      {showSecCurrentPwd ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Step 2: New Gmail or Custom ID */}
                <div>
                  <label className="mb-1.5 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/60">
                    2. YENİ YÖNETİCİ GMAIL VEYA ID *
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F4F2EC]/40" />
                    <input
                      type="text"
                      required
                      autoComplete="username"
                      value={secNewIdentifier}
                      onChange={(e) => setSecNewIdentifier(e.target.value)}
                      placeholder="Örn: tugonxkayseri@gmail.com veya tugonx_patron"
                      className="w-full border border-white/15 bg-black/70 py-3 pr-4 pl-10 font-[var(--font-mono)] text-sm text-white placeholder:text-[#F4F2EC]/30 focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#F4F2EC]/45">
                    Gmail adresinizi veya sadece sizin bileceğiniz bir kullanıcı ID yazabilirsiniz
                    (boşluksuz, en az 3 karakter).
                  </p>
                </div>

                {/* Step 3: New Password + Confirm */}
                <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/60">
                      3. YENİ ŞİFRE (DEĞİŞTİRMEK İÇİN)
                    </label>
                    <div className="relative">
                      <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F4F2EC]/40" />
                      <input
                        type={showSecNewPwd ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={secNewPwd}
                        onChange={(e) => setSecNewPwd(e.target.value)}
                        placeholder="En az 6 karakter (opsiyonel)"
                        className="w-full border border-white/15 bg-black/70 py-3 pr-11 pl-10 font-[var(--font-mono)] text-sm text-white placeholder:text-[#F4F2EC]/30 focus:border-[var(--accent)] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSecNewPwd((v) => !v)}
                        aria-label={showSecNewPwd ? 'Şifreyi gizle' : 'Şifreyi göster'}
                        className="absolute top-1/2 right-3 -translate-y-1/2 p-1 text-[#F4F2EC]/45 transition hover:text-white"
                      >
                        {showSecNewPwd ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>

                    {secNewPwd && (
                      <div className="mt-2">
                        <div className="mb-1 flex items-center justify-between font-[var(--font-mono)] text-[9px]">
                          <span className="text-[#F4F2EC]/45">ŞİFRE GÜCÜ</span>
                          <span style={{ color: pwdStrength.color }} className="font-semibold">
                            {pwdStrength.label}
                          </span>
                        </div>
                        <div className="h-1 w-full overflow-hidden bg-white/10">
                          <div
                            style={{
                              width: `${pwdStrength.pct}%`,
                              backgroundColor: pwdStrength.color,
                            }}
                            className="h-full transition-all duration-300"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/60">
                      4. YENİ ŞİFRE (TEKRAR)
                    </label>
                    <input
                      type={showSecNewPwd ? 'text' : 'password'}
                      autoComplete="new-password"
                      required={Boolean(secNewPwd.trim())}
                      value={secConfirmPwd}
                      onChange={(e) => setSecConfirmPwd(e.target.value)}
                      placeholder="Yeni şifreyi tekrar girin"
                      className="w-full border border-white/15 bg-black/70 px-4 py-3 font-[var(--font-mono)] text-sm text-white placeholder:text-[#F4F2EC]/30 focus:border-[var(--accent)] focus:outline-none"
                    />
                    {secConfirmPwd && secNewPwd !== secConfirmPwd && (
                      <p className="mt-1.5 font-[var(--font-mono)] text-[10px] text-red-400">
                        Şifreler eşleşmiyor
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
                  <span className="font-[var(--font-mono)] text-[10px] text-[#F4F2EC]/45">
                    Şifre alanı boş bırakılırsa mevcut şifreniz korunur.
                  </span>
                  <button
                    type="submit"
                    disabled={savingSecurity}
                    className="clip-notch-tr inline-flex items-center justify-center gap-2 bg-[var(--accent)] px-6 py-3.5 font-[var(--font-poster)] text-base font-bold tracking-[0.16em] text-[#050506] transition hover:bg-[#F4F2EC] disabled:opacity-60"
                  >
                    <ShieldCheck className="h-4.5 w-4.5" />
                    <span>
                      {savingSecurity ? 'ŞİFRELENİP KAYDEDİLİYOR...' : 'GİRİŞ BİLGİLERİNİ GÜNCELLE'}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* MODAL 1: ADD / EDIT STORE PRODUCT (PORTALED ABOVE NAVBAR — ZERO CLASH) */}
      {/* ===================================================================== */}
      {editorOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            style={{
              paddingTop: 'max(1rem, env(safe-area-inset-top))',
              paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
            }}
            className="fixed inset-0 z-[120] flex items-center justify-center px-3.5 sm:px-6"
          >
            <div
              onClick={() => setEditorOpen(false)}
              className="absolute inset-0 bg-black/85 backdrop-blur-sm"
            />

            <div className="relative z-10 flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden border border-white/15 bg-[#09090D] shadow-2xl">
              {/* Fixed Non-Scrolling Header */}
              <div className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-[#050507] px-5 py-4 sm:px-6">
                <div className="min-w-0 flex-1">
                  <span className="block font-[var(--font-mono)] text-[10px] tracking-[0.2em] text-[var(--accent-soft)]">
                    {form.id ? 'ÜRÜN GÜNCELLE' : 'YENİ MAĞAZA ÜRÜNÜ'}
                  </span>
                  <h2 className="mt-0.5 truncate font-[var(--font-display)] text-lg font-bold text-white sm:text-xl">
                    {form.id ? form.name : 'Mağazaya Yeni Ürün Ekle'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  aria-label="Kapat"
                  className="flex h-10 w-10 shrink-0 items-center justify-center border border-white/20 bg-white/[0.04] text-[#F4F2EC] transition hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#050506]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Independently Scrolling Form */}
              <form
                onSubmit={handleSaveProductForm}
                className="flex min-h-0 flex-1 flex-col overflow-hidden"
              >
                <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain p-5 sm:p-6">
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
                </div>

                {/* Fixed Non-Scrolling Footer */}
                <div className="flex shrink-0 justify-end gap-2.5 border-t border-white/10 bg-[#050507] px-5 py-4 sm:px-6">
                  <button
                    type="button"
                    onClick={() => setEditorOpen(false)}
                    className="border border-white/15 px-5 py-3 font-[var(--font-mono)] text-xs text-[#F4F2EC]/70 transition hover:text-white"
                  >
                    İPTAL
                  </button>
                  <button
                    type="submit"
                    disabled={savingForm}
                    className="clip-notch-tr bg-[var(--accent)] px-6 py-3 font-[var(--font-poster)] text-base font-bold tracking-[0.16em] text-[#050506] transition hover:bg-[#F4F2EC] disabled:opacity-60"
                  >
                    {savingForm
                      ? 'KAYDEDİLİYOR...'
                      : form.id
                        ? 'DEĞİŞİKLİKLERİ KAYDET'
                        : 'ÜRÜNÜ YAYINLA'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* ===================================================================== */}
      {/* MODAL 2: ADD / EDIT PC BUILDER PART (PORTALED ABOVE NAVBAR)           */}
      {/* ===================================================================== */}
      {partModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            style={{
              paddingTop: 'max(1rem, env(safe-area-inset-top))',
              paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
            }}
            className="fixed inset-0 z-[120] flex items-center justify-center px-3.5 sm:px-6"
          >
            <div
              onClick={() => setPartModalOpen(false)}
              className="absolute inset-0 bg-black/85 backdrop-blur-sm"
            />

            <div className="relative z-10 flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden border border-white/15 bg-[#09090D] shadow-2xl">
              {/* Fixed Non-Scrolling Header */}
              <div className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-[#050507] px-5 py-4 sm:px-6">
                <div className="min-w-0 flex-1">
                  <span className="block font-[var(--font-mono)] text-[10px] tracking-[0.2em] text-[var(--accent-soft)]">
                    {partForm.id ? 'PC TOPLA PARÇASINI DÜZENLE' : 'PC TOPLA’YA YENİ PARÇA EKLE'}
                  </span>
                  <h2 className="mt-0.5 truncate font-[var(--font-display)] text-lg font-bold text-white sm:text-xl">
                    {partForm.id ? partForm.label : 'Yeni Donanım Parçası'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setPartModalOpen(false)}
                  aria-label="Kapat"
                  className="flex h-10 w-10 shrink-0 items-center justify-center border border-white/20 bg-white/[0.04] text-[#F4F2EC] transition hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#050506]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form
                onSubmit={handleSavePartForm}
                className="flex min-h-0 flex-1 flex-col overflow-hidden"
              >
                <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-5 sm:p-6">
              <div>
                <label className="mb-1 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                  PARÇA KATEGORİSİ
                </label>
                <select
                  value={partForm.category}
                  disabled={Boolean(partForm.id)}
                  onChange={(e) =>
                    setPartForm((p) => ({
                      ...p,
                      category: e.target.value as BuilderCategoryKey,
                    }))
                  }
                  className="w-full border border-white/12 bg-black/70 px-3.5 py-2.5 text-sm text-white focus:border-[var(--accent)] focus:outline-none disabled:opacity-60"
                >
                  {BUILDER_CATEGORIES.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                  PARÇA ADI *
                </label>
                <input
                  type="text"
                  required
                  value={partForm.label}
                  onChange={(e) => setPartForm((p) => ({ ...p, label: e.target.value }))}
                  placeholder="Örn: GeForce RTX 5070 Ti 16GB"
                  className="w-full border border-white/12 bg-black/70 px-3.5 py-2.5 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                  ALT AÇIKLAMA
                </label>
                <input
                  type="text"
                  value={partForm.sublabel}
                  onChange={(e) => setPartForm((p) => ({ ...p, sublabel: e.target.value }))}
                  placeholder="Örn: 2K / 4K Ultra • DLSS 4 Frame Gen"
                  className="w-full border border-white/12 bg-black/70 px-3.5 py-2.5 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                    SIFIR FİYATI (₺) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={partForm.priceNew}
                    onChange={(e) => setPartForm((p) => ({ ...p, priceNew: e.target.value }))}
                    placeholder="38500"
                    className="w-full border border-white/12 bg-black/70 px-3.5 py-2.5 font-[var(--font-mono)] text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                    TESTLİ 2. EL FİYATI (₺) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={partForm.priceUsed}
                    onChange={(e) => setPartForm((p) => ({ ...p, priceUsed: e.target.value }))}
                    placeholder="31500"
                    className="w-full border border-white/12 bg-black/70 px-3.5 py-2.5 font-[var(--font-mono)] text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                    GÜÇ TÜKETİMİ (WATT)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={800}
                    value={partForm.watts}
                    onChange={(e) => setPartForm((p) => ({ ...p, watts: e.target.value }))}
                    className="w-full border border-white/12 bg-black/70 px-3.5 py-2.5 font-[var(--font-mono)] text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                    PERFORMANS PUANI (30–100)
                  </label>
                  <input
                    type="number"
                    min={30}
                    max={100}
                    value={partForm.score}
                    onChange={(e) => setPartForm((p) => ({ ...p, score: e.target.value }))}
                    className="w-full border border-white/12 bg-black/70 px-3.5 py-2.5 font-[var(--font-mono)] text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 pt-1 text-xs text-[#F4F2EC]/85">
                <input
                  type="checkbox"
                  checked={partForm.inStock}
                  onChange={(e) => setPartForm((p) => ({ ...p, inStock: e.target.checked }))}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span>Stokta Var (İşaret kaldırılırsa TÜKENDİ görünür)</span>
              </label>
                </div>

                {/* Fixed Non-Scrolling Footer */}
                <div className="flex shrink-0 justify-end gap-2.5 border-t border-white/10 bg-[#050507] px-5 py-4 sm:px-6">
                  <button
                    type="button"
                    onClick={() => setPartModalOpen(false)}
                    className="border border-white/15 px-5 py-3 font-[var(--font-mono)] text-xs text-[#F4F2EC]/70 transition hover:text-white"
                  >
                    İPTAL
                  </button>
                  <button
                    type="submit"
                    disabled={savingPart}
                    className="clip-notch-tr bg-[var(--accent)] px-6 py-3 font-[var(--font-poster)] text-base font-bold tracking-[0.16em] text-[#050506] transition hover:bg-[#F4F2EC] disabled:opacity-60"
                  >
                    {savingPart
                      ? 'KAYDEDİLİYOR...'
                      : partForm.id
                        ? 'PARÇAYI GÜNCELLE'
                        : 'PARÇAYI EKLE'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
