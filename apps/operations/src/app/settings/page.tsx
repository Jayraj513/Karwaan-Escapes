"use client";

import { KeyRound, Plus, Save, Shield, UserCog } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { ErrorState, LoadingState } from "@/components/ui/DataState";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/ToastContext";
import { apiFetch } from "@/lib/api";
import type { OpsUser, PaginatedResponse } from "@/types/operations";

interface BusinessSettings {
  id: number;
  company_name: string;
  support_email: string;
  support_phone: string;
  whatsapp_number: string;
  currency: string;
  razorpay_enabled: boolean;
  notifications_enabled: boolean;
  booking_terms_note: string;
}

interface AuditLogEntry {
  id: number;
  actor_email: string;
  action: string;
  model_name: string;
  object_repr: string;
  created_at: string;
}

export default function SettingsPage() {
  const { user } = useAuth();
  const { notify } = useToast();

  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [users, setUsers] = useState<OpsUser[]>([]);
  const [audits, setAudits] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [pwdForm, setPwdForm] = useState({
    current_password: "",
    new_password: "",
  });

  const [createUserOpen, setCreateUserOpen] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    username: "",
    phone: "",
    role: "STAFF",
    password: "",
  });

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      if (user.role === "OWNER") {
        const [sRes, uRes, aRes] = await Promise.all([
          apiFetch<BusinessSettings>("/settings/"),
          apiFetch<PaginatedResponse<OpsUser>>("/users/"),
          apiFetch<PaginatedResponse<AuditLogEntry>>("/audit-logs/"),
        ]);
        setSettings(sRes);
        setUsers(uRes.results);
        setAudits(aRes.results);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load settings");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const updated = await apiFetch<BusinessSettings>("/settings/", {
        method: "PATCH",
        body: JSON.stringify({
          company_name: settings.company_name,
          support_email: settings.support_email,
          support_phone: settings.support_phone,
          whatsapp_number: settings.whatsapp_number,
          booking_terms_note: settings.booking_terms_note,
        }),
      });
      setSettings(updated);
      notify("Business settings saved.", "success");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not save settings", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/auth/change-password/", {
        method: "POST",
        body: JSON.stringify(pwdForm),
      });
      notify("Password updated successfully.", "success");
      setPwdForm({ current_password: "", new_password: "" });
    } catch (err) {
      notify(err instanceof Error ? err.message : "Password change failed", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/users/", {
        method: "POST",
        body: JSON.stringify({
          ...newUserForm,
          username: newUserForm.username.trim() || newUserForm.email.trim(),
        }),
      });
      notify("Team account created.", "success");
      setCreateUserOpen(false);
      setNewUserForm({
        first_name: "",
        last_name: "",
        email: "",
        username: "",
        phone: "",
        role: "STAFF",
        password: "",
      });
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not create user", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(u: OpsUser) {
    try {
      await apiFetch(`/users/${u.id}/`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: !u.is_active }),
      });
      notify(`Updated ${u.full_name}`, "success");
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not update account", "error");
    }
  }

  return (
    <AppShell
      title="Settings & Access Control"
      subtitle="Manage password security, role permissions, business configuration, and financial audit logs."
    >
      {loading && <LoadingState label="Loading settings…" />}
      {error && <ErrorState message={error} onRetry={loadData} />}

      {!loading && !error && (
        <div className="space-y-8">
          {/* Password Update (All roles) */}
          <form
            onSubmit={handleChangePassword}
            className="border border-stone/18 bg-surface p-6"
          >
            <div className="flex items-center gap-2 border-b border-stone/15 pb-3">
              <KeyRound className="h-4 w-4 text-gold" />
              <h2 className="font-display text-2xl text-ivory">Account Security</h2>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              <input
                type="password"
                required
                value={pwdForm.current_password}
                onChange={(e) =>
                  setPwdForm({ ...pwdForm, current_password: e.target.value })
                }
                placeholder="Current password"
                className="min-h-[40px] border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
              <input
                type="password"
                required
                minLength={8}
                value={pwdForm.new_password}
                onChange={(e) =>
                  setPwdForm({ ...pwdForm, new_password: e.target.value })
                }
                placeholder="New password (min 8 characters)"
                className="min-h-[40px] border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
              <button
                type="submit"
                disabled={saving}
                className="min-h-[40px] border border-gold bg-gold px-4 text-xs font-semibold text-charcoal uppercase"
              >
                Update Password
              </button>
            </div>
          </form>

          {/* Owner-Only Modules */}
          {user?.role === "OWNER" && settings && (
            <>
              {/* Business Configuration */}
              <form
                onSubmit={handleSaveSettings}
                className="border border-stone/18 bg-surface p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone/15 pb-3">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-gold" />
                    <h2 className="font-display text-2xl text-ivory">Business Configuration</h2>
                  </div>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex min-h-[38px] items-center gap-1.5 border border-gold bg-gold px-4 text-xs font-semibold text-charcoal uppercase"
                  >
                    <Save className="h-3.5 w-3.5" /> Save Settings
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[10px] text-stone uppercase">
                      Company Name
                    </label>
                    <input
                      value={settings.company_name}
                      onChange={(e) =>
                        setSettings({ ...settings, company_name: e.target.value })
                      }
                      className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] text-stone uppercase">
                      Official Support Email
                    </label>
                    <input
                      type="email"
                      value={settings.support_email}
                      onChange={(e) =>
                        setSettings({ ...settings, support_email: e.target.value })
                      }
                      placeholder="Configure approved email"
                      className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] text-stone uppercase">
                      Support Phone
                    </label>
                    <input
                      value={settings.support_phone}
                      onChange={(e) =>
                        setSettings({ ...settings, support_phone: e.target.value })
                      }
                      placeholder="Configure approved phone"
                      className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] text-stone uppercase">
                      WhatsApp Business Number
                    </label>
                    <input
                      value={settings.whatsapp_number}
                      onChange={(e) =>
                        setSettings({ ...settings, whatsapp_number: e.target.value })
                      }
                      placeholder="Configure when approved"
                      className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block font-mono text-[10px] text-stone uppercase">
                    Booking Terms Note
                  </label>
                  <textarea
                    rows={2}
                    value={settings.booking_terms_note}
                    onChange={(e) =>
                      setSettings({ ...settings, booking_terms_note: e.target.value })
                    }
                    className="mt-1 w-full border border-stone/25 bg-charcoal p-2.5 text-sm text-ivory"
                  />
                </div>

                <div className="mt-4 flex flex-wrap gap-6 border-t border-stone/12 pt-3 text-xs text-stone">
                  <span>
                    Razorpay Live Gateway:{" "}
                    <strong className="text-gold">
                      {settings.razorpay_enabled ? "Enabled" : "Disabled (Manual Payments Active)"}
                    </strong>
                  </span>
                  <span>
                    External WhatsApp/Email Dispatch:{" "}
                    <strong className="text-gold">
                      {settings.notifications_enabled ? "Enabled" : "Disabled (Internal Alerts Only)"}
                    </strong>
                  </span>
                </div>
              </form>

              {/* Team & Roles */}
              <section className="border border-stone/18 bg-surface p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone/15 pb-3">
                  <div className="flex items-center gap-2">
                    <UserCog className="h-4 w-4 text-gold" />
                    <h2 className="font-display text-2xl text-ivory">Team Accounts &amp; Roles</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCreateUserOpen(true)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 border border-gold bg-gold px-4 text-xs font-semibold text-charcoal uppercase"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Team Member
                  </button>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-stone/15 font-mono text-[10px] text-stone uppercase">
                        <th className="py-2 pr-3">Name</th>
                        <th className="py-2 pr-3">Email</th>
                        <th className="py-2 pr-3">Role</th>
                        <th className="py-2 pr-3">Status</th>
                        <th className="py-2 text-right">Access</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone/10">
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td className="py-2.5 pr-3 font-medium text-ivory">{u.full_name}</td>
                          <td className="py-2.5 pr-3 font-mono text-stone">{u.email}</td>
                          <td className="py-2.5 pr-3">
                            <StatusBadge value={u.role} />
                          </td>
                          <td className="py-2.5 pr-3">
                            <span className={u.is_active ? "text-emerald-300" : "text-red-300"}>
                              {u.is_active ? "Active" : "Disabled"}
                            </span>
                          </td>
                          <td className="py-2.5 text-right">
                            {u.id !== user.id && (
                              <button
                                type="button"
                                onClick={() => handleToggleActive(u)}
                                className="border border-stone/25 px-2.5 py-1 text-[11px] text-stone hover:border-gold hover:text-gold"
                              >
                                {u.is_active ? "Disable" : "Enable"}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Audit Trail */}
              <section className="border border-stone/18 bg-surface p-6">
                <h2 className="font-display text-2xl text-ivory">Recent Audit Trail</h2>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-stone/15 font-mono text-[10px] text-stone uppercase">
                        <th className="py-2 pr-3">Time</th>
                        <th className="py-2 pr-3">Actor</th>
                        <th className="py-2 pr-3">Action</th>
                        <th className="py-2 pr-3">Resource</th>
                        <th className="py-2">Record</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone/10">
                      {audits.slice(0, 20).map((a) => (
                        <tr key={a.id}>
                          <td className="py-2 pr-3 font-mono text-[11px] text-stone">
                            {a.created_at.replace("T", " ").slice(0, 16)}
                          </td>
                          <td className="py-2 pr-3 text-ivory">{a.actor_email || "Public/System"}</td>
                          <td className="py-2 pr-3 font-mono text-gold">{a.action}</td>
                          <td className="py-2 pr-3 text-stone">{a.model_name}</td>
                          <td className="py-2 text-ivory">{a.object_repr}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </div>
      )}

      <Modal
        open={createUserOpen}
        onClose={() => setCreateUserOpen(false)}
        title="Add Team Member"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleCreateUser} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              required
              value={newUserForm.first_name}
              onChange={(e) => setNewUserForm({ ...newUserForm, first_name: e.target.value })}
              placeholder="First Name *"
              className="min-h-[40px] border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
            />
            <input
              value={newUserForm.last_name}
              onChange={(e) => setNewUserForm({ ...newUserForm, last_name: e.target.value })}
              placeholder="Last Name"
              className="min-h-[40px] border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
            />
            <input
              type="email"
              required
              value={newUserForm.email}
              onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
              placeholder="Email *"
              className="min-h-[40px] border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
            />
            <select
              value={newUserForm.role}
              onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
              className="min-h-[40px] border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
            >
              <option value="STAFF">Operations Staff</option>
              <option value="LEADER">Trek Leader</option>
              <option value="OWNER">Owner</option>
            </select>
            <input
              value={newUserForm.phone}
              onChange={(e) => setNewUserForm({ ...newUserForm, phone: e.target.value })}
              placeholder="Phone"
              className="min-h-[40px] border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
            />
            <input
              type="password"
              required
              minLength={8}
              value={newUserForm.password}
              onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
              placeholder="Password (min 8 chars) *"
              className="min-h-[40px] border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
            />
          </div>
          <div className="flex justify-end gap-2 border-t border-stone/15 pt-4">
            <button
              type="button"
              onClick={() => setCreateUserOpen(false)}
              className="min-h-[38px] border border-stone/25 px-4 text-xs text-stone uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[38px] border border-gold bg-gold px-4 text-xs font-semibold text-charcoal uppercase"
            >
              Create Account
            </button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
