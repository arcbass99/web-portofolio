"use client";

import type { Dispatch, SetStateAction } from "react";
import { Pencil, Plus, Trash2, ExternalLink } from "lucide-react";
import { isProtocolUrl, isValidExternalUrl } from "../../lib/url";
import type { SocialLink } from "../../types/content";
import { GoogleCtaButton } from "../ui/GoogleCtaButton";
import { ADMIN_INPUT_CLASS, ADMIN_LABEL_SPACED_CLASS } from "./adminStyles";

type SocialsPanelProps = {
  editingSocialId: number | null;
  focusRing: string;
  newSocialTitle: string;
  newSocialUrl: string;
  saving: boolean;
  socials: SocialLink[];
  setNewSocialTitle: Dispatch<SetStateAction<string>>;
  setNewSocialUrl: Dispatch<SetStateAction<string>>;
  onCancelEdit: () => void;
  onDeleteSocial: (social: SocialLink) => void;
  onEditSocial: (social: SocialLink) => void;
  onSaveSocial: () => void;
};

export function SocialsPanel({
  editingSocialId,
  focusRing,
  newSocialTitle,
  newSocialUrl,
  saving,
  socials,
  setNewSocialTitle,
  setNewSocialUrl,
  onCancelEdit,
  onDeleteSocial,
  onEditSocial,
  onSaveSocial,
}: SocialsPanelProps) {
  return (
    <div>
      <div className="mb-3">
        <h1 className="type-heading font-heading font-semibold text-white tracking-tight leading-tight">
          Media Sosial
        </h1>
        <p className="text-white/70 type-body font-body leading-relaxed">
          Kelola tautan kontak utama (WhatsApp, Email, Instagram, LinkedIn, dll).
        </p>
      </div>

      <div className="space-y-4">
        {/* Compact Inline Form Bar */}
        <div className="solid-frost border border-white/12 bg-[#141619] shadow-xl rounded-2xl p-4">
          {editingSocialId !== null && (
            <div className="mb-3 flex items-center justify-between rounded-xl border border-blue-500/20 bg-blue-500/10 px-3 py-2">
              <p className="type-caption font-medium uppercase tracking-wider text-blue-300">
                Mode Edit Link Sosial
              </p>
              <button
                type="button"
                onClick={onCancelEdit}
                disabled={saving}
                className="type-body-sm font-medium text-white/70 hover:text-white underline"
              >
                Batal Edit
              </button>
            </div>
          )}

          <form
            onSubmit={(event) => {
              event.preventDefault();
              onSaveSocial();
            }}
            className="grid grid-cols-1 md:grid-cols-[1fr_1.8fr_auto] gap-3 items-end"
          >
            <div>
              <label htmlFor="socialTitle" className={ADMIN_LABEL_SPACED_CLASS}>
                Nama Media
              </label>
              <input
                id="socialTitle"
                value={newSocialTitle}
                onChange={(event) => setNewSocialTitle(event.target.value)}
                disabled={saving}
                placeholder="Ex: WhatsApp / Instagram"
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="socialUrl" className={ADMIN_LABEL_SPACED_CLASS}>
                Link URL
              </label>
              <input
                id="socialUrl"
                value={newSocialUrl}
                onChange={(event) => setNewSocialUrl(event.target.value)}
                disabled={saving}
                placeholder="https://..."
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="flex items-center gap-2">
              <GoogleCtaButton
                type="submit"
                disabled={saving}
                variant="light"
                focusRing={focusRing}
              >
                <span>
                  {saving ? (
                    "Menyimpan..."
                  ) : editingSocialId !== null ? (
                    "Simpan Perubahan"
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <Plus size={15} /> Tambah Link
                    </span>
                  )}
                </span>
              </GoogleCtaButton>

              {editingSocialId !== null && (
                <button
                  type="button"
                  onClick={onCancelEdit}
                  disabled={saving}
                  className={`bg-white/10 text-white hover:bg-white/15 px-4 py-2.5 rounded-full font-medium type-body-sm border border-white/10 disabled:opacity-50 transition-colors ${focusRing}`}
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Multi-column Compact Grid for Social Links */}
        {socials.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#141619]/50 p-6 text-center">
            <p className="type-body font-heading font-semibold text-white/80">
              Belum ada link sosial.
            </p>
            <p className="mt-1 type-body-sm font-body text-white/50">
              Tambahkan link agar pengunjung bisa menemukan kanal utamamu.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {socials.map((social) => (
              <div
                key={social.id}
                className="flex items-center justify-between gap-2.5 p-3 solid-frost border border-white/10 bg-[#141619] rounded-xl shadow-md hover:border-white/20 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-heading font-semibold text-white type-body leading-snug truncate">
                      {social.title || "Untitled Link"}
                    </h4>
                    {social.url && isValidExternalUrl(social.url) && (() => {
                      const isProto = isProtocolUrl(social.url);
                      return (
                        <a
                          href={social.url}
                          target={isProto ? undefined : "_blank"}
                          rel={isProto ? undefined : "noopener noreferrer"}
                          aria-label={`Buka ${social.title || "link sosial"}`}
                          className={`rounded-sm text-white/30 hover:text-blue-300 transition-colors shrink-0 ${focusRing}`}
                          title="Buka link"
                        >
                          <ExternalLink size={11} />
                        </a>
                      );
                    })()}
                  </div>
                  <p className="type-body-sm font-body text-white/50 truncate mt-0.5">
                    {social.url || "-"}
                  </p>
                </div>

                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => onEditSocial(social)}
                    className={`rounded-lg text-white/50 hover:text-blue-300 hover:bg-white/5 transition-colors disabled:cursor-not-allowed disabled:opacity-40 p-1.5 ${focusRing}`}
                    aria-label={`Edit ${social.title || "link sosial"}`}
                  >
                    <Pencil size={14} />
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => onDeleteSocial(social)}
                    className={`rounded-lg text-white/50 hover:text-red-400 hover:bg-red-500/10 p-1.5 transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${focusRing}`}
                    aria-label={`Hapus ${social.title || "link sosial"}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
