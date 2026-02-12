import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Page from "../components/Page";
import { Card, Button, Input, Label } from "../components/ui";
import { api } from "../lib/api";
import { setAuth } from "../lib/auth";
import { toast } from "sonner";

const PENDING_KEY = "abs_pending_booking";

export default function Login() {
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });

  async function submit(e) {
    e.preventDefault();
    try {
      setLoading(true);
      const data = await api("/api/auth/login", { method: "POST", body: form });
      setAuth(data);
      toast.success("Welcome back!");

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

      // No pending booking
      nav(data.user.role === "consultant" ? "/consultant" : "/me");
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
          <h2 className="text-xl font-black text-slate-900">Login</h2>
          <p className="text-sm text-slate-600 mt-1">Access your appointments or consultant dashboard.</p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <Label>Email</Label>
              <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@email.com" />
            </div>
            <div>
              <Label>Password</Label>
              <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
            </div>
            <Button disabled={loading} className="w-full">
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <div className="mt-4 text-sm text-slate-600">
            New here? <Link className="font-semibold text-slate-900 hover:underline" to="/register">Create an account</Link>
          </div>
        </Card>
      </div>
    </Page>
  );
}
