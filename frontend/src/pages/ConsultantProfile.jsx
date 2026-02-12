import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import Page from "../components/Page";
import { Card, Button, Input, Label, Badge } from "../components/ui";
import { api } from "../lib/api";
import { getAuth } from "../lib/auth";
import { toast } from "sonner";
import { format } from "date-fns";
import { CalendarClock, Mail, MapPin } from "lucide-react";

const PENDING_KEY = "abs_pending_booking";

export default function ConsultantProfile() {
  const { consultantId } = useParams();
  const [searchParams] = useSearchParams();
  const nav = useNavigate();
  const auth = getAuth();

  const [consultant, setConsultant] = useState(null);
  const [date, setDate] = useState(() => searchParams.get("date") || format(new Date(), "yyyy-MM-dd"));
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    async function loadConsultant() {
      try {
        const d = await api(`/api/public/consultants/${consultantId}`);
        setConsultant(d.consultant);
      } catch (e) {
        toast.error(e.message);
      } finally {
        setLoading(false);
      }
    }
    loadConsultant();
  }, [consultantId]);

  useEffect(() => {
    loadSlots();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [consultantId, date]);

  async function loadSlots() {
    if (!consultantId) return;
    setLoadingSlots(true);
    try {
      const d = await api(`/api/public/consultants/${consultantId}/slots?date=${date}`);
      setSlots(d.slots || []);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoadingSlots(false);
    }
  }

  const pendingReturnPath = useMemo(() => `/consultants/${consultantId}?date=${date}`, [consultantId, date]);

  async function bookSlot(slot) {
    if (!auth?.token) {
      localStorage.setItem(PENDING_KEY, JSON.stringify({ consultantId, startAt: slot.startAt, endAt: slot.endAt, redirectTo: pendingReturnPath }));
      toast.message("Login to finish booking", { description: "We saved your slot selection." });
      nav("/login");
      return;
    }
    if (auth.user?.role !== "customer") {
      toast.error("Only customers can book. Login as a customer.");
      return;
    }

    setBooking(true);
    try {
      await api("/api/appointments", { method: "POST", body: { consultantId, startAt: slot.startAt, endAt: slot.endAt } });
      toast.success("Appointment booked ✅");
      loadSlots();
      nav("/me");
    } catch (e) {
      if (e.status === 409) toast.error("Someone booked it first — pick another slot.");
      else toast.error(e.message);
    } finally {
      setBooking(false);
    }
  }

  return (
    <Page>
      <div className="space-y-6">
        <header className="flex flex-col gap-3">
          {loading ? (
            <div className="h-10 w-56 rounded-xl bg-slate-200/60 animate-pulse" />
          ) : consultant ? (
            <div className="flex flex-wrap items-center gap-3">
              <Badge>Consultant</Badge>
              <h1 className="text-3xl font-black text-slate-900">{consultant.name}</h1>
            </div>
          ) : (
            <div className="text-sm text-red-600">Consultant not found.</div>
          )}
          {consultant && (
            <div className="flex flex-wrap gap-4 text-sm text-slate-600">
              <span className="inline-flex items-center gap-2"><Mail size={14} /> {consultant.email}</span>
              <span className="inline-flex items-center gap-2"><MapPin size={14} /> Timezone: {consultant.timezone || "America/New_York"}</span>
            </div>
          )}
        </header>

        <div className="grid gap-6 lg:grid-cols-[360px_1fr] items-start">
          <Card className="p-6 space-y-4">
            <div>
              <Label>Date</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white/60 p-4 text-sm text-slate-700 space-y-2">
              <div className="flex items-center gap-2 font-semibold text-slate-900"><CalendarClock size={16} /> How booking works</div>
              <ul className="list-disc list-inside space-y-1 text-slate-600 text-sm">
                <li>Slots are generated from consultant availability.</li>
                <li>Breaks and existing bookings are removed automatically.</li>
                <li>You’ll log in only when you click a slot to confirm.</li>
              </ul>
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-slate-900">Available times</div>
                <div className="text-sm text-slate-600">Click a slot to book instantly.</div>
              </div>
              <Button variant="ghost" onClick={loadSlots} disabled={loadingSlots}>
                {loadingSlots ? "Refreshing..." : "Refresh"}
              </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {loadingSlots || loading ? (
                Array.from({ length: 9 }).map((_, i) => <div key={i} className="h-12 rounded-2xl bg-slate-200/50 animate-pulse" />)
              ) : slots.length === 0 ? (
                <div className="text-sm text-slate-600">No slots available for this date.</div>
              ) : (
                slots.map((s) => (
                  <button
                    key={s.startAt}
                    onClick={() => bookSlot(s)}
                    disabled={booking}
                    className="group rounded-2xl border border-slate-200 bg-white/70 px-4 py-3 text-left transition hover:shadow-soft hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60"
                  >
                    <div className="text-sm font-semibold text-slate-900">
                      {new Date(s.startAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </div>
                    <div className="text-xs text-slate-500 group-hover:text-slate-600">
                      {new Date(s.startAt).toLocaleDateString()}
                    </div>
                  </button>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </Page>
  );
}
