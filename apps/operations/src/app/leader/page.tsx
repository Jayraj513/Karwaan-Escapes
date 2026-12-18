"use client";

import { Camera, CheckSquare, FileText, Receipt, Save } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/DataState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/ToastContext";
import { apiFetch } from "@/lib/api";
import type { BatchItem, PaginatedResponse } from "@/types/operations";

interface LeaderParticipantRow {
  participant_id: number;
  full_name: string;
  phone: string;
  emergency_contact: string;
  booking_reference: string;
  booking_status: string;
  attendance_status: "PENDING" | "PRESENT" | "ABSENT" | "DROPPED";
  attendance_notes: string;
}

interface WorkspacePayload {
  batch: BatchItem;
  participants: LeaderParticipantRow[];
  report: {
    progress_status: string;
    summary: string;
    weather_conditions: string;
    highlights: string;
    issues_or_feedback: string;
  } | null;
  photos: {
    id: number;
    caption: string;
    resolved_url: string;
    uploaded_at: string;
  }[];
}

export default function LeaderPortalPage() {
  const { user } = useAuth();
  const { notify } = useToast();

  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [selectedBatchId, setSelectedBatchId] = useState<number | null>(null);
  const [workspace, setWorkspace] = useState<WorkspacePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [attendanceDraft, setAttendanceDraft] = useState<
    Record<number, { status: string; notes: string }>
  >({});

  const [reportDraft, setReportDraft] = useState({
    progress_status: "IN_PROGRESS",
    summary: "",
    weather_conditions: "",
    highlights: "",
    issues_or_feedback: "",
  });

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoCaption, setPhotoCaption] = useState("");

  const [expenseForm, setExpenseForm] = useState({
    category: "FOOD",
    amount: "",
    expense_date: new Date().toISOString().slice(0, 10),
    description: "",
  });

  const loadBatches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<PaginatedResponse<BatchItem>>("/leader-portal/batches/");
      setBatches(res.results);
      if (res.results[0] && !selectedBatchId) {
        setSelectedBatchId(res.results[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load assigned batches");
    } finally {
      setLoading(false);
    }
  }, [selectedBatchId]);

  const loadWorkspace = useCallback(async (batchId: number) => {
    try {
      const ws = await apiFetch<WorkspacePayload>(`/leader-portal/batches/${batchId}/workspace/`);
      setWorkspace(ws);
      const map: Record<number, { status: string; notes: string }> = {};
      for (const p of ws.participants) {
        map[p.participant_id] = {
          status: p.attendance_status,
          notes: p.attendance_notes || "",
        };
      }
      setAttendanceDraft(map);
      setReportDraft({
        progress_status: ws.report?.progress_status || "IN_PROGRESS",
        summary: ws.report?.summary || "",
        weather_conditions: ws.report?.weather_conditions || "",
        highlights: ws.report?.highlights || "",
        issues_or_feedback: ws.report?.issues_or_feedback || "",
      });
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not load batch workspace", "error");
    }
  }, [notify]);

  useEffect(() => {
    if (!user) return;
    const timer = setTimeout(() => {
      void loadBatches();
    }, 0);
    return () => clearTimeout(timer);
  }, [user, loadBatches]);

  useEffect(() => {
    if (!selectedBatchId) return;
    const timer = setTimeout(() => {
      void loadWorkspace(selectedBatchId);
    }, 0);
    return () => clearTimeout(timer);
  }, [selectedBatchId, loadWorkspace]);

  async function handleSaveAttendance() {
    if (!selectedBatchId) return;
    setSaving(true);
    try {
      const records = Object.entries(attendanceDraft).map(([pid, data]) => ({
        participant_id: Number(pid),
        status: data.status,
        notes: data.notes,
      }));
      await apiFetch(`/leader-portal/batches/${selectedBatchId}/attendance/`, {
        method: "POST",
        body: JSON.stringify({ records }),
      });
      notify("Attendance saved cleanly.", "success");
      loadWorkspace(selectedBatchId);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Attendance save failed", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveReport(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBatchId) return;
    setSaving(true);
    try {
      await apiFetch(`/leader-portal/batches/${selectedBatchId}/report/`, {
        method: "POST",
        body: JSON.stringify(reportDraft),
      });
      notify("Trek progress report submitted.", "success");
      loadWorkspace(selectedBatchId);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Report submission failed", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleUploadPhoto(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBatchId || (!photoFile && !photoUrl.trim())) {
      notify("Choose a photo file or enter a photo URL.", "error");
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      if (photoFile) fd.append("image", photoFile);
      if (photoUrl.trim()) fd.append("image_url", photoUrl.trim());
      fd.append("caption", photoCaption.trim());
      await apiFetch(`/leader-portal/batches/${selectedBatchId}/photos/`, {
        method: "POST",
        body: fd,
        isFormData: true,
      });
      notify("Completion photo uploaded.", "success");
      setPhotoFile(null);
      setPhotoUrl("");
      setPhotoCaption("");
      loadWorkspace(selectedBatchId);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Photo upload failed", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitExpense(e: React.FormEvent) {
    e.preventDefault();
    if (!workspace || !expenseForm.amount) return;
    setSaving(true);
    try {
      await apiFetch("/expenses/", {
        method: "POST",
        body: JSON.stringify({
          trip: workspace.batch.trip,
          batch: workspace.batch.id,
          category: expenseForm.category,
          amount: Number(expenseForm.amount).toFixed(2),
          expense_date: expenseForm.expense_date,
          paid_by: user?.full_name || "Trek Leader",
          description: expenseForm.description.trim(),
        }),
      });
      notify("Expense submitted for Owner/Staff approval.", "success");
      setExpenseForm({
        category: "FOOD",
        amount: "",
        expense_date: new Date().toISOString().slice(0, 10),
        description: "",
      });
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not submit expense", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell
      title="Trek Leader Portal"
      subtitle="Field workspace for assigned batches: attendance roster, trek progress report, photos, and expenses."
    >
      {loading && <LoadingState label="Loading assigned batches…" />}
      {error && <ErrorState message={error} onRetry={loadBatches} />}
      {!loading && !error && batches.length === 0 && (
        <EmptyState
          title="No assigned departures"
          description="You do not have any trek batches assigned yet. Contact Operations to assign a departure."
        />
      )}

      {!loading && !error && batches.length > 0 && (
        <div className="space-y-6">
          {/* Batch selector strip */}
          <div className="flex flex-wrap gap-2 border border-stone/18 bg-surface p-4">
            {batches.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedBatchId(b.id)}
                className={`border px-4 py-2 text-left text-xs transition-colors ${
                  selectedBatchId === b.id
                    ? "border-gold bg-gold/15 text-ivory"
                    : "border-stone/20 bg-charcoal/50 text-stone hover:text-ivory"
                }`}
              >
                <span className="block font-mono font-semibold text-gold">{b.batch_code}</span>
                <span>
                  {b.trip_title} · {b.departure_date}
                </span>
              </button>
            ))}
          </div>

          {workspace && (
            <div className="space-y-6">
              {/* Attendance Roster */}
              <div className="border border-stone/18 bg-surface p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone/15 pb-3">
                  <div className="flex items-center gap-2">
                    <CheckSquare className="h-4 w-4 text-gold" />
                    <h2 className="font-display text-2xl text-ivory">Participant Attendance</h2>
                  </div>
                  <button
                    type="button"
                    disabled={saving || workspace.participants.length === 0}
                    onClick={handleSaveAttendance}
                    className="inline-flex min-h-[38px] items-center gap-1.5 border border-gold bg-gold px-4 py-1.5 text-xs font-semibold text-charcoal uppercase disabled:opacity-50"
                  >
                    <Save className="h-3.5 w-3.5" /> Save Attendance
                  </button>
                </div>

                {workspace.participants.length === 0 ? (
                  <p className="py-6 text-xs text-stone">
                    No individual participant records entered for bookings in this batch yet.
                  </p>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-stone/15 font-mono text-[10px] text-stone uppercase">
                          <th className="py-2 pr-3">Participant</th>
                          <th className="py-2 pr-3">Booking Ref</th>
                          <th className="py-2 pr-3">Phone / Emergency</th>
                          <th className="py-2 pr-3">Status</th>
                          <th className="py-2">Notes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone/10">
                        {workspace.participants.map((p) => {
                          const draft = attendanceDraft[p.participant_id] || {
                            status: p.attendance_status,
                            notes: p.attendance_notes,
                          };
                          return (
                            <tr key={p.participant_id}>
                              <td className="py-2.5 pr-3 font-medium text-ivory">{p.full_name}</td>
                              <td className="py-2.5 pr-3">
                                <span className="font-mono text-gold">{p.booking_reference}</span>
                                <div className="mt-0.5">
                                  <StatusBadge value={p.booking_status} />
                                </div>
                              </td>
                              <td className="py-2.5 pr-3 text-stone">
                                {p.phone}
                                <div className="text-[10px]">
                                  Emerg: {p.emergency_contact || "—"}
                                </div>
                              </td>
                              <td className="py-2.5 pr-3">
                                <select
                                  value={draft.status}
                                  onChange={(e) =>
                                    setAttendanceDraft({
                                      ...attendanceDraft,
                                      [p.participant_id]: { ...draft, status: e.target.value },
                                    })
                                  }
                                  className="min-h-[34px] border border-stone/25 bg-charcoal px-2 text-xs text-ivory"
                                >
                                  <option value="PENDING">Pending</option>
                                  <option value="PRESENT">Present</option>
                                  <option value="ABSENT">Absent</option>
                                  <option value="DROPPED">Dropped Mid-Trek</option>
                                </select>
                              </td>
                              <td className="py-2.5">
                                <input
                                  value={draft.notes}
                                  onChange={(e) =>
                                    setAttendanceDraft({
                                      ...attendanceDraft,
                                      [p.participant_id]: { ...draft, notes: e.target.value },
                                    })
                                  }
                                  placeholder="Check-in note"
                                  className="min-h-[34px] w-full border border-stone/25 bg-charcoal px-2 text-xs text-ivory"
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Trek Report + Leader Expense Submission */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <form
                  onSubmit={handleSaveReport}
                  className="space-y-4 border border-stone/18 bg-surface p-6"
                >
                  <div className="flex items-center gap-2 border-b border-stone/15 pb-3">
                    <FileText className="h-4 w-4 text-gold" />
                    <h2 className="font-display text-2xl text-ivory">
                      Trek Progress &amp; Report
                    </h2>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] text-stone uppercase">
                      Progress Status
                    </label>
                    <select
                      value={reportDraft.progress_status}
                      onChange={(e) =>
                        setReportDraft({ ...reportDraft, progress_status: e.target.value })
                      }
                      className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                    >
                      <option value="PRE_TREK">Pre-Trek Briefing</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="COMPLETED">Completed Safely</option>
                      <option value="INCIDENT_LOGGED">Incident Logged</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] text-stone uppercase">
                      Weather &amp; Trail Conditions
                    </label>
                    <input
                      value={reportDraft.weather_conditions}
                      onChange={(e) =>
                        setReportDraft({ ...reportDraft, weather_conditions: e.target.value })
                      }
                      placeholder="Clear morning mist, light breeze at ridge"
                      className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] text-stone uppercase">
                      Summary *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={reportDraft.summary}
                      onChange={(e) => setReportDraft({ ...reportDraft, summary: e.target.value })}
                      className="mt-1 w-full border border-stone/25 bg-charcoal p-2.5 text-sm text-ivory"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] text-stone uppercase">
                      Issues / Feedback
                    </label>
                    <textarea
                      rows={2}
                      value={reportDraft.issues_or_feedback}
                      onChange={(e) =>
                        setReportDraft({ ...reportDraft, issues_or_feedback: e.target.value })
                      }
                      className="mt-1 w-full border border-stone/25 bg-charcoal p-2.5 text-sm text-ivory"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex min-h-[40px] items-center gap-2 border border-gold bg-gold px-5 text-xs font-semibold text-charcoal uppercase"
                  >
                    <Save className="h-3.5 w-3.5" /> Submit Trek Report
                  </button>
                </form>

                {/* Expense + Photo Upload */}
                <div className="space-y-6">
                  <form
                    onSubmit={handleSubmitExpense}
                    className="space-y-4 border border-stone/18 bg-surface p-6"
                  >
                    <div className="flex items-center gap-2 border-b border-stone/15 pb-3">
                      <Receipt className="h-4 w-4 text-gold" />
                      <h2 className="font-display text-2xl text-ivory">Submit Trek Expense</h2>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <select
                        value={expenseForm.category}
                        onChange={(e) =>
                          setExpenseForm({ ...expenseForm, category: e.target.value })
                        }
                        className="min-h-[40px] border border-stone/25 bg-charcoal px-2.5 text-xs text-ivory"
                      >
                        <option value="FOOD">Food</option>
                        <option value="TRANSPORT">Transport</option>
                        <option value="PERMISSIONS">Permits</option>
                        <option value="MISC">Misc</option>
                      </select>
                      <input
                        type="number"
                        min="1"
                        step="0.01"
                        required
                        value={expenseForm.amount}
                        onChange={(e) =>
                          setExpenseForm({ ...expenseForm, amount: e.target.value })
                        }
                        placeholder="Amount (INR)"
                        className="min-h-[40px] border border-stone/25 bg-charcoal px-3 text-xs text-ivory"
                      />
                      <input
                        type="date"
                        value={expenseForm.expense_date}
                        onChange={(e) =>
                          setExpenseForm({ ...expenseForm, expense_date: e.target.value })
                        }
                        className="min-h-[40px] border border-stone/25 bg-charcoal px-2.5 text-xs text-ivory"
                      />
                    </div>
                    <input
                      value={expenseForm.description}
                      onChange={(e) =>
                        setExpenseForm({ ...expenseForm, description: e.target.value })
                      }
                      placeholder="Expense note (e.g., Base village breakfast)"
                      className="min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-xs text-ivory"
                    />
                    <button
                      type="submit"
                      disabled={saving}
                      className="min-h-[38px] border border-gold/50 bg-forest/70 px-4 text-xs text-gold uppercase hover:bg-forest"
                    >
                      Submit for Approval
                    </button>
                  </form>

                  <form
                    onSubmit={handleUploadPhoto}
                    className="space-y-3 border border-stone/18 bg-surface p-6"
                  >
                    <div className="flex items-center gap-2 border-b border-stone/15 pb-3">
                      <Camera className="h-4 w-4 text-gold" />
                      <h2 className="font-display text-2xl text-ivory">Completion Photos</h2>
                    </div>
                    <input
                      value={photoUrl}
                      onChange={(e) => setPhotoUrl(e.target.value)}
                      placeholder="Photo URL or choose file below"
                      className="min-h-[38px] w-full border border-stone/25 bg-charcoal px-3 text-xs text-ivory"
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                      className="block w-full text-xs text-stone file:mr-3 file:border file:border-stone/30 file:bg-charcoal file:px-3 file:py-1 file:text-xs file:text-ivory"
                    />
                    <input
                      value={photoCaption}
                      onChange={(e) => setPhotoCaption(e.target.value)}
                      placeholder="Caption (e.g., Summit ridge group arrival)"
                      className="min-h-[38px] w-full border border-stone/25 bg-charcoal px-3 text-xs text-ivory"
                    />
                    <button
                      type="submit"
                      disabled={saving}
                      className="min-h-[38px] border border-stone/30 px-4 text-xs text-ivory uppercase hover:border-gold hover:text-gold"
                    >
                      Upload Photo
                    </button>
                    {workspace.photos.length > 0 && (
                      <div className="mt-2 space-y-1 text-xs text-stone">
                        {workspace.photos.map((ph) => (
                          <p key={ph.id} className="truncate">
                            • {ph.caption || ph.resolved_url}
                          </p>
                        ))}
                      </div>
                    )}
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
