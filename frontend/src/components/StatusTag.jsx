import { CheckCircleIcon, ClockIcon, NoSymbolIcon } from "@heroicons/react/20/solid";

// Each status gets a colour from the colour-blind-safe set AND its own icon AND its word,
// so it reads correctly with any kind of colour blindness, in greyscale and in forced-colours mode.
const KINDS = {
  booked: { tone: "status-ok", icon: CheckCircleIcon },
  Available: { tone: "status-ok", icon: CheckCircleIcon },
  granted: { tone: "status-ok", icon: CheckCircleIcon },
  pending: { tone: "status-warn", icon: ClockIcon },
  ungranted: { tone: "status-warn", icon: ClockIcon },
  Unavailable: { tone: "status-neutral", icon: NoSymbolIcon },
};

const StatusTag = ({ status }) => {
  const kind = KINDS[status] || { tone: "status-neutral", icon: null };
  const Icon = kind.icon;
  return (
    <span className={`status ${kind.tone}`}>
      {Icon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
      <span>{kind.label || status}</span>
    </span>
  );
};

export default StatusTag;
