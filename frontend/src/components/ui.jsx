import React from "react";
import clsx from "clsx";

export function Card({ className, ...props }) {
  return <div className={clsx("glass rounded-2xl shadow-soft", className)} {...props} />;
}

export function Button({ className, variant = "primary", ...props }) {
  const base = "rounded-xl px-4 py-2 text-sm font-semibold transition active:scale-[0.98] disabled:opacity-50";
  const styles =
    variant === "primary"
      ? "bg-slate-900 text-white hover:bg-slate-800"
      : variant === "ghost"
      ? "bg-transparent hover:bg-slate-100 text-slate-700"
      : "bg-white hover:bg-slate-50 border border-slate-200 text-slate-800";
  return <button className={clsx(base, styles, className)} {...props} />;
}

export function Input({ className, ...props }) {
  return (
    <input
      className={clsx(
        "w-full rounded-xl border border-slate-200 bg-white/70 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-300",
        className
      )}
      {...props}
    />
  );
}

export function Label({ className, ...props }) {
  return <label className={clsx("text-sm font-medium text-slate-700", className)} {...props} />;
}

export function Badge({ className, ...props }) {
  return (
    <span
      className={clsx("inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700", className)}
      {...props}
    />
  );
}
