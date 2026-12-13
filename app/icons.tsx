// SVG icons: text glyphs like × and ••• never sit dead centre in a button. Paths from the Figma icons.
export const CloseIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const MoreIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
    <circle cx="4.17" cy="10" r="1.67" /><circle cx="10" cy="10" r="1.67" /><circle cx="15.83" cy="10" r="1.67" />
  </svg>
);

export const HeartIcon = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="currentColor" aria-hidden>
    <path d="M7 12.25S2.625 9.567 1.4 6.883C.525 4.9 1.75 2.625 3.967 2.625 5.25 2.625 6.125 3.325 7 4.375c.875-1.05 1.75-1.75 3.033-1.75 2.217 0 3.442 2.275 2.567 4.258C11.375 9.567 7 12.25 7 12.25z" />
  </svg>
);

// Filled, 14px, same weight as HeartIcon: a person (profile) and a door with an arrow out (log out).
export const ProfileIcon = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="currentColor" aria-hidden>
    <circle cx="7" cy="4.4" r="2.6" />
    <path d="M1.75 12.25c0-2.6 2.35-4.4 5.25-4.4s5.25 1.8 5.25 4.4c0 .3-.25.5-.55.5H2.3c-.3 0-.55-.2-.55-.5z" />
  </svg>
);

export const LogOutIcon = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M5.5 1.75H3a1.25 1.25 0 0 0-1.25 1.25v8A1.25 1.25 0 0 0 3 12.25h2.5M9.25 4.5 11.75 7l-2.5 2.5M11.75 7H5.25" />
  </svg>
);

export const CameraIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M1.333 12.667V6c0-.736.597-1.333 1.334-1.333H3c.42 0 .815-.198 1.067-.534l1.48-1.973A.4.4 0 0 1 5.867 2h4.266a.4.4 0 0 1 .32.16l1.48 1.973c.252.336.647.534 1.067.534h.333c.737 0 1.334.597 1.334 1.333v6.667c0 .736-.597 1.333-1.334 1.333H2.667a1.333 1.333 0 0 1-1.334-1.333z" />
    <path d="M8 11.333a2.667 2.667 0 1 0 0-5.333 2.667 2.667 0 0 0 0 5.333z" />
  </svg>
);

// Bottom nav (mobile only, hidden on desktop by CSS).
const Nav = ({ d }: { d: string }) => (
  <svg className="nav-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
export const HomeIcon = () => <Nav d="M4 10.5 12 4l8 6.5V20h-5v-6h-6v6H4z" />;
export const ExploreIcon = () => <Nav d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm3.5 5.5-2 5-5 2 2-5z" />;
export const FeedIcon = () => <Nav d="M4 5h16M4 12h16M4 19h10" />;
