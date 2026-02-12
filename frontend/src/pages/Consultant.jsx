import React, { useEffect, useState } from "react";
import Page from "../components/Page";
import { Card, Button, Badge } from "../components/ui";
import { api } from "../lib/api";
import { toast } from "sonner";

export default function Consultant() {
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const now = new Date();
      const to = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const d = await api(`/api/consultant/schedule?from=${now.toISOString()}&to=${to.toISOString()}`);
      setSchedule(d.appointments || []);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <Page>
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black text-slate-900">Consultant Schedule</h2>
        <Badge>{schedule.length} upcoming</Badge>
      </div>

      <div className="mt-6 grid gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 rounded-2xl bg-slate-200/50 animate-pulse" />)
        ) : schedule.length === 0 ? (
          <Card className="p-6 text-sm text-slate-600">No appointments scheduled in the next 7 days.</Card>
        ) : (
          schedule.map((a) => (
            <Card key={a._id} className="p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm text-slate-500">Customer</div>
                  <div className="text-lg font-black text-slate-900">{a.customerId?.name || "Customer"}</div>
                  <div className="text-sm text-slate-600 mt-1">
                    {new Date(a.startAt).toLocaleString()} → {new Date(a.endAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </div>
                  <div className="mt-2 text-xs text-slate-500">Status: {a.status}</div>
                </div>
                <Button variant="ghost" onClick={load}>Refresh</Button>
              </div>
            </Card>
          ))
        )}
      </div>
    </Page>
  );
}
