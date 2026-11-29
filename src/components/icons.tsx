const base = {
  className: "icon",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export function CheckIcon() {
  return (
    <svg {...base}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

export function ExternalIcon() {
  return (
    <svg {...base}>
      <path d="M14 5h5v5M19 5l-8 8M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4" />
    </svg>
  );
}

export function TodayIcon() {
  return (
    <svg {...base}>
      <rect x="4" y="5" width="16" height="15" rx="2.5" />
      <path d="M4 10h16M9 3v4M15 3v4" />
      <circle cx="12" cy="15" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function RoadmapIcon() {
  return (
    <svg {...base}>
      <path d="M4 6.5l5-2 6 2 5-2v13l-5 2-6-2-5 2z" />
      <path d="M9 4.5v13M15 6.5v13" />
    </svg>
  );
}

export function TracksIcon() {
  return (
    <svg {...base}>
      <path d="M12 4l8 4-8 4-8-4z" />
      <path d="M4 12l8 4 8-4M4 16l8 4 8-4" />
    </svg>
  );
}

export function PlayIcon() {
  return (
    <svg {...base}>
      <rect x="3.5" y="5" width="17" height="14" rx="3" />
      <path d="M10.5 9.5v5l4-2.5z" fill="currentColor" />
    </svg>
  );
}

export function ChevronLeftIcon() {
  return (
    <svg {...base}>
      <path d="M15 5l-7 7 7 7" />
    </svg>
  );
}

export function ChevronRightIcon() {
  return (
    <svg {...base}>
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

/** The streak flame; lit once the streak is at least one day. */
export function Flame({ lit }: { lit: boolean }) {
  return (
    <svg className={`flame${lit ? " is-lit" : ""}`} viewBox="0 0 24 32" aria-hidden="true">
      <path d="M12 1c1.5 5 7 8.5 7 16a7 7 0 0 1-14 0c0-3.5 1.5-5.5 3-7 .2 2.4 1.2 3.8 2.6 4.4C9.8 10 10.8 5 12 1z" />
      <path
        className="flame-core"
        d="M12 15c1 2.6 3.5 4 3.5 7.2a3.5 3.5 0 0 1-7 0c0-2.2 1.3-3.2 2.2-4.2.2 1 .7 1.6 1.3 1.8-.2-1.8 0-3.4 0-4.8z"
      />
    </svg>
  );
}

export function LockIcon() {
  return (
    <svg {...base}>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </svg>
  );
}
