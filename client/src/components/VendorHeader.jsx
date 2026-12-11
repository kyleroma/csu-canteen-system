import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/client";

const TABS = [
  { to: "/vendor", label: "Orders", end: true },
  { to: "/vendor/menu", label: "Menu & stock" },
  { to: "/vendor/slots", label: "Pickup times" },
];

function StallSwitch() {
  const [isOpen, setIsOpen] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/vendor/stall")
      .then((res) => {
        if (active) setIsOpen(res.data.stall.is_open);
      })
      .catch(() => {
        if (active) setError("Could not load stall status.");
      });
    return () => {
      active = false;
    };
  }, []);

  const toggle = async () => {
    const next = !isOpen;
    if (
      !next &&
      !window.confirm(
        "Close your stall? Students won't be able to order until you open it again.",
      )
    ) {
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = await api.patch("/vendor/stall/status", { is_open: next });
      setIsOpen(res.data.stall.is_open);
    } catch (err) {
      setError(err.response?.data?.message || "Could not update your stall.");
    } finally {
      setSaving(false);
    }
  };

  if (isOpen === null) {
    return error ? (
      <span className="text-xs text-sili-700">{error}</span>
    ) : null;
  }

  return (
    <div className="flex items-center gap-2">
      {error && <span className="text-xs text-sili-700">{error}</span>}
      <button
        type="button"
        onClick={toggle}
        disabled={saving}
        aria-pressed={isOpen}
        title={isOpen ? "Tap to close your stall" : "Tap to open your stall"}
        className={`shrink-0 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold border transition-colors disabled:opacity-60 ${
          isOpen
            ? "bg-dahon-50 border-dahon-100 text-dahon-700 hover:bg-dahon-100"
            : "bg-sili-50 border-sili-100 text-sili-700 hover:bg-sili-100"
        }`}
      >
        <span
          className={`h-2.5 w-2.5 rounded-full ${
            isOpen ? "bg-dahon-600" : "bg-sili-600"
          }`}
        />
        {saving ? "Saving…" : isOpen ? "Open" : "Closed"}
      </button>
    </div>
  );
}

export default function VendorHeader({ stall }) {
  const { logout } = useAuth();

  return (
    <header className="bg-rice-50/95 backdrop-blur border-b border-rice-200 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 pt-3 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="font-display text-xs font-bold text-ube-700">
            CSU Canteen vendor
          </p>
          <p className="font-display text-lg font-extrabold leading-tight text-kape-900 truncate">
            {stall || "Your stall"}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <StallSwitch />
          <button
            type="button"
            onClick={logout}
            className="shrink-0 text-sm text-kape-700 hover:text-kape-900 rounded"
          >
            Sign out
          </button>
        </div>
      </div>

      <nav
        aria-label="Vendor sections"
        className="max-w-6xl mx-auto px-4 mt-1 flex gap-6 overflow-x-auto"
      >
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              `shrink-0 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                isActive
                  ? "border-ube-700 text-ube-700"
                  : "border-transparent text-kape-700 hover:text-kape-900"
              }`
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
