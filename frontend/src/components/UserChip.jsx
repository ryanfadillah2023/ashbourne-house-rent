// Who is logged in: initials, name and role, shown the same way for admin, owner and renter.
// The name is marked translate="no" so browser translation can't turn "Demo Renter" into
// "Penyewa Demo" or move words between the name and the role label.
const ROLE_LABEL = { Admin: "Administrator", Owner: "Property owner", Renter: "Renter" };

const initials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

const UserChip = ({ user }) => (
  <div className="flex items-center gap-2.5">
    <span
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-brand-500/40 bg-brand-500/10 text-xs font-semibold text-brand-400"
      translate="no"
      aria-hidden="true"
    >
      {initials(user.name)}
    </span>
    {/* On phones only the initials show; screen readers still get the name and role. */}
    <span className="sr-only flex-col leading-tight sm:not-sr-only sm:flex">
      <span className="max-w-[12rem] truncate text-sm font-medium text-zinc-100" translate="no" title={user.name}>
        {user.name}
      </span>
      <span className="text-xs text-zinc-400">{ROLE_LABEL[user.type] || user.type}</span>
    </span>
  </div>
);

export default UserChip;
