"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { useRouter } from "next/navigation";
import { Award, BarChart3, Briefcase, Link as LinkIcon, User, Wrench } from "lucide-react";
import { AboutPanel } from "../../components/admin/AboutPanel";
import { AdminLoadingScreen } from "../../components/admin/AdminLoadingScreen";
import { AdminNotice } from "../../components/admin/AdminNotice";
import { AdminSidebar } from "../../components/admin/AdminSidebar";
import { AnalyticsPanel } from "../../components/admin/AnalyticsPanel";
import { PortfolioPanel } from "../../components/admin/PortfolioPanel";
import { ServicesPanel } from "../../components/admin/ServicesPanel";
import { SocialsPanel } from "../../components/admin/SocialsPanel";
import { TrackRecordPanel } from "../../components/admin/TrackRecordPanel";
import { StitchDotCanvas } from "../../components/ui/StitchDotCanvas";
import { AmbientAuroraOrb } from "../../components/ui/AmbientAuroraOrb";
import {
  createPortfolio,
  createProfileHighlight,
  createService,
  createSocial,
  deleteAdminItem,
  fetchAdminAnalytics,
  fetchAdminData,
  getAdminSession,
  isJwtFutureError,
  saveAbout,
  setPortfolioFeatured,
  signOutGlobally,
  updateAdminSortOrders,
  updatePortfolio,
  updateProfileHighlight,
  updateService,
  updateSocial,
  type SortableTable,
} from "../../lib/admin-data";
import { ADMIN_FOCUS_RING } from "../../lib/constants";
import { getErrorMessage } from "../../lib/errors";
import {
  reorderByIds,
  sortByOrder,
  sortProfileHighlights,
  type SortableRecord,
} from "../../lib/reorder";
import { isValidExternalUrl, normalizeExternalUrl } from "../../lib/url";
import type {
  ActiveTab,
  AdminAnalyticsData,
  EditableTable,
  ItemWithId,
  MenuItem,
  Notice,
  NoticeType,
  PortfolioItem,
  PortfolioMediaType,
  ProfileHighlight,
  ProfileHighlightCategory,
  ServiceItem,
  SocialLink,
} from "../../types/content";

export default function AdminDashboard() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<ActiveTab>("about");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<Notice>(null);

  const [headline, setHeadline] = useState("");
  const [description, setDescription] = useState("");
  const [bannerUrl, setBannerUrl] = useState("");
  const [socials, setSocials] = useState<SocialLink[]>([]);
  const [portfolios, setPortfolios] = useState<PortfolioItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [highlights, setHighlights] = useState<ProfileHighlight[]>([]);

  const [newSocialTitle, setNewSocialTitle] = useState("");
  const [newSocialUrl, setNewSocialUrl] = useState("");
  const [editingSocialId, setEditingSocialId] = useState<number | null>(null);

  const [pTitle, setPTitle] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pTags, setPTags] = useState("");
  const [pDriveId, setPDriveId] = useState("");
  const [pSortOrder, setPSortOrder] = useState("100");
  const [pMediaType, setPMediaType] = useState<PortfolioMediaType>("image");
  const [pIsFeatured, setPIsFeatured] = useState(false);
  const [editingPortfolioId, setEditingPortfolioId] = useState<number | null>(
    null,
  );

  const [analytics, setAnalytics] = useState<AdminAnalyticsData | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  const [sTitle, setSTitle] = useState("");
  const [sDescription, setSDescription] = useState("");
  const [sDriveId, setSDriveId] = useState("");
  const [sSortOrder, setSSortOrder] = useState("100");
  const [sTargetUrl, setSTargetUrl] = useState("");
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);

  const [hCategory, setHCategory] =
    useState<ProfileHighlightCategory>("education");
  const [hPeriod, setHPeriod] = useState("");
  const [hTitle, setHTitle] = useState("");
  const [hDescription, setHDescription] = useState("");
  const [hImageUrl, setHImageUrl] = useState("");
  const [hSortOrder, setHSortOrder] = useState("100");
  const [editingHighlightId, setEditingHighlightId] = useState<number | null>(
    null,
  );

  const [saving, setSaving] = useState(false);
  const focusRing = ADMIN_FOCUS_RING;

  const showNotice = useCallback((type: NoticeType, message: string) => {
    setNotice({ type, message });
  }, []);

  const initializeAdmin = useCallback(
    async (isCancelled: () => boolean) => {
      try {
        const session = await getAdminSession();

        if (isCancelled()) return;

        if (!session) {
          router.replace("/admin/login");
          return;
        }
      } catch (error) {
        if (isCancelled()) return;
        showNotice(
          "error",
          `Gagal memeriksa sesi admin: ${getErrorMessage(error)}`,
        );
        router.replace("/admin/login");
        return;
      }

      try {
        const adminData = await fetchAdminData();

        if (isCancelled()) return;

        if (adminData.about) {
          setHeadline(adminData.about.headline || "");
          setDescription(adminData.about.description || "");
          setBannerUrl(adminData.about.banner_url || "");
        }

        setSocials(adminData.socials);
        setPortfolios(adminData.portfolios);
        setServices(adminData.services);
        setHighlights(adminData.highlights);
      } catch (error) {
        if (isCancelled()) return;
        const msg = getErrorMessage(error);
        const friendlyMessage = isJwtFutureError(error)
          ? "Waktu token sesi Supabase belum sinkron dengan server (JWT issued at future). Pastikan jam sistem Windows Anda sinkron secara otomatis lalu muat ulang halaman."
          : `Gagal memuat data admin: ${msg}`;
        showNotice("error", friendlyMessage);
      } finally {
        if (!isCancelled()) {
          setLoading(false);
        }
      }
    },
    [router, showNotice],
  );

  useEffect(() => {
    let cancelled = false;
    const initializeTimer = window.setTimeout(() => {
      void initializeAdmin(() => cancelled);
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(initializeTimer);
    };
  }, [initializeAdmin]);

  const menuItems = useMemo<MenuItem[]>(
    () => [
      { id: "about", label: "Profil", icon: <User size={15} /> },
      {
        id: "socials",
        label: "Media",
        icon: <LinkIcon size={15} />,
        count: socials.length,
      },
      {
        id: "track_record",
        label: "Track Record",
        icon: <Award size={15} />,
        count: highlights.length,
      },
      {
        id: "portfolio",
        label: "Galeri",
        icon: <Briefcase size={15} />,
        count: portfolios.length,
      },
      {
        id: "services",
        label: "Produk",
        icon: <Wrench size={15} />,
        count: services.length,
      },
      {
        id: "analytics",
        label: "Statistik",
        icon: <BarChart3 size={15} />,
      },
    ],
    [socials.length, highlights.length, portfolios.length, services.length],
  );

  const loadAnalytics = useCallback(async () => {
    if (loadingAnalytics) return;
    setLoadingAnalytics(true);

    try {
      const session = await getAdminSession();
      if (!session?.access_token) {
        router.replace("/admin/login");
        return;
      }
      const data = await fetchAdminAnalytics(session.access_token);
      setAnalytics(data);
    } catch (error) {
      showNotice(
        "error",
        `Gagal memuat statistik: ${getErrorMessage(error)}`,
      );
    } finally {
      setLoadingAnalytics(false);
    }
  }, [loadingAnalytics, router, showNotice]);

  const changeTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (tab === "analytics" && analytics === null) {
      void loadAnalytics();
    }
  };

  const sortPortfoliosByOrder = (items: PortfolioItem[]) =>
    sortByOrder(items, "desc");
  const sortServicesByOrder = (items: ServiceItem[]) =>
    sortByOrder(items, "asc");
  const sortHighlightsByOrder = sortProfileHighlights;

  const resetSocialForm = () => {
    setNewSocialTitle("");
    setNewSocialUrl("");
    setEditingSocialId(null);
  };

  const resetPortfolioForm = () => {
    setPTitle("");
    setPDesc("");
    setPTags("");
    setPDriveId("");
    setPSortOrder("100");
    setPMediaType("image");
    setPIsFeatured(false);
    setEditingPortfolioId(null);
  };

  const resetServiceForm = () => {
    setSTitle("");
    setSDescription("");
    setSDriveId("");
    setSSortOrder("100");
    setSTargetUrl("");
    setEditingServiceId(null);
  };

  const resetHighlightForm = () => {
    setHCategory("education");
    setHPeriod("");
    setHTitle("");
    setHDescription("");
    setHImageUrl("");
    setHSortOrder("100");
    setEditingHighlightId(null);
  };

  const parseSortOrder = (raw: string, label: string): number | null => {
    const trimmed = raw.trim();
    if (!/^-?\d+$/.test(trimmed)) {
      showNotice("error", `Urutan tampil ${label} harus berupa angka.`);
      return null;
    }
    const parsed = Number(trimmed);
    if (!Number.isSafeInteger(parsed)) {
      showNotice("error", `Urutan tampil ${label} harus berupa angka.`);
      return null;
    }
    return parsed;
  };

  const saveAdminEntity = async <T extends ItemWithId>({
    editingId,
    update,
    create,
    setItems,
    sortItems,
    resetForm,
    updatedMessage,
    createdMessage,
    errorPrefix,
  }: {
    editingId: number | null;
    update: (id: number) => Promise<T>;
    create: () => Promise<T>;
    setItems: Dispatch<SetStateAction<T[]>>;
    sortItems?: (items: T[]) => T[];
    resetForm: () => void;
    updatedMessage: string;
    createdMessage: string;
    errorPrefix: string;
  }) => {
    setSaving(true);

    try {
      if (editingId !== null) {
        const updated = await update(editingId);
        setItems((current) => {
          const next = current.map((item) =>
            item.id === updated.id ? updated : item,
          );
          return sortItems ? sortItems(next) : next;
        });
        resetForm();
        showNotice("success", updatedMessage);
        return;
      }

      const created = await create();
      setItems((current) => {
        const next = [...current, created];
        return sortItems ? sortItems(next) : next;
      });
      resetForm();
      showNotice("success", createdMessage);
    } catch (error) {
      showNotice("error", `${errorPrefix}: ${getErrorMessage(error)}`);
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    if (saving) return;

    const confirmed = confirm(
      "Logout dari semua perangkat? Kamu perlu login ulang di semua browser/perangkat yang sedang aktif.",
    );

    if (!confirmed) return;

    setSaving(true);

    try {
      await signOutGlobally();
      router.replace("/admin/login");
    } catch (error) {
      showNotice("error", `Gagal logout: ${getErrorMessage(error)}`);
      setSaving(false);
    }
  };

  const handleSaveAbout = async () => {
    if (saving) return;

    if (!headline.trim() || !description.trim()) {
      showNotice("error", "Headline dan deskripsi bio wajib diisi.");
      return;
    }

    setSaving(true);

    try {
      await saveAbout({
        headline: headline.trim(),
        description: description.trim(),
        banner_url: bannerUrl.trim(),
      });

      showNotice("success", "Profil berhasil diperbarui.");
    } catch (error) {
      showNotice("error", `Gagal menyimpan profil: ${getErrorMessage(error)}`);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSocial = async () => {
    if (saving) return;

    if (!newSocialTitle.trim() || !newSocialUrl.trim()) {
      showNotice("error", "Nama dan link media sosial wajib diisi.");
      return;
    }

    const normalizedUrl = normalizeExternalUrl(newSocialUrl);

    if (!isValidExternalUrl(normalizedUrl)) {
      showNotice("error", "Link media sosial harus berupa URL yang valid.");
      return;
    }

    const payload = {
      title: newSocialTitle.trim(),
      url: normalizedUrl,
    };

    await saveAdminEntity({
      editingId: editingSocialId,
      update: (id) => updateSocial(id, payload),
      create: () => createSocial(payload),
      setItems: setSocials,
      resetForm: resetSocialForm,
      updatedMessage: "Link sosial berhasil diperbarui.",
      createdMessage: "Link sosial berhasil ditambahkan.",
      errorPrefix: "Gagal menyimpan link sosial",
    });
  };

  const handleEditSocial = (social: SocialLink) => {
    setEditingSocialId(social.id);
    setNewSocialTitle(social.title || "");
    setNewSocialUrl(social.url || "");
    setNotice(null);
  };

  const handleSavePortfolio = async () => {
    if (saving) return;

    if (!pTitle.trim() || !pDriveId.trim()) {
      showNotice("error", "Judul dan ID media galeri wajib diisi.");
      return;
    }

    const parsedSortOrder = parseSortOrder(pSortOrder, "galeri");

    if (parsedSortOrder === null) return;

    const payload = {
      title: pTitle.trim(),
      description: pDesc.trim(),
      tags: pTags.trim(),
      media_url: pDriveId.trim(),
      media_type: pMediaType,
      sort_order: parsedSortOrder,
      is_featured: pIsFeatured,
    };

    setSaving(true);

    try {
      if (editingPortfolioId !== null) {
        const { item: updatedPortfolio, missingFeaturedColumn } =
          await updatePortfolio(editingPortfolioId, payload);

        setPortfolios((current) =>
          sortPortfoliosByOrder(
            current.map((portfolio) =>
              portfolio.id === updatedPortfolio.id
                ? updatedPortfolio
                : portfolio,
            ),
          ),
        );
        resetPortfolioForm();
        showNotice(
          "success",
          missingFeaturedColumn
            ? "Item galeri diperbarui (jalankan SQL kolom is_featured di Supabase agar sakelar Beranda tersimpan)."
            : "Item galeri berhasil diperbarui.",
        );
        return;
      }

      const { item: newPortfolio, missingFeaturedColumn } =
        await createPortfolio(payload);

      setPortfolios((current) =>
        sortPortfoliosByOrder([...current, newPortfolio]),
      );
      resetPortfolioForm();
      showNotice(
        "success",
        missingFeaturedColumn
          ? "Item galeri ditambahkan (jalankan SQL kolom is_featured di Supabase agar sakelar Beranda tersimpan)."
          : "Item galeri berhasil ditambahkan.",
      );
    } catch (error) {
      showNotice("error", `Gagal menyimpan item galeri: ${getErrorMessage(error)}`);
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePortfolioFeatured = async (portfolio: PortfolioItem) => {
    if (saving) return;

    const nextState = !portfolio.is_featured;
    setSaving(true);

    try {
      const updated = await setPortfolioFeatured(portfolio.id, nextState);
      setPortfolios((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      if (editingPortfolioId === portfolio.id) {
        setPIsFeatured(Boolean(updated.is_featured));
      }
      showNotice(
        "success",
        nextState
          ? `"${portfolio.title || "Item"}" ditandai tampil di Beranda.`
          : `"${portfolio.title || "Item"}" dilepas dari perwakilan Beranda.`,
      );
    } catch (error) {
      showNotice("error", getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleEditPortfolio = (portfolio: PortfolioItem) => {
    setEditingPortfolioId(portfolio.id);
    setPTitle(portfolio.title || "");
    setPDesc(portfolio.description || "");
    setPTags(portfolio.tags || "");
    setPDriveId(portfolio.media_url || "");
    setPSortOrder(String(portfolio.sort_order ?? 100));
    setPMediaType(portfolio.media_type === "video" ? "video" : "image");
    setPIsFeatured(Boolean(portfolio.is_featured));
    setNotice(null);
  };

  const handleSaveService = async () => {
    if (saving) return;

    if (!sTitle.trim() || !sTargetUrl.trim()) {
      showNotice("error", "Nama produk/layanan dan link target wajib diisi.");
      return;
    }

    const parsedSortOrder = parseSortOrder(sSortOrder, "produk");

    if (parsedSortOrder === null) return;

    const normalizedUrl = normalizeExternalUrl(sTargetUrl);

    if (!isValidExternalUrl(normalizedUrl)) {
      showNotice("error", "Link target produk harus berupa URL yang valid.");
      return;
    }

    const payload = {
      title: sTitle.trim(),
      description: sDescription.trim(),
      image_url: sDriveId.trim(),
      target_url: normalizedUrl,
      sort_order: parsedSortOrder,
    };

    await saveAdminEntity({
      editingId: editingServiceId,
      update: (id) => updateService(id, payload),
      create: () => createService(payload),
      setItems: setServices,
      sortItems: sortServicesByOrder,
      resetForm: resetServiceForm,
      updatedMessage: "Produk berhasil diperbarui.",
      createdMessage: "Produk berhasil ditambahkan.",
      errorPrefix: "Gagal menyimpan produk",
    });
  };

  const handleEditService = (service: ServiceItem) => {
    setEditingServiceId(service.id);
    setSTitle(service.title || "");
    setSDescription(service.description || "");
    setSDriveId(service.image_url || "");
    setSSortOrder(String(service.sort_order ?? 100));
    setSTargetUrl(service.target_url || "");
    setNotice(null);
  };

  const handleSaveHighlight = async () => {
    if (saving) return;

    if (!hTitle.trim()) {
      showNotice("error", "Judul track record wajib diisi.");
      return;
    }

    const parsedSortOrder = parseSortOrder(hSortOrder, "track record");

    if (parsedSortOrder === null) return;

    const isSkill = hCategory === "skill";
    const payload = {
      category: hCategory,
      period: isSkill ? "" : hPeriod.trim(),
      title: hTitle.trim(),
      description: isSkill ? "" : hDescription.trim(),
      image_url: isSkill ? "" : hImageUrl.trim(),
      sort_order: parsedSortOrder,
    };

    await saveAdminEntity({
      editingId: editingHighlightId,
      update: (id) => updateProfileHighlight(id, payload),
      create: () => createProfileHighlight(payload),
      setItems: setHighlights,
      sortItems: sortHighlightsByOrder,
      resetForm: resetHighlightForm,
      updatedMessage: "Track record berhasil diperbarui.",
      createdMessage: "Track record berhasil ditambahkan.",
      errorPrefix: "Gagal menyimpan track record",
    });
  };

  const handleEditHighlight = (highlight: ProfileHighlight) => {
    setEditingHighlightId(highlight.id);
    setHCategory(highlight.category);
    setHPeriod(highlight.period || "");
    setHTitle(highlight.title || "");
    setHDescription(highlight.description || "");
    setHImageUrl(highlight.image_url || "");
    setHSortOrder(String(highlight.sort_order ?? 100));
    setNotice(null);
  };

  const runOptimisticReorder = async <T extends SortableRecord>({
    table,
    label,
    sourceItems,
    activeId,
    overId,
    currentItems,
    setItems,
    editingId,
    currentSortOrder,
    setSortOrder,
    mergeReordered,
  }: {
    table: SortableTable;
    label: string;
    sourceItems: T[];
    activeId: number;
    overId: number;
    currentItems: T[];
    setItems: Dispatch<SetStateAction<T[]>>;
    editingId: number | null;
    currentSortOrder: string;
    setSortOrder: Dispatch<SetStateAction<string>>;
    mergeReordered?: (reordered: T[]) => T[];
  }) => {
    if (saving) return;

    const result = reorderByIds(sourceItems, activeId, overId);
    if (!result) return;

    const nextItems = mergeReordered
      ? mergeReordered(result.reordered)
      : result.reordered;
    setItems(nextItems);

    if (editingId !== null) {
      const updated = result.reordered.find((item) => item.id === editingId);
      if (updated && updated.sort_order !== null) {
        setSortOrder(String(updated.sort_order));
      }
    }

    setSaving(true);
    try {
      await updateAdminSortOrders(table, result.patches);
      showNotice("success", `Urutan ${label} berhasil diperbarui.`);
    } catch (error) {
      setItems(currentItems);
      if (editingId !== null) {
        setSortOrder(currentSortOrder);
      }
      showNotice(
        "error",
        `Gagal memperbarui urutan ${label}: ${getErrorMessage(error)}`,
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReorderPortfolios = (activeId: number, overId: number) =>
    runOptimisticReorder({
      table: "portfolio",
      label: "galeri",
      sourceItems: portfolios,
      activeId,
      overId,
      currentItems: portfolios,
      setItems: setPortfolios,
      editingId: editingPortfolioId,
      currentSortOrder: pSortOrder,
      setSortOrder: setPSortOrder,
    });

  const handleReorderServices = (activeId: number, overId: number) =>
    runOptimisticReorder({
      table: "services",
      label: "produk",
      sourceItems: services,
      activeId,
      overId,
      currentItems: services,
      setItems: setServices,
      editingId: editingServiceId,
      currentSortOrder: sSortOrder,
      setSortOrder: setSSortOrder,
    });

  const handleReorderHighlights = (
    category: ProfileHighlightCategory,
    activeId: number,
    overId: number,
  ) =>
    runOptimisticReorder({
      table: "profile_highlights",
      label: "track record",
      sourceItems: sortByOrder(
        highlights.filter((item) => item.category === category),
      ),
      activeId,
      overId,
      currentItems: highlights,
      setItems: setHighlights,
      editingId: editingHighlightId,
      currentSortOrder: hSortOrder,
      setSortOrder: setHSortOrder,
      mergeReordered: (reordered) =>
        sortHighlightsByOrder([
          ...highlights.filter((item) => item.category !== category),
          ...reordered,
        ]),
    });

  const deleteItem = async <T extends ItemWithId>(
    table: EditableTable,
    id: number,
    setState: Dispatch<SetStateAction<T[]>>,
    itemLabel: string,
    onDeleted?: () => void,
  ) => {
    if (saving) return;

    const confirmed = confirm(
      `Hapus "${itemLabel}"? Tindakan ini tidak bisa dibatalkan dari dashboard.`,
    );

    if (!confirmed) return;

    setSaving(true);

    try {
      await deleteAdminItem(table, id);

      setState((current) => current.filter((item) => item.id !== id));
      onDeleted?.();
      showNotice("success", `"${itemLabel}" berhasil dihapus.`);
    } catch (error) {
      showNotice("error", `Gagal menghapus data: ${getErrorMessage(error)}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <AdminLoadingScreen />;
  }

  return (
    <div className="relative min-h-screen bg-[#0b0d0e] text-white/80 font-body">
      <div className="fixed inset-0 z-0">
        <StitchDotCanvas spacing={28} dotSize={1.1} />
        <AmbientAuroraOrb
          variant="blue"
          size="md"
          className="top-10 right-20 opacity-20"
          duration={24}
        />
        <AmbientAuroraOrb
          variant="violet"
          size="sm"
          className="bottom-20 left-10 opacity-20"
          duration={20}
        />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Compact Apple-Liquid-Glass Top Console Navigation */}
        <AdminSidebar
          activeTab={activeTab}
          focusRing={focusRing}
          menuItems={menuItems}
          onChangeTab={changeTab}
          onSignOut={handleSignOut}
        />

        <main
          className="flex-1 w-full max-w-6xl mx-auto px-4 pt-3 pb-10 sm:px-6 lg:px-8"
          aria-busy={saving}
        >
          <AdminNotice
            focusRing={focusRing}
            notice={notice}
            onClose={() => setNotice(null)}
          />

          {activeTab === "about" && (
            <AboutPanel
              bannerUrl={bannerUrl}
              description={description}
              focusRing={focusRing}
              headline={headline}
              saving={saving}
              setBannerUrl={setBannerUrl}
              setDescription={setDescription}
              setHeadline={setHeadline}
              onSave={handleSaveAbout}
            />
          )}

          {activeTab === "socials" && (
            <SocialsPanel
              editingSocialId={editingSocialId}
              focusRing={focusRing}
              newSocialTitle={newSocialTitle}
              newSocialUrl={newSocialUrl}
              saving={saving}
              socials={socials}
              setNewSocialTitle={setNewSocialTitle}
              setNewSocialUrl={setNewSocialUrl}
              onCancelEdit={resetSocialForm}
              onDeleteSocial={(social) => {
                void deleteItem<SocialLink>(
                  "social_links",
                  social.id,
                  setSocials,
                  social.title || "link sosial ini",
                  editingSocialId === social.id ? resetSocialForm : undefined,
                );
              }}
              onEditSocial={handleEditSocial}
              onSaveSocial={handleSaveSocial}
            />
          )}

          {activeTab === "track_record" && (
            <TrackRecordPanel
              editingHighlightId={editingHighlightId}
              focusRing={focusRing}
              hCategory={hCategory}
              hDescription={hDescription}
              hImageUrl={hImageUrl}
              highlights={highlights}
              hPeriod={hPeriod}
              hSortOrder={hSortOrder}
              hTitle={hTitle}
              saving={saving}
              setHCategory={setHCategory}
              setHDescription={setHDescription}
              setHImageUrl={setHImageUrl}
              setHPeriod={setHPeriod}
              setHSortOrder={setHSortOrder}
              setHTitle={setHTitle}
              onCancelEdit={resetHighlightForm}
              onDeleteHighlight={(highlight) => {
                void deleteItem<ProfileHighlight>(
                  "profile_highlights",
                  highlight.id,
                  setHighlights,
                  highlight.title || "track record ini",
                  editingHighlightId === highlight.id
                    ? resetHighlightForm
                    : undefined,
                );
              }}
              onEditHighlight={handleEditHighlight}
              onReorderHighlights={(category, activeId, overId) => {
                void handleReorderHighlights(category, activeId, overId);
              }}
              onSaveHighlight={handleSaveHighlight}
            />
          )}

          {activeTab === "portfolio" && (
            <PortfolioPanel
              editingPortfolioId={editingPortfolioId}
              focusRing={focusRing}
              pDesc={pDesc}
              pDriveId={pDriveId}
              pIsFeatured={pIsFeatured}
              pMediaType={pMediaType}
              portfolios={portfolios}
              pSortOrder={pSortOrder}
              pTags={pTags}
              pTitle={pTitle}
              saving={saving}
              setPDesc={setPDesc}
              setPDriveId={setPDriveId}
              setPIsFeatured={setPIsFeatured}
              setPMediaType={setPMediaType}
              setPSortOrder={setPSortOrder}
              setPTags={setPTags}
              setPTitle={setPTitle}
              onCancelEdit={resetPortfolioForm}
              onDeletePortfolio={(portfolio) => {
                void deleteItem<PortfolioItem>(
                  "portfolio",
                  portfolio.id,
                  setPortfolios,
                  portfolio.title || "item galeri ini",
                  editingPortfolioId === portfolio.id
                    ? resetPortfolioForm
                    : undefined,
                );
              }}
              onEditPortfolio={handleEditPortfolio}
              onReorderPortfolios={(activeId, overId) => {
                void handleReorderPortfolios(activeId, overId);
              }}
              onSavePortfolio={handleSavePortfolio}
              onToggleFeatured={(portfolio) => {
                void handleTogglePortfolioFeatured(portfolio);
              }}
            />
          )}

          {activeTab === "services" && (
            <ServicesPanel
              editingServiceId={editingServiceId}
              focusRing={focusRing}
              saving={saving}
              services={services}
              sDescription={sDescription}
              sDriveId={sDriveId}
              sSortOrder={sSortOrder}
              setSDescription={setSDescription}
              setSDriveId={setSDriveId}
              setSSortOrder={setSSortOrder}
              setSTargetUrl={setSTargetUrl}
              setSTitle={setSTitle}
              sTargetUrl={sTargetUrl}
              sTitle={sTitle}
              onCancelEdit={resetServiceForm}
              onDeleteService={(service) => {
                void deleteItem<ServiceItem>(
                  "services",
                  service.id,
                  setServices,
                  service.title || "produk ini",
                  editingServiceId === service.id ? resetServiceForm : undefined,
                );
              }}
              onEditService={handleEditService}
              onReorderServices={(activeId, overId) => {
                void handleReorderServices(activeId, overId);
              }}
              onSaveService={handleSaveService}
            />
          )}

          {activeTab === "analytics" && (
            <AnalyticsPanel
              analytics={analytics}
              loading={loadingAnalytics}
              portfolios={portfolios}
              services={services}
              focusRing={focusRing}
              onRefresh={() => {
                void loadAnalytics();
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}
