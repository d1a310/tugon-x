import React, { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Instagram,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Send,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { BRAND, buildWhatsAppUrl, FAQS } from '../data/siteData';

const TOPICS = [
  'Özel Toplama & Hazır PC Teklifi',
  'Mevcut PC / Parça Satışı veya Takas',
  'Termal Bakım & Donanım Ekspertiz Randevusu',
  'Anakart / Ekran Kartı / Laptop Tamiri',
  'Diğer / Genel Bilgi',
];

export const ContactPage: React.FC = () => {
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [details, setDetails] = useState('');
  const [ticketCode, setTicketCode] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(BRAND.phoneDisplay);
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(BRAND.fullAddress);
      setCopiedAddress(true);
      window.setTimeout(() => setCopiedAddress(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const randomCode = `TGX-${Math.floor(1000 + Math.random() * 9000)}`;
    setTicketCode(randomCode);

    const msg = [
      `Merhaba TUGON-X BİLGİSAYAR! Web sitesi iletişim formundan talep oluşturdum:`,
      '',
      `• Talep Kodu: ${randomCode}`,
      `• Ad Soyad: ${name.trim()}`,
      `• Telefon: ${phone.trim() || 'Belirtilmedi'}`,
      `• Konu: ${topic}`,
      `• Detay: ${details.trim()}`,
    ].join('\n');

    window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen pt-24 pb-20 sm:pt-28 lg:pt-36">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
        {/* Header */}
        <div className="max-w-3xl">
          <span className="font-mono text-[11px] font-semibold tracking-[0.26em] text-[var(--accent-soft)]">
            07 // TUGON-X BİLGİSAYAR • KAYSERİ İLETİŞİM
          </span>
          <h1 className="mt-2.5 font-display text-[26px] leading-[1.08] font-extrabold tracking-tight text-[#F4F2EC] sm:text-4xl lg:text-5xl">
            Tek Hat, <span className="text-molten">Anında Mühendislik Desteği.</span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#F4F2EC]/60 sm:text-base">
            Kayseri içi elden teslim, canlı test randevusu, anında nakit alım veya Türkiye geneli
            korumalı kargo gönderimi için bize doğrudan ulaşın.
          </p>
        </div>

        {/* Direct Contact Hero Matrix */}
        <div className="mt-10 grid grid-cols-1 gap-px border border-white/12 bg-white/12 md:grid-cols-3">
          {/* Phone */}
          <div className="bg-[#08080B]/95 p-7">
            <Phone className="h-5 w-5 text-[var(--accent)]" />
            <p className="mt-4 font-mono text-[10px] tracking-[0.22em] text-[#F4F2EC]/45">
              DİREKT TELEFON HATTI
            </p>
            <a
              href={BRAND.phoneHref}
              className="mt-1.5 block font-poster text-3xl font-bold tracking-wider text-white transition hover:text-[var(--accent)]"
            >
              {BRAND.phoneDisplay}
            </a>
            <div className="mt-5 flex gap-2">
              <a
                href={BRAND.phoneHref}
                className="flex-1 bg-[var(--accent)] py-2.5 text-center font-poster text-sm font-bold tracking-[0.16em] text-[#050506] transition hover:bg-[#F4F2EC]"
              >
                HEMEN ARA
              </a>
              <button
                type="button"
                onClick={handleCopyPhone}
                className="inline-flex items-center gap-1.5 border border-white/15 bg-white/[0.03] px-3.5 py-2.5 font-mono text-xs text-[#F4F2EC] transition hover:border-white/35"
              >
                {copiedPhone ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--diag)]" />
                    <span className="text-[var(--diag)]">Kopyalandı</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Kopyala</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* WhatsApp */}
          <div className="bg-[#08080B]/95 p-7">
            <MessageCircle className="h-5 w-5 text-[#25D366]" />
            <p className="mt-4 font-mono text-[10px] tracking-[0.22em] text-[#F4F2EC]/45">
              7/24 WHATSAPP SİPARİŞ &amp; SERVİS
            </p>
            <div className="mt-1.5 font-display text-xl font-bold text-[#F4F2EC]">
              Hızlı Fotoğraf &amp; Fiyat Al
            </div>
            <p className="mt-1.5 text-xs text-[#F4F2EC]/55">
              Sepet özeti, arıza videosu veya takas fotoğraflarını anında ilet.
            </p>
            <a
              href={buildWhatsAppUrl(
                'Merhaba TUGON-X BİLGİSAYAR! Bilgi ve fiyat almak istiyorum.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="clip-notch-tr mt-5 flex w-full items-center justify-center gap-2 bg-[#25D366] py-2.5 font-poster text-sm font-bold tracking-[0.16em] text-[#041A0D] transition hover:bg-[#2EE372]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WHATSAPP BAŞLAT</span>
            </a>
          </div>

          {/* Location */}
          <div className="bg-[#08080B]/95 p-7">
            <MapPin className="h-5 w-5 text-[var(--accent)]" />
            <p className="mt-4 font-mono text-[10px] tracking-[0.22em] text-[#F4F2EC]/45">
              MAĞAZA ADRESİ &amp; ÇALIŞMA SAATLERİ
            </p>
            <div className="mt-1.5 font-display text-lg leading-snug font-bold text-[#F4F2EC]">
              {BRAND.streetAddress}
            </div>
            <p className="mt-0.5 font-mono text-[11px] tracking-[0.14em] text-[var(--accent-soft)]">
              {BRAND.district}
            </p>
            <div className="mt-3 space-y-1.5 text-xs text-[#F4F2EC]/60">
              <p className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                <span>
                  {BRAND.workingHours} • {BRAND.sundayHours}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Truck className="h-3.5 w-3.5 shrink-0 text-[var(--diag)]" />
                <span>Kayseri Elden Teslim + 81 İle Kargo</span>
              </p>
            </div>
            <div className="mt-4 flex gap-2">
              <a
                href={BRAND.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-1.5 border border-[var(--accent)]/60 bg-[rgba(var(--accent-rgb),0.12)] py-2 font-poster text-xs font-bold tracking-[0.14em] text-white transition hover:bg-[var(--accent)] hover:text-[#050506]"
              >
                <Navigation className="h-3.5 w-3.5" />
                <span>YOL TARİFİ</span>
              </a>
              <button
                type="button"
                onClick={handleCopyAddress}
                className="inline-flex items-center gap-1.5 border border-white/15 bg-white/[0.03] px-3 py-2 font-mono text-[11px] text-[#F4F2EC] transition hover:border-white/35"
              >
                {copiedAddress ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--diag)]" />
                    <span className="text-[var(--diag)]">Kopyalandı</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Adresi Kopyala</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Instagram Strip (renders automatically when BRAND.instagramUrl is set) */}
        {BRAND.instagramUrl && (
          <a
            href={BRAND.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="monolith-plate group mt-4 flex flex-col items-start justify-between gap-4 border border-white/12 bg-[#08080B]/95 p-5 transition hover:border-[#E1306C]/60 sm:flex-row sm:items-center sm:px-7"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#E1306C]/45 bg-[#E1306C]/15 text-[#F472B6]">
                <Instagram className="h-5 w-5" />
              </div>
              <div>
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#F472B6]">
                  RESMİ INSTAGRAM HESABI
                </p>
                <p className="mt-0.5 font-display text-base font-bold text-[#F4F2EC]">
                  {BRAND.instagramHandle || 'TUGON-X BİLGİSAYAR'} — Güncel Sistemler, Stoklar &amp;
                  Atölye Paylaşımları
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 border border-[#E1306C]/50 bg-[#E1306C]/15 px-4 py-2 font-poster text-xs font-bold tracking-[0.16em] text-white transition group-hover:bg-[#E1306C]">
              <span>INSTAGRAM’DA TAKİP ET</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </a>
        )}

        {/* Interactive Kayseri Location Map Panel */}
        <div className="mt-6 overflow-hidden border border-white/12 bg-[#08080B]/95">
          <div className="flex flex-col items-start justify-between gap-3 border-b border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
            <div>
              <span className="font-mono text-[10px] tracking-[0.22em] text-[var(--accent-soft)]">
                // KAYSERİ MAĞAZA &amp; SERVİS KONUMU
              </span>
              <p className="mt-0.5 font-display text-sm font-bold text-[#F4F2EC] sm:text-base">
                {BRAND.fullAddress}
              </p>
            </div>
            <a
              href={BRAND.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="clip-notch-tr inline-flex shrink-0 items-center gap-2 bg-[var(--accent)] px-4 py-2.5 font-poster text-xs font-bold tracking-[0.14em] text-[#050506] transition hover:bg-[#F4F2EC]"
            >
              <Navigation className="h-3.5 w-3.5" />
              <span>GOOGLE HARİTALAR’DA AÇ</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
          <div className="relative h-64 w-full bg-[#040710] sm:h-80">
            <iframe
              title="TUGON-X BİLGİSAYAR — Sahabiye, Kocasinan / Kayseri Harita"
              src={BRAND.mapsEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0 brightness-95 contrast-105 grayscale-[0.25] invert-[0.9] hue-rotate-180"
            />
          </div>
        </div>

        {/* Ticket Form + FAQ */}
        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleCreateTicket}
            className="monolith-surface p-6 sm:p-8 lg:col-span-6"
          >
            <h2 className="font-display text-2xl font-bold text-[#F4F2EC]">
              Hızlı Teklif &amp; Servis Talebi Oluştur
            </h2>
            <p className="mt-1.5 text-xs text-[#F4F2EC]/55">
              Formu gönderdiğinizde size özel takip kodu oluşur ve WhatsApp hattımıza hazır mesaj
              olarak yönlendirilir.
            </p>

            {ticketCode && (
              <div className="mt-4 flex items-center gap-2.5 border border-[var(--diag)]/45 bg-[var(--diag)]/10 px-4 py-3 text-xs text-[var(--diag)]">
                <ShieldCheck className="h-4.5 w-4.5 shrink-0" />
                <span>
                  Talep kodunuz oluşturuldu: <strong className="font-mono">{ticketCode}</strong> —
                  WhatsApp penceresinden mesajı göndermeniz yeterli!
                </span>
              </div>
            )}

            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                    ADINIZ SOYADINIZ *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Örn: Burak Yılmaz"
                    className="w-full border border-white/12 bg-black/70 px-3.5 py-3 text-sm text-white placeholder:text-[#F4F2EC]/35 focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                    TELEFON NUMARANIZ
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="05XX XXX XX XX"
                    className="w-full border border-white/12 bg-black/70 px-3.5 py-3 text-sm text-white placeholder:text-[#F4F2EC]/35 focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                  HİZMET KONUSU
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full border border-white/12 bg-black/70 px-3.5 py-3 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                >
                  {TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                  BÜTÇE, CİHAZ VEYA ARIZA DETAYI *
                </label>
                <textarea
                  rows={4}
                  required
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Bütçenizi, aradığınız donanımı, takas etmek istediğiniz ürünü veya yaşadığınız arızayı kısaca yazın..."
                  className="w-full border border-white/12 bg-black/70 px-4 py-3 text-sm text-white placeholder:text-[#F4F2EC]/35 focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="clip-notch-tr flex w-full items-center justify-center gap-2 bg-[var(--accent)] px-6 py-4 font-poster text-base font-bold tracking-[0.16em] text-[#050506] transition hover:bg-[#F4F2EC]"
              >
                <Send className="h-4.5 w-4.5" />
                <span>TALEBİ OLUŞTUR &amp; WHATSAPP’A GÖNDER</span>
              </button>
            </div>
          </form>

          {/* FAQ Accordion */}
          <div className="lg:col-span-6">
            <span className="font-mono text-[11px] font-semibold tracking-[0.24em] text-[var(--accent-soft)]">
              // SIKÇA SORULAN SORULAR
            </span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-[#F4F2EC] sm:text-3xl">
              Merak Edilen Her Şey
            </h2>

            <div className="mt-6 divide-y divide-white/10 border border-white/12 bg-black/55">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-white/[0.03]"
                    >
                      <span className="font-display text-sm font-bold text-[#F4F2EC]">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`h-4.5 w-4.5 shrink-0 text-[var(--accent)] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-white/[0.07] bg-[#08080B] px-5 py-4 text-xs leading-relaxed text-[#F4F2EC]/65">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
