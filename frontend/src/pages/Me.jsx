import React, { useEffect, useState } from "react";
import Page from "../components/Page";
import { Card, Button, Badge } from "../components/ui";
import { api } from "../lib/api";
import { toast } from "sonner";

export default function Me() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const d = await api("/api/appointments/my");
      setItems(d.appointments || []);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function cancel(id) {
    try {
      await api(`/api/appointments/${id}/cancel`, { method: "POST", body: { reason: "Customer cancelled" } });
      toast.success("Cancelled");
      load();
    } catch (e) {
      toast.error(e.message);
    }
  }

  return (
    <Page>
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black text-slate-900">My Appointments</h2>
        <Badge>{items.length}</Badge>
      </div>

      <div className="mt-6 grid gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 rounded-2xl bg-slate-200/50 animate-pulse" />)
        ) : items.length === 0 ? (
          <Card className="p-6 text-sm text-slate-600">No appointments yet. Go to Book.</Card>
        ) : (
          items.map((a) => (
            <Card key={a._id} className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-sm text-slate-500">With</div>
                  <div className="text-lg font-black text-slate-900">{a.consultantId?.name || "Consultant"}</div>
                  <div className="text-sm text-slate-600 mt-1">
                    {new Date(a.startAt).toLocaleString()} → {new Date(a.endAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </div>
                  <div className="mt-2 text-xs text-slate-500">Status: {a.status}</div>
                </div>

                {a.status === "booked" ? (
                  <Button variant="secondary" onClick={() => cancel(a._id)}>Cancel</Button>
                ) : (
                  <Button variant="ghost" disabled>Cancelled</Button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </Page>
  );
}
