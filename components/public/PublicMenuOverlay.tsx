"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { getPublicNavItems } from "../../lib/constants";
import { useBodyScrollLock } from "../../lib/hooks";

type PublicMenuOverlayProps = {
  isOpen: boolean;
  highlightsCount: number;
  servicesCount: number;
  currentPage?: "home" | "galeri";
  focusRing: string;
  onClose: () => void;
  onNavigate: (id: string) => void;
};

export function PublicMenuOverlay({
  isOpen,
  highlightsCount,
  servicesCount,
  currentPage = "home",
  focusRing,
  onClose,
  onNavigate,
}: PublicMenuOverlayProps) {
  useBodyScrollLock(isOpen, { onEscape: onClose });

  const menuItems = getPublicNavItems(
    highlightsCount,
    servicesCount,
    currentPage,
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onClose();
            }
          }}
          className="fixed inset-0 z-50 flex flex-col justify-center items-center bg-[#0b0d0e]/85 backdrop-blur-2xl px-6 py-16"
        >
          {/* Close button fixed at top-right with safe-area spacing to prevent overlap with the menu card */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu navigasi"
            autoFocus
            style={{
              position: "fixed",
              top: "max(1.25rem, env(safe-area-inset-top, 1.25rem))",
              right: "max(1.25rem, env(safe-area-inset-right, 1.25rem))",
            }}
            className={`apple-liquid-glass flex h-10 w-10 items-center justify-center rounded-full transition-all ${focusRing} text-white/80 hover:text-white hover:scale-105 active:scale-95 cursor-pointer z-10`}
          >
            <X size={18} />
          </button>

          <div className="apple-liquid-glass w-full max-w-xs rounded-[1.75rem] p-5 flex flex-col gap-2 text-center font-heading font-semibold tracking-tight">
            <span className="type-caption font-body font-medium uppercase tracking-wider text-white/50 mb-1">
              Navigasi Halaman
            </span>
            {menuItems.map((item, index) => (
              <motion.button
                type="button"
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
                onClick={() => onNavigate(item.id)}
                aria-label={`Buka bagian ${item.label}`}
                className={`w-full py-2.5 px-4 type-subheading text-white rounded-xl hover:bg-white/10 transition-all hover:text-blue-300 ${focusRing}`}
              >
                {item.label}
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
