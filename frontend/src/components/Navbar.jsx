import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, LogOut } from "lucide-react";
import { clearAuth, getAuth } from "../lib/auth";

export default function Navbar() {
  const auth = getAuth();
  const nav = useNavigate();

  return (
    <div className="sticky top-0 z-20 border-b border-slate-200/60 bg-white/70 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-semibold text-slate-900">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-900 text-white shadow-soft">
            <CalendarDays size={18} />
          </span>
          <span>BookSmart</span>
        </Link>

        <div className="flex items-center gap-2">
          {(!auth?.token || auth.user?.role !== "consultant") && (
            <Link to="/" className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
              Consultants
            </Link>
          )}

          {!auth?.token ? (
            <>
              <Link to="/login" className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-xl px-3 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 shadow-soft"
              >
                Create account
              </Link>
            </>
          ) : (
            <>
              <Link to="/me" className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                My appointments
              </Link>
              {auth.user?.role === "consultant" && (
                <Link to="/consultant/availability" className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                  Availability
                </Link>
              )}
              <button
                onClick={() => {
                  clearAuth();
                  nav("/");
                }}
                className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 flex items-center gap-2"
              >
                <LogOut size={16} /> Logout
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
