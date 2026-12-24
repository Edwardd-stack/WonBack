const PATHS = {
	home: <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" />,
	calendar: (
		<>
			<rect x="4" y="5" width="16" height="15" rx="2" />
			<path d="M4 10h16M9 3v4M15 3v4" />
		</>
	),
	won: (
		<>
			<circle cx="12" cy="12" r="9" />
			<path d="M7 9l2.2 6L12 9.5 14.8 15 17 9M7 12h10" />
		</>
	),
	file: <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />,
	bell: <path d="M6 17V11a6 6 0 0112 0v6l1.5 1.5h-15zM10 21h4" />,
	moon: <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" />,
	sun: (
		<>
			<circle cx="12" cy="12" r="4" />
			<path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" />
		</>
	),
	down: <path d="M6 9l6 6 6-6" />,
	left: <path d="M15 5l-7 7 7 7" />,
	right: <path d="M9 5l7 7-7 7" />,
	check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
	external: <path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />,
	same: (
		<>
			<circle cx="12" cy="12" r="9" />
			<path d="M8 10h8M8 14h8" />
		</>
	),
	different: (
		<>
			<circle cx="12" cy="12" r="9" />
			<path d="M8 10h8M8 14h8M14 7l-4 10" />
		</>
	),
	question: (
		<>
			<circle cx="12" cy="12" r="9" />
			<path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8M12 16.8v.1" />
		</>
	),
	info: (
		<>
			<circle cx="12" cy="12" r="9" />
			<path d="M12 11v5M12 7.7v.1" />
		</>
	),
	building: <path d="M5 21V4h9v17M14 9h5v12M3 21h18M8 8h3M8 12h3M8 16h3" />,
	user: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0" />,
	plus: <path d="M12 5v14M5 12h14" />,
	lock: <path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3" />,
	chat: <path d="M4 5h16v11H9l-5 4z" />,
	people: (
		<path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6.5 6.5 0 0 1 3.5 5.5" />
	),
} as const;

export type IconName = keyof typeof PATHS;

/** Decoration only: the words next to it or the label of the button say the same. */
export const Icon = ({ name, size = 22 }: { name: IconName; size?: number }) => (
	<svg
		aria-hidden="true"
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
		strokeLinecap="round"
		strokeLinejoin="round"
		style={{ flex: 'none' }}
	>
		{PATHS[name]}
	</svg>
);
