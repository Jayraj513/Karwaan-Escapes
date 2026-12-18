"use client";

import { Globe, HelpCircle, ImagePlus, Plus, Save, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { ErrorState, LoadingState } from "@/components/ui/DataState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/ToastContext";
import { apiFetch } from "@/lib/api";
import type { PaginatedResponse } from "@/types/operations";

interface GalleryRecord {
  id: number;
  title: string;
  environment: string;
  image_url: string;
  resolved_url: string;
  alt_text: string;
  aspect: "wide" | "tall" | "square";
  sort_order: number;
  is_published: boolean;
}

interface FaqRecord {
  id: number;
  category: string;
  question: string;
  answer: string;
  sort_order: number;
  is_published: boolean;
}

interface ContentBlock {
  id: number;
  key: string;
  title: string;
  body: string;
  is_published: boolean;
}

export default function CmsPage() {
  const { user } = useAuth();
  const { notify } = useToast();

  const [gallery, setGallery] = useState<GalleryRecord[]>([]);
  const [faqs, setFaqs] = useState<FaqRecord[]>([]);
  const [contentBlocks, setContentBlocks] = useState<ContentBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [galleryForm, setGalleryForm] = useState({
    title: "",
    environment: "Sahyadris",
    image_url: "",
    alt_text: "",
    aspect: "wide",
  });
  const [faqForm, setFaqForm] = useState({
    category: "General",
    question: "",
    answer: "",
  });
  const [contentForm, setContentForm] = useState({
    key: "",
    title: "",
    body: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [gRes, fRes] = await Promise.all([
        apiFetch<PaginatedResponse<GalleryRecord>>("/cms/gallery/"),
        apiFetch<PaginatedResponse<FaqRecord>>("/cms/faqs/"),
      ]);
      setGallery(gRes.results);
      setFaqs(fRes.results);
      if (user?.role === "OWNER") {
        const cRes = await apiFetch<PaginatedResponse<ContentBlock>>("/cms/content/");
        setContentBlocks(cRes.results);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load CMS content");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user || user.role === "LEADER") return;
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [user, loadData]);

  async function handleAddGallery(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch("/cms/gallery/", {
        method: "POST",
        body: JSON.stringify({
          ...galleryForm,
          alt_text: galleryForm.alt_text || galleryForm.title,
          is_published: true,
        }),
      });
      notify("Gallery item added.", "success");
      setGalleryForm({ title: "", environment: "Sahyadris", image_url: "", alt_text: "", aspect: "wide" });
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not add gallery item", "error");
    }
  }

  async function handleToggleGallery(item: GalleryRecord) {
    await apiFetch(`/cms/gallery/${item.id}/`, {
      method: "PATCH",
      body: JSON.stringify({ is_published: !item.is_published }),
    });
    notify("Updated gallery visibility.", "success");
    loadData();
  }

  async function handleDeleteGallery(id: number) {
    await apiFetch(`/cms/gallery/${id}/`, { method: "DELETE" });
    notify("Deleted gallery item.", "info");
    loadData();
  }

  async function handleAddFaq(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch("/cms/faqs/", {
        method: "POST",
        body: JSON.stringify({ ...faqForm, is_published: true }),
      });
      notify("FAQ item published.", "success");
      setFaqForm({ category: "General", question: "", answer: "" });
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not save FAQ", "error");
    }
  }

  async function handleDeleteFaq(id: number) {
    await apiFetch(`/cms/faqs/${id}/`, { method: "DELETE" });
    notify("FAQ removed.", "info");
    loadData();
  }

  async function handleSaveContent(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch("/cms/content/", {
        method: "POST",
        body: JSON.stringify({ ...contentForm, is_published: true }),
      });
      notify("Website content block added.", "success");
      setContentForm({ key: "", title: "", body: "" });
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not create content block", "error");
    }
  }

  return (
    <AppShell
      title="Website Content CMS"
      subtitle="Manage public website gallery items, FAQs, and approved copy without touching website code."
    >
      {loading && <LoadingState label="Loading CMS modules…" />}
      {error && <ErrorState message={error} onRetry={loadData} />}

      {!loading && !error && (
        <div className="space-y-8">
          {/* Gallery Manager */}
          <section className="border border-stone/18 bg-surface p-6">
            <div className="flex items-center gap-2 border-b border-stone/15 pb-3">
              <ImagePlus className="h-4 w-4 text-gold" />
              <h2 className="font-display text-2xl text-ivory">Public Gallery Manager</h2>
            </div>

            <form onSubmit={handleAddGallery} className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-5">
              <input
                required
                value={galleryForm.title}
                onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                placeholder="Image title *"
                className="min-h-[38px] border border-stone/25 bg-charcoal px-3 text-xs text-ivory"
              />
              <input
                value={galleryForm.environment}
                onChange={(e) => setGalleryForm({ ...galleryForm, environment: e.target.value })}
                placeholder="Environment / Region"
                className="min-h-[38px] border border-stone/25 bg-charcoal px-3 text-xs text-ivory"
              />
              <input
                required
                value={galleryForm.image_url}
                onChange={(e) => setGalleryForm({ ...galleryForm, image_url: e.target.value })}
                placeholder="Image URL (/images/... or https://)"
                className="min-h-[38px] border border-stone/25 bg-charcoal px-3 text-xs text-ivory md:col-span-2"
              />
              <button
                type="submit"
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 border border-gold bg-gold px-4 text-xs font-semibold text-charcoal uppercase"
              >
                <Plus className="h-3.5 w-3.5" /> Add Photo
              </button>
            </form>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {gallery.map((g) => (
                <div
                  key={g.id}
                  className="flex flex-col justify-between border border-stone/15 bg-charcoal/60 p-4 text-xs"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium text-ivory">{g.title}</p>
                      <StatusBadge value={g.is_published ? "PUBLISHED" : "DRAFT"} />
                    </div>
                    <p className="mt-1 text-stone">{g.environment}</p>
                    <p className="mt-1 truncate font-mono text-[10px] text-stone/80">
                      {g.resolved_url}
                    </p>
                  </div>
                  <div className="mt-3 flex justify-between border-t border-stone/10 pt-2">
                    <button
                      type="button"
                      onClick={() => handleToggleGallery(g)}
                      className="font-mono text-[11px] text-gold hover:underline"
                    >
                      {g.is_published ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteGallery(g.id)}
                      className="text-red-300 hover:text-red-200"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* FAQ Manager */}
          <section className="border border-stone/18 bg-surface p-6">
            <div className="flex items-center gap-2 border-b border-stone/15 pb-3">
              <HelpCircle className="h-4 w-4 text-gold" />
              <h2 className="font-display text-2xl text-ivory">Public FAQs Manager</h2>
            </div>

            <form onSubmit={handleAddFaq} className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-5">
              <input
                value={faqForm.category}
                onChange={(e) => setFaqForm({ ...faqForm, category: e.target.value })}
                placeholder="Category"
                className="min-h-[38px] border border-stone/25 bg-charcoal px-3 text-xs text-ivory"
              />
              <input
                required
                value={faqForm.question}
                onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
                placeholder="Question *"
                className="min-h-[38px] border border-stone/25 bg-charcoal px-3 text-xs text-ivory md:col-span-2"
              />
              <input
                required
                value={faqForm.answer}
                onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
                placeholder="Answer *"
                className="min-h-[38px] border border-stone/25 bg-charcoal px-3 text-xs text-ivory"
              />
              <button
                type="submit"
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 border border-gold bg-gold px-4 text-xs font-semibold text-charcoal uppercase"
              >
                <Plus className="h-3.5 w-3.5" /> Add FAQ
              </button>
            </form>

            <div className="mt-4 space-y-2.5">
              {faqs.map((faq) => (
                <div
                  key={faq.id}
                  className="flex items-start justify-between gap-4 border border-stone/15 bg-charcoal/50 p-3 text-xs"
                >
                  <div>
                    <span className="font-mono text-[10px] text-gold uppercase">
                      {faq.category}
                    </span>
                    <p className="font-medium text-ivory">{faq.question}</p>
                    <p className="mt-1 text-stone">{faq.answer}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteFaq(faq.id)}
                    className="p-1 text-red-300 hover:text-red-200"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Website Content Blocks (Owner Only) */}
          {user?.role === "OWNER" && (
            <section className="border border-stone/18 bg-surface p-6">
              <div className="flex items-center gap-2 border-b border-stone/15 pb-3">
                <Globe className="h-4 w-4 text-gold" />
                <h2 className="font-display text-2xl text-ivory">
                  Owner Copy Blocks (`/api/v1/public/content/`)
                </h2>
              </div>

              <form onSubmit={handleSaveContent} className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4">
                <input
                  required
                  value={contentForm.key}
                  onChange={(e) => setContentForm({ ...contentForm, key: e.target.value })}
                  placeholder="Key (e.g. hero_tagline)"
                  className="min-h-[38px] border border-stone/25 bg-charcoal px-3 text-xs text-ivory"
                />
                <input
                  value={contentForm.title}
                  onChange={(e) => setContentForm({ ...contentForm, title: e.target.value })}
                  placeholder="Title"
                  className="min-h-[38px] border border-stone/25 bg-charcoal px-3 text-xs text-ivory"
                />
                <input
                  required
                  value={contentForm.body}
                  onChange={(e) => setContentForm({ ...contentForm, body: e.target.value })}
                  placeholder="Copy body"
                  className="min-h-[38px] border border-stone/25 bg-charcoal px-3 text-xs text-ivory"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 border border-gold bg-gold px-4 text-xs font-semibold text-charcoal uppercase"
                >
                  <Save className="h-3.5 w-3.5" /> Save Block
                </button>
              </form>

              <div className="mt-4 space-y-2">
                {contentBlocks.map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-wrap items-center justify-between gap-2 border border-stone/15 bg-charcoal/50 px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-mono text-gold">{b.key}</span> ·{" "}
                      <span className="font-medium text-ivory">{b.title}</span>
                      <p className="text-stone">{b.body}</p>
                    </div>
                    <StatusBadge value={b.is_published ? "PUBLISHED" : "DRAFT"} />
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </AppShell>
  );
}
