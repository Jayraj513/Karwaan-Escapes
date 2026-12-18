"use client";

import { ArrowLeft, Globe, ImagePlus, Plus, Save, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { ErrorState, LoadingState } from "@/components/ui/DataState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/ToastContext";
import { apiFetch } from "@/lib/api";
import { computeTripDuration, formatTripDateRange, tripDateSchema } from "@/lib/dates";
import type { PaginatedResponse, TripCategory, TripItem } from "@/types/operations";

interface TripImageItem {
  id: number;
  trip: number;
  image_url: string;
  resolved_url: string;
  caption: string;
  alt_text: string;
  is_cover: boolean;
}

export default function TripDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { notify } = useToast();

  const [trip, setTrip] = useState<(TripItem & { images?: TripImageItem[] }) | null>(null);
  const [categories, setCategories] = useState<TripCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Editable lists rendered line-by-line or structured
  const [highlightsText, setHighlightsText] = useState("");
  const [inclusionsText, setInclusionsText] = useState("");
  const [exclusionsText, setExclusionsText] = useState("");
  const [carryText, setCarryText] = useState("");
  const [instructionsText, setInstructionsText] = useState("");
  const [itinerary, setItinerary] = useState<{ day: string; title: string; summary: string }[]>([]);
  const [faqs, setFaqs] = useState<{ question: string; answer: string }[]>([]);

  const [newImageUrl, setNewImageUrl] = useState("");
  const [newImageCaption, setNewImageCaption] = useState("");

  const loadTrip = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [t, cats] = await Promise.all([
        apiFetch<TripItem & { images?: TripImageItem[] }>(`/trips/${id}/`),
        apiFetch<PaginatedResponse<TripCategory>>("/trip-categories/"),
      ]);
      setTrip(t);
      setCategories(cats.results);
      setHighlightsText((t.highlights || []).join("\n"));
      setInclusionsText((t.inclusions || []).join("\n"));
      setExclusionsText((t.exclusions || []).join("\n"));
      setCarryText((t.things_to_carry || []).join("\n"));
      setInstructionsText((t.important_instructions || []).join("\n"));
      setItinerary(t.itinerary || []);
      setFaqs(t.faqs || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load trip");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!user || user.role === "LEADER") return;
    const timer = setTimeout(() => {
      void loadTrip();
    }, 0);
    return () => clearTimeout(timer);
  }, [user, loadTrip]);

  const toLines = (val: string) =>
    val
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!trip) return;
    setFormError(null);
    const dateCheck = tripDateSchema.safeParse({
      start_date: trip.start_date || "",
      end_date: trip.end_date || "",
      booking_open_date: trip.booking_open_date || "",
      booking_close_date: trip.booking_close_date || "",
    });
    if (!dateCheck.success) {
      const msg = dateCheck.error.issues[0]?.message || "Invalid trip dates.";
      setFormError(msg);
      notify(msg, "error");
      return;
    }
    const autoDur = computeTripDuration(trip.start_date, trip.end_date);
    setSaving(true);
    try {
      await apiFetch(`/trips/${trip.id}/`, {
        method: "PATCH",
        body: JSON.stringify({
          title: trip.title,
          slug: trip.slug,
          category: trip.category,
          destination: trip.destination,
          region: trip.region,
          difficulty: trip.difficulty,
          duration_days: autoDur ? autoDur.days : Number(trip.duration_days),
          duration_label: autoDur ? autoDur.label : trip.duration_label,
          start_date: trip.start_date || null,
          end_date: trip.end_date || null,
          booking_open_date: trip.booking_open_date || null,
          booking_close_date: trip.booking_close_date || null,
          price_per_person: Number(trip.price_per_person).toFixed(2),
          default_capacity: Number(trip.default_capacity),
          short_description: trip.short_description,
          long_description: trip.long_description,
          cover_image_url: trip.cover_image_url,
          cancellation_policy: trip.cancellation_policy,
          is_featured: trip.is_featured,
          status: trip.status,
          highlights: toLines(highlightsText),
          inclusions: toLines(inclusionsText),
          exclusions: toLines(exclusionsText),
          things_to_carry: toLines(carryText),
          important_instructions: toLines(instructionsText),
          itinerary,
          faqs,
        }),
      });
      notify("Trip details saved.", "success");
      loadTrip();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save trip", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleAddImage() {
    if (!trip || !newImageUrl.trim()) return;
    try {
      await apiFetch("/trip-images/", {
        method: "POST",
        body: JSON.stringify({
          trip: trip.id,
          image_url: newImageUrl.trim(),
          caption: newImageCaption.trim(),
          alt_text: newImageCaption.trim() || trip.title,
          is_cover: false,
        }),
      });
      setNewImageUrl("");
      setNewImageCaption("");
      notify("Image attached to trip.", "success");
      loadTrip();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not add image", "error");
    }
  }

  async function handleDeleteImage(imageId: number) {
    try {
      await apiFetch(`/trip-images/${imageId}/`, { method: "DELETE" });
      notify("Image removed.", "success");
      loadTrip();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not delete image", "error");
    }
  }

  return (
    <AppShell
      title={trip ? trip.title : "Trip Editor"}
      subtitle={trip ? `${trip.destination} · ${trip.slug}` : "Configure expedition fields & CMS metadata"}
      actions={
        <Link
          href="/trips"
          className="inline-flex min-h-[38px] items-center gap-1.5 border border-stone/25 px-3.5 py-1.5 text-xs text-ivory uppercase hover:border-gold hover:text-gold"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Trips
        </Link>
      }
    >
      {loading && <LoadingState label="Loading trip configuration…" />}
      {error && <ErrorState message={error} onRetry={loadTrip} />}

      {!loading && !error && trip && (
        <form onSubmit={handleSave} noValidate className="space-y-6">
          {formError && (
            <div
              role="alert"
              className="border border-red-400/40 bg-red-950/50 px-4 py-3 text-xs text-red-200"
            >
              {formError}
            </div>
          )}
          {/* Status & Overview */}
          <div className="border border-stone/18 bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone/15 pb-4">
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge value={trip.status} />
                <span className="font-mono text-xs text-stone">ID #{trip.id}</span>
                <span className="border border-stone/20 bg-charcoal px-2.5 py-1 font-mono text-xs text-gold">
                  {formatTripDateRange(trip.start_date, trip.end_date)} · {trip.duration_label}
                </span>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-[40px] items-center gap-2 border border-gold bg-gold px-5 py-2 text-xs font-semibold tracking-wider text-charcoal uppercase hover:bg-[#efd662] disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" /> {saving ? "Saving…" : "Save Changes"}
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">Title</label>
                <input
                  value={trip.title}
                  onChange={(e) => setTrip({ ...trip, title: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">Category</label>
                <select
                  value={String(trip.category)}
                  onChange={(e) => setTrip({ ...trip, category: Number(e.target.value) })}
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={String(c.id)}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">Publish Status</label>
                <select
                  value={trip.status}
                  onChange={(e) =>
                    setTrip({ ...trip, status: e.target.value as TripItem["status"] })
                  }
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
                >
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="UNPUBLISHED">Unpublished</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">Destination</label>
                <input
                  value={trip.destination}
                  onChange={(e) => setTrip({ ...trip, destination: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">Region</label>
                <input
                  value={trip.region}
                  onChange={(e) => setTrip({ ...trip, region: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">Difficulty</label>
                <select
                  value={trip.difficulty}
                  onChange={(e) =>
                    setTrip({ ...trip, difficulty: e.target.value as TripItem["difficulty"] })
                  }
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
                >
                  <option value="EASY">Easy</option>
                  <option value="MODERATE">Moderate</option>
                  <option value="CHALLENGING">Challenging</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">
                  Trip Start Date
                </label>
                <input
                  type="date"
                  value={trip.start_date || ""}
                  onChange={(e) => {
                    const start_date = e.target.value || null;
                    const dur = computeTripDuration(start_date, trip.end_date);
                    setTrip({
                      ...trip,
                      start_date,
                      duration_days: dur ? dur.days : trip.duration_days,
                      duration_label: dur ? dur.label : trip.duration_label,
                    });
                  }}
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">
                  Trip End Date
                </label>
                <input
                  type="date"
                  min={trip.start_date || undefined}
                  value={trip.end_date || ""}
                  onChange={(e) => {
                    const end_date = e.target.value || null;
                    const dur = computeTripDuration(trip.start_date, end_date);
                    setTrip({
                      ...trip,
                      end_date,
                      duration_days: dur ? dur.days : trip.duration_days,
                      duration_label: dur ? dur.label : trip.duration_label,
                    });
                  }}
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">
                  Booking Opening Date (optional)
                </label>
                <input
                  type="date"
                  max={trip.end_date || undefined}
                  value={trip.booking_open_date || ""}
                  onChange={(e) =>
                    setTrip({ ...trip, booking_open_date: e.target.value || null })
                  }
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">
                  Booking Closing Date (optional)
                </label>
                <input
                  type="date"
                  min={trip.booking_open_date || undefined}
                  max={trip.end_date || undefined}
                  value={trip.booking_close_date || ""}
                  onChange={(e) =>
                    setTrip({ ...trip, booking_close_date: e.target.value || null })
                  }
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">
                  Duration Label {computeTripDuration(trip.start_date, trip.end_date) ? "(Auto)" : ""}
                </label>
                <input
                  value={trip.duration_label}
                  onChange={(e) => setTrip({ ...trip, duration_label: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">Price (INR)</label>
                <input
                  type="number"
                  step="0.01"
                  value={trip.price_per_person}
                  onChange={(e) => setTrip({ ...trip, price_per_person: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">Default Capacity</label>
                <input
                  type="number"
                  min="1"
                  value={trip.default_capacity}
                  onChange={(e) =>
                    setTrip({ ...trip, default_capacity: Number(e.target.value) || 1 })
                  }
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">
                  Short Description
                </label>
                <textarea
                  rows={3}
                  value={trip.short_description}
                  onChange={(e) => setTrip({ ...trip, short_description: e.target.value })}
                  className="mt-1 w-full border border-stone/25 bg-charcoal p-3 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">
                  Long Description
                </label>
                <textarea
                  rows={3}
                  value={trip.long_description}
                  onChange={(e) => setTrip({ ...trip, long_description: e.target.value })}
                  className="mt-1 w-full border border-stone/25 bg-charcoal p-3 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">
                  Cover Image URL
                </label>
                <input
                  value={trip.cover_image_url}
                  onChange={(e) => setTrip({ ...trip, cover_image_url: e.target.value })}
                  placeholder="/images/sahyadri-ridge.jpg or https://..."
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2.5 text-sm text-ivory">
                  <input
                    type="checkbox"
                    checked={trip.is_featured}
                    onChange={(e) => setTrip({ ...trip, is_featured: e.target.checked })}
                    className="h-4 w-4 accent-[#E7C943]"
                  />
                  <Globe className="h-4 w-4 text-gold" /> Featured on Public Homepage
                </label>
              </div>
            </div>
          </div>

          {/* Line-based lists */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <LineArea label="Trip Highlights (one per line)" value={highlightsText} onChange={setHighlightsText} />
            <LineArea label="Inclusions (one per line)" value={inclusionsText} onChange={setInclusionsText} />
            <LineArea label="Exclusions (one per line)" value={exclusionsText} onChange={setExclusionsText} />
            <LineArea label="Things to Carry (one per line)" value={carryText} onChange={setCarryText} />
            <LineArea label="Important Instructions (one per line)" value={instructionsText} onChange={setInstructionsText} />
            <div className="border border-stone/18 bg-surface p-5">
              <label className="block font-mono text-[10px] text-stone uppercase">
                Cancellation Policy
              </label>
              <textarea
                rows={5}
                value={trip.cancellation_policy}
                onChange={(e) => setTrip({ ...trip, cancellation_policy: e.target.value })}
                className="mt-2 w-full border border-stone/25 bg-charcoal p-3 text-sm text-ivory focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          {/* Structured Itinerary */}
          <div className="border border-stone/18 bg-surface p-6">
            <div className="flex items-center justify-between border-b border-stone/15 pb-3">
              <h3 className="font-display text-xl text-ivory">Itinerary Schedule</h3>
              <button
                type="button"
                onClick={() =>
                  setItinerary([
                    ...itinerary,
                    { day: `Day ${itinerary.length + 1}`, title: "", summary: "" },
                  ])
                }
                className="inline-flex items-center gap-1 border border-gold/40 px-3 py-1.5 text-xs text-gold hover:bg-gold/10"
              >
                <Plus className="h-3.5 w-3.5" /> Add Day
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {itinerary.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-3 border border-stone/15 bg-charcoal/50 p-3 md:grid-cols-6"
                >
                  <input
                    value={item.day}
                    onChange={(e) => {
                      const next = [...itinerary];
                      next[idx] = { ...item, day: e.target.value };
                      setItinerary(next);
                    }}
                    placeholder="Day 1"
                    className="min-h-[38px] border border-stone/25 bg-charcoal px-2.5 text-xs text-ivory"
                  />
                  <input
                    value={item.title}
                    onChange={(e) => {
                      const next = [...itinerary];
                      next[idx] = { ...item, title: e.target.value };
                      setItinerary(next);
                    }}
                    placeholder="Title"
                    className="min-h-[38px] border border-stone/25 bg-charcoal px-2.5 text-xs text-ivory md:col-span-2"
                  />
                  <input
                    value={item.summary}
                    onChange={(e) => {
                      const next = [...itinerary];
                      next[idx] = { ...item, summary: e.target.value };
                      setItinerary(next);
                    }}
                    placeholder="Schedule details"
                    className="min-h-[38px] border border-stone/25 bg-charcoal px-2.5 text-xs text-ivory md:col-span-2"
                  />
                  <button
                    type="button"
                    onClick={() => setItinerary(itinerary.filter((_, i) => i !== idx))}
                    className="inline-flex items-center justify-center border border-red-400/30 px-2.5 text-xs text-red-300 hover:bg-red-950/50"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Trip FAQs */}
          <div className="border border-stone/18 bg-surface p-6">
            <div className="flex items-center justify-between border-b border-stone/15 pb-3">
              <h3 className="font-display text-xl text-ivory">Trip FAQs</h3>
              <button
                type="button"
                onClick={() => setFaqs([...faqs, { question: "", answer: "" }])}
                className="inline-flex items-center gap-1 border border-gold/40 px-3 py-1.5 text-xs text-gold hover:bg-gold/10"
              >
                <Plus className="h-3.5 w-3.5" /> Add FAQ
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-3 border border-stone/15 bg-charcoal/50 p-3 md:grid-cols-5"
                >
                  <input
                    value={faq.question}
                    onChange={(e) => {
                      const next = [...faqs];
                      next[idx] = { ...faq, question: e.target.value };
                      setFaqs(next);
                    }}
                    placeholder="Question"
                    className="min-h-[38px] border border-stone/25 bg-charcoal px-2.5 text-xs text-ivory md:col-span-2"
                  />
                  <input
                    value={faq.answer}
                    onChange={(e) => {
                      const next = [...faqs];
                      next[idx] = { ...faq, answer: e.target.value };
                      setFaqs(next);
                    }}
                    placeholder="Answer"
                    className="min-h-[38px] border border-stone/25 bg-charcoal px-2.5 text-xs text-ivory md:col-span-2"
                  />
                  <button
                    type="button"
                    onClick={() => setFaqs(faqs.filter((_, i) => i !== idx))}
                    className="inline-flex items-center justify-center border border-red-400/30 px-2.5 text-xs text-red-300"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Trip Images */}
          <div className="border border-stone/18 bg-surface p-6">
            <h3 className="font-display text-xl text-ivory">Trip Image Gallery</h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="Image URL (/images/... or https://...)"
                className="min-h-[40px] border border-stone/25 bg-charcoal px-3 text-xs text-ivory"
              />
              <input
                value={newImageCaption}
                onChange={(e) => setNewImageCaption(e.target.value)}
                placeholder="Caption / Alt description"
                className="min-h-[40px] border border-stone/25 bg-charcoal px-3 text-xs text-ivory"
              />
              <button
                type="button"
                onClick={handleAddImage}
                className="inline-flex min-h-[40px] items-center justify-center gap-2 border border-gold/45 bg-forest/60 px-4 text-xs text-gold uppercase hover:bg-forest"
              >
                <ImagePlus className="h-4 w-4" /> Attach Image
              </button>
            </div>
            {(trip.images || []).length > 0 && (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {(trip.images || []).map((img) => (
                  <div
                    key={img.id}
                    className="flex items-center justify-between gap-2 border border-stone/15 bg-charcoal/60 p-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ivory">{img.caption || img.alt_text}</p>
                      <p className="truncate font-mono text-[10px] text-stone">{img.resolved_url}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteImage(img.id)}
                      className="p-1.5 text-red-300 hover:text-red-200"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </form>
      )}
    </AppShell>
  );
}

function LineArea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div className="border border-stone/18 bg-surface p-5">
      <label className="block font-mono text-[10px] text-stone uppercase">{label}</label>
      <textarea
        rows={5}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full border border-stone/25 bg-charcoal p-3 text-sm text-ivory focus:border-gold focus:outline-none"
      />
    </div>
  );
}
