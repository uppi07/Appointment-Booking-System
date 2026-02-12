import React from "react";
import Navbar from "./Navbar";

export default function Layout({ children }) {
  return (
    <div className="min-h-full">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10">
        {children}
      </main>
      <footer className="mx-auto max-w-6xl px-4 pb-10 text-sm text-slate-500">
        <div className="mt-8 border-t border-slate-200/60 pt-6 grid gap-6 md:grid-cols-[2fr_1fr_1fr]">
          <div className="space-y-3">
            <div className="text-base font-semibold text-slate-900">About Us</div>
            <div className="text-slate-600 leading-relaxed">
              We’re building a booking system that feels like a real product—public consultant discovery, availability-driven slots,
              automatic reminders, and a single source of truth that local consultants rely on.
            </div>
            <div className="text-xs text-slate-500">Appointment Booking System • Made for real local consultants</div>
          </div>
          <div className="space-y-2">
            <div className="text-base font-semibold text-slate-900">Product</div>
            <FooterLink to="/">Consultant Directory</FooterLink>
            <FooterLink to="/consultant/availability">Consultant Availability</FooterLink>
            <FooterLink to="/me">My Appointments</FooterLink>
          </div>
          <div className="space-y-2">
            <div className="text-base font-semibold text-slate-900">Account</div>
            <FooterLink to="/login">Login</FooterLink>
            <FooterLink to="/register">Register</FooterLink>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FooterLink({ to, children }) {
  return (
    <a href={to} className="block text-slate-600 hover:text-slate-900">
      {children}
    </a>
  );
}
