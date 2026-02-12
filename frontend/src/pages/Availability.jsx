import React, { useEffect, useState } from "react";
import Page from "../components/Page";
import { Card, Button, Input, Badge } from "../components/ui";
import { api } from "../lib/api";
import { toast } from "sonner";

const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function Availability() {
  const [weekly, setWeekly] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api("/api/consultant/availability")
      .then((d) => setWeekly(normalize(d.availability?.weekly || [])))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  function normalize(list) {
    const map = new Map(list.map((r) => [r.dayOfWeek, r]));
    return Array.from({ length: 7 }).map((_, dow) => (
      map.get(dow) || { dayOfWeek: dow, startTime: "09:00", endTime: "17:00", slotMinutes: 30, breaks: [] }
    ));
  }

  function update(idx, field, value) {
    setWeekly((w) => w.map((row, i) => (i === idx ? { ...row, [field]: value } : row)));
  }

  function updateBreak(idx, value) {
    setWeekly((w) => w.map((row, i) => (i === idx ? { ...row, breaks: value } : row)));
  }

  async function save() {
    setSaving(true);
    try {
      await api("/api/consultant/availability", {
        method: "PUT",
        body: {
          weekly: weekly.map(({ dayOfWeek, startTime, endTime, slotMinutes, breaks }) => ({
            dayOfWeek,
            startTime,
            endTime,
            slotMinutes: Number(slotMinutes) || 30,
            breaks: (breaks || []).filter((b) => b.startTime && b.endTime)
          }))
        }
      });
      toast.success("Availability saved");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Page>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-slate-900">Availability</h2>
            <p className="text-sm text-slate-600">Define working hours, slot length, and breaks. Slots are generated from this data.</p>
          </div>
          <Badge>Live</Badge>
        </div>

        <Card className="p-4 overflow-x-auto">
          <table className="w-full text-sm min-w-[720px]">
            <thead className="text-left text-slate-500">
              <tr>
                <th className="py-2">Day</th>
                <th className="py-2">Start</th>
                <th className="py-2">End</th>
                <th className="py-2">Slot (mins)</th>
                <th className="py-2">Break start</th>
                <th className="py-2">Break end</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading
                ? Array.from({ length: 7 }).map((_, i) => (
                    <tr key={i} className="h-10"><td colSpan={6} className="bg-slate-200/50 animate-pulse rounded" /></tr>
                  ))
                : weekly.map((row, idx) => (
                    <tr key={row.dayOfWeek} className="align-middle">
                      <td className="py-3 font-semibold text-slate-900">{days[row.dayOfWeek]}</td>
                      <td className="py-2"><Input type="time" value={row.startTime} onChange={(e) => update(idx, "startTime", e.target.value)} /></td>
                      <td className="py-2"><Input type="time" value={row.endTime} onChange={(e) => update(idx, "endTime", e.target.value)} /></td>
                      <td className="py-2 w-24"><Input type="number" min={5} max={240} value={row.slotMinutes} onChange={(e) => update(idx, "slotMinutes", e.target.value)} /></td>
                      <td className="py-2"><Input type="time" value={row.breaks?.[0]?.startTime || ""} onChange={(e) => updateBreak(idx, [{ startTime: e.target.value, endTime: row.breaks?.[0]?.endTime || "" }])} /></td>
                      <td className="py-2"><Input type="time" value={row.breaks?.[0]?.endTime || ""} onChange={(e) => updateBreak(idx, [{ startTime: row.breaks?.[0]?.startTime || "", endTime: e.target.value }])} /></td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </Card>

        <div className="flex gap-3">
          <Button onClick={save} disabled={saving}>{saving ? "Saving..." : "Save availability"}</Button>
          <Button variant="ghost" onClick={() => setWeekly(normalize(weekly))}>Reset defaults</Button>
        </div>
      </div>
    </Page>
  );
}
