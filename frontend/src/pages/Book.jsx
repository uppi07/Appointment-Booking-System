import React, { useEffect, useMemo, useState } from "react";
import Page from "../components/Page";
import { Card, Button, Input, Label, Badge } from "../components/ui";
import { api } from "../lib/api";
import { getAuth } from "../lib/auth";
import { toast } from "sonner";
import { format } from "date-fns";

export default function Book() {
  const auth = getAuth();
  const [consultants, setConsultants] = useState([]);
  const [consultantId, setConsultantId] = useState("");
  const [date, setDate] = useState(() => format(new Date(), "yyyy-MM-dd"));
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    api("/api/public/consultants")
      .then((d) => {
        setConsultants(d.consultants);
        if (d.consultants?.[0]?._id) setConsultantId(d.consultants[0]._id);
      })
      .catch((e) => toast.error(e.message));
  }, []);

  async function loadSlots() {
    if (!consultantId) return;
    setLoadingSlots(true);
    try {
      const d = await api(`/api/public/consultants/${consultantId}/slots?date=${date}`);
      setSlots(d.slots);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoadingSlots(false);
    }
  }

  useEffect(() => {
    loadSlots();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [consultantId, date]);

  const selectedConsultant = useMemo(() => consultants.find(c => c._id === consultantId), [consultants, consultantId]);

  async function bookSlot(slot) {
    if (!auth?.token) {
      toast.error("Login as a customer to book.");
      return;
    }
    if (auth.user?.role !== "customer") {
      toast.error("Only customers can book. Create a customer account to test booking.");
      return;
    }

    setBooking(true);
    try {
      await api("/api/appointments", {
        method: "POST",
        body: {
          consultantId,
          startAt: slot.startAt,
          endAt: slot.endAt
        }
      });
      toast.success("Appointment booked ✅");
      await loadSlots();
    } catch (e) {
      if (e.status === 409) toast.error("Someone booked it first — pick another slot.");
      else toast.error(e.message);
    } finally {
      setBooking(false);
    }
  }

  return (
    <Page>
      <div className="grid gap-6 lg:grid-cols-[420px_1fr] items-start">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-slate-900">Book an appointment</h2>
            <Badge>{slots.length} slots</Badge>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Choose a consultant and time. The system prevents double-bookings automatically.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <Label>Consultant</Label>
              <select
                value={consultantId}
                onChange={(e) => setConsultantId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white/70 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-300"
              >
                {consultants.map((c) => (
                  <option key={c._id} value={c._id}>{c.name} ({c.email})</option>
                ))}
              </select>
            </div>

            <div>
              <Label>Date</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white/60 p-4 text-sm text-slate-700">
              {selectedConsultant ? (
                <>
                  Booking with <b>{selectedConsultant.name}</b>
                  <div className="text-slate-500 text-xs mt-1">Timezone: {selectedConsultant.timezone || "America/New_York"}</div>
                </>
              ) : (
                "Loading consultants..."
              )}
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-slate-900">Available times</div>
              <div className="text-sm text-slate-600">Click a slot to book instantly.</div>
            </div>
            <Button variant="ghost" onClick={loadSlots} disabled={loadingSlots}>
              {loadingSlots ? "Refreshing..." : "Refresh"}
            </Button>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {loadingSlots ? (
              Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="h-12 rounded-2xl bg-slate-200/50 animate-pulse" />
              ))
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
    </Page>
  );
}
