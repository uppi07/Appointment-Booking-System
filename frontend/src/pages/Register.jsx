import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Page from "../components/Page";
import { Card, Button, Input, Label } from "../components/ui";
import { api } from "../lib/api";
import { setAuth } from "../lib/auth";
import { toast } from "sonner";

const PENDING_KEY = "abs_pending_booking";

export default function Register() {
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ role: "customer", name: "", email: "", password: "", businessId: "" });

  async function submit(e) {
    e.preventDefault();
    try {
      setLoading(true);
      const payload = { ...form };
      if (payload.role === "consultant" && !payload.businessId.trim()) {
        toast.error("Business ID is required for consultants.");
        setLoading(false);
        return;
      }
      const data = await api("/api/auth/register", { method: "POST", body: payload });
      setAuth(data);
      toast.success("Account created!");

      const pendingRaw = localStorage.getItem(PENDING_KEY);
      if (pendingRaw && data.user.role === "customer") {
        const pending = JSON.parse(pendingRaw);
        try {
          await api("/api/appointments", {
            method: "POST",
            body: { consultantId: pending.consultantId, startAt: pending.startAt, endAt: pending.endAt }
          });
          toast.success("Appointment booked ✅");
          localStorage.removeItem(PENDING_KEY);
          nav("/me");
          return;
        } catch (err) {
          toast.error(err.message || "Could not book that slot");
          localStorage.removeItem(PENDING_KEY);
          nav(pending.redirectTo || "/me");
          return;
        }
      }

      if (pendingRaw && data.user.role !== "customer") {
        localStorage.removeItem(PENDING_KEY);
      }

      nav(form.role === "consultant" ? "/consultant" : "/me");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Page>
      <div className="mx-auto max-w-md">
        <Card className="p-6">
          <h2 className="text-xl font-black text-slate-900">Create account</h2>
          <p className="text-sm text-slate-600 mt-1">Choose customer or consultant to test flows.</p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <Label>Role</Label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: "customer" })}
                  className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                    form.role === "customer" ? "bg-slate-900 text-white border-slate-900" : "bg-white/60 border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  Customer
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: "consultant" })}
                  className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                    form.role === "consultant" ? "bg-slate-900 text-white border-slate-900" : "bg-white/60 border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  Consultant
                </button>
              </div>
            </div>

            <div>
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
            </div>
            <div>
              <Label>Email</Label>
              <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@email.com" />
            </div>
            <div>
              <Label>Password</Label>
              <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Min 6 chars" />
            </div>
            {form.role === "consultant" && (
              <div>
                <Label>Business ID</Label>
                <Input
                  value={form.businessId}
                  onChange={(e) => setForm({ ...form, businessId: e.target.value })}
                  placeholder="Enter business ID or license"
                />
                <p className="text-xs text-slate-500 mt-1">Required for consultant accounts to verify your business.</p>
              </div>
            )}

            <Button disabled={loading} className="w-full">
              {loading ? "Creating..." : "Create account"}
            </Button>
          </form>

          <div className="mt-4 text-sm text-slate-600">
            Already have an account? <Link className="font-semibold text-slate-900 hover:underline" to="/login">Login</Link>
          </div>
        </Card>
      </div>
    </Page>
  );
}
