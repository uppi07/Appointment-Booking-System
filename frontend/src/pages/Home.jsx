import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Page from "../components/Page";
import { Card, Badge, Button } from "../components/ui";
import { api } from "../lib/api";
import { toast } from "sonner";
import { CalendarDays, Clock3, Mail, ArrowLeft, ArrowRight } from "lucide-react";

export default function Home() {
  const [consultants, setConsultants] = useState([]);
  const [loading, setLoading] = useState(true);
  const railRef = useRef(null);

  useEffect(() => {
    api("/api/public/consultants")
      .then((d) => setConsultants(d.consultants || []))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  function scrollRail(dir) {
    const rail = railRef.current;
    if (!rail) return;
    const delta = dir === "left" ? -320 : 320;
    rail.scrollBy({ left: delta, behavior: "smooth" });
  }

  return (
    <Page>
      <div className="space-y-8">
        <header className="space-y-4">
          <div className="space-y-4">
            <Badge>Built for real local consultants</Badge>
            <h1 className="text-4xl font-black tracking-tight text-slate-900">A booking link that feels like a real product.</h1>
            <p className="text-slate-600 leading-relaxed max-w-2xl">
              Browse consultants, pick a time, and book. Availability drives everything—no manual slots, no double bookings.
            </p>
            <div className="flex gap-3">
              <Link to="/register">
                <Button>Become a consultant</Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary">Customer login</Button>
              </Link>
            </div>
            <div className="flex gap-3 text-sm text-slate-600 pt-1">
              <span className="inline-flex items-center gap-2"><Clock3 size={16} /> Real-time slots</span>
              <span className="inline-flex items-center gap-2"><CalendarDays size={16} /> No double booking</span>
            </div>
          </div>

        </header>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-slate-900">Consultants</h2>
              <p className="text-sm text-slate-600">Scan the list and schedule instantly.</p>
            </div>
            <Badge>{consultants.length} listed</Badge>
          </div>

          <div className="space-y-3">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-28 rounded-2xl bg-slate-200/60 animate-pulse" />
                ))
              : consultants.length === 0
                ? <Card className="p-6 text-sm text-slate-600">No consultants yet. Register as the first consultant.</Card>
                : consultants.map((c) => <ConsultantCard key={c._id} consultant={c} />)}
          </div>
        </section>
      </div>
    </Page>
  );
}

function ConsultantCard({ consultant }) {
  return (
    <Card className="p-5 flex flex-col gap-3">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <Link to={`/consultants/${consultant._id}`} className="flex items-center gap-3 flex-1">
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-slate-900 text-white shadow-soft font-semibold">
            {consultant.name?.[0]?.toUpperCase() || "C"}
          </div>
          <div className="min-w-0">
            <div className="text-base font-semibold text-slate-900 line-clamp-1">{consultant.name}</div>
            <div className="text-sm text-slate-600 inline-flex items-center gap-2 line-clamp-1">
              <Mail size={14} /> {consultant.email}
            </div>
            <div className="text-xs text-slate-500 mt-1">Timezone: {consultant.timezone || "America/New_York"}</div>
          </div>
        </Link>
        <div className="flex items-center justify-between md:justify-end gap-3 w-full md:w-auto">
          <div className="text-xs text-slate-600 md:text-right">Publicly bookable</div>
          <Link to={`/consultants/${consultant._id}`}>
            <Button className="px-4 py-2 text-sm">Schedule Appointment</Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}
