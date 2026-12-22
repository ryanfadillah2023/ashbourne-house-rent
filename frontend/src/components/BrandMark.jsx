// Ashbourne mark: the letter A drawn as a gable roof with one window under the ridge.
// The crossbar is a wave ("bourne" is an old English word for a stream), a nod to Padang's coast.
// Drawn in currentColor so it follows the theme (brand colour in light, dark and high contrast).
export const BRAND_NAME = "Ashbourne";

export function BrandMark({ className = "h-7 w-7", title }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {/* Roof-shaped A: two legs with flat feet, a window under the ridge, a wave as the crossbar. */}
      <path d="M3 29 16 3l13 26h-4.2L16 11.4 7.2 29z" fill="currentColor" />
      <path d="M10 22.6q3-2.4 6 0t6 0" stroke="currentColor" strokeWidth="2" fill="none" />
      <rect x="14.5" y="15" width="3" height="3" fill="currentColor" />
    </svg>
  );
}

// Mark plus wordmark, used in the navbar.
export function BrandLogo() {
  return (
    <span className="flex items-center gap-2.5">
      <BrandMark className="h-7 w-7 text-brand-500" />
      <span className="text-[15px] font-semibold uppercase tracking-[0.24em] text-zinc-50" translate="no">
        {BRAND_NAME}
      </span>
    </span>
  );
}
