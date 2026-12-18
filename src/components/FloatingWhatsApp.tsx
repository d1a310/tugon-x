import React from 'react';
import { MessageCircle, ShoppingBag } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/siteData';
import { useCart } from '../context/CartContext';

export const FloatingWhatsApp: React.FC = () => {
  const { totalCount, openDrawer } = useCart();
  const waHref = buildWhatsAppUrl(
    'Merhaba TUGON-X BİLGİSAYAR! Sistem toplama, alım-satım veya teknik servis hakkında görüşmek istiyorum.'
  );

  return (
    <div
      style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
      className="fixed right-3.5 z-40 flex items-center gap-2 sm:right-6"
    >
      {totalCount > 0 && (
        <button
          type="button"
          onClick={openDrawer}
          className="clip-notch-tr flex items-center gap-2 border border-[var(--accent)] bg-[#08080B]/95 px-3.5 py-2.5 font-[var(--font-poster)] text-sm font-bold tracking-[0.14em] text-white shadow-[0_14px_38px_rgba(var(--accent-rgb),0.35)] transition hover:bg-[var(--accent)] hover:text-[#050506] sm:px-4 sm:py-3"
          aria-label="Sepeti Aç"
        >
          <ShoppingBag className="h-4 w-4" />
          <span>SEPET ({totalCount})</span>
        </button>
      )}

      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        className="clip-notch-tr group relative flex items-center gap-2 bg-[#25D366] px-3.5 py-2.5 font-[var(--font-poster)] text-sm font-bold tracking-[0.14em] text-[#041B0D] shadow-[0_14px_38px_rgba(37,211,102,0.35)] transition hover:-translate-y-0.5 hover:bg-[#2EE372] sm:px-4 sm:py-3"
        aria-label="WhatsApp ile İletişime Geç"
      >
        <MessageCircle className="relative h-4.5 w-4.5" />
        <span className="relative hidden sm:inline">WHATSAPP • 0551 512 95 27</span>
      </a>
    </div>
  );
};
