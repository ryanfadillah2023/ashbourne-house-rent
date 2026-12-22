import { useEffect, useId, useRef, useState } from "react";
import { ComputerDesktopIcon, MoonIcon, SunIcon } from "@heroicons/react/24/outline";
import { useTheme } from "../context/ThemeContext";

const MODES = [
  { value: "system", label: "System", icon: ComputerDesktopIcon },
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
];

// Navbar popover: light / dark / system theme and a high-contrast switch.
// Keyboard: Tab into it, arrows move between theme options (native radios), Escape closes.
const DisplayMenu = () => {
  const { mode, setMode, resolved, highContrast, toggleContrast } = useTheme();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const buttonRef = useRef(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const CurrentIcon = resolved === "light" ? SunIcon : MoonIcon;

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label="Display settings"
        title="Display settings"
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-fg/15 text-zinc-300 transition hover:border-fg/30 hover:text-zinc-50"
      >
        <CurrentIcon className="h-5 w-5" aria-hidden="true" />
      </button>

      {open && (
        <div
          id={panelId}
          className="absolute right-0 z-30 mt-2 w-60 rounded-2xl border border-fg/10 bg-zinc-900 p-3 shadow-xl shadow-black/20"
        >
          <fieldset>
            <legend className="mb-2 text-xs font-medium text-zinc-400">Theme</legend>
            <div className="grid grid-cols-3 gap-1.5">
              {MODES.map(({ value, label, icon: Icon }) => {
                const checked = mode === value;
                return (
                  <label
                    key={value}
                    className={`flex cursor-pointer flex-col items-center gap-1 rounded-lg border px-2 py-2 text-xs transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-(--focus-ring) ${
                      checked ? "border-brand-500 bg-brand-500/10 font-semibold text-zinc-50" : "border-fg/10 text-zinc-300 hover:border-fg/25"
                    }`}
                  >
                    <input
                      type="radio"
                      name="theme-mode"
                      value={value}
                      checked={checked}
                      onChange={() => setMode(value)}
                      className="sr-only"
                    />
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    {label}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-3 flex items-center justify-between gap-3 border-t border-fg/10 pt-3">
            <span id={`${panelId}-hc`} className="text-sm text-zinc-200">
              High contrast
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={highContrast}
              aria-labelledby={`${panelId}-hc`}
              onClick={toggleContrast}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition ${
                highContrast ? "border-brand-600 bg-brand-600" : "border-fg/30 bg-fg/10"
              }`}
            >
              <span
                className={`inline-block h-4.5 w-4.5 rounded-full bg-white shadow transition-transform ${
                  highContrast ? "translate-x-5.5" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-zinc-400">
            Status labels always use an icon and a word, so they work without relying on colour.
          </p>
        </div>
      )}
    </div>
  );
};

export default DisplayMenu;
