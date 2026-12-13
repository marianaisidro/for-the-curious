// Categories and colours come from the Figma variables, in the Figma chip order.
export const CATEGORIES = [
  { id: "art", label: "Art & Culture", color: "var(--art)", hover: "var(--art-hover)" },
  { id: "history", label: "History & Civilization", color: "var(--history)", hover: "var(--history-hover)" },
  { id: "mind", label: "Mind & Body", color: "var(--mind)", hover: "var(--mind-hover)" },
  { id: "science", label: "Science & Space", color: "var(--science)", hover: "var(--science-hover)" },
  { id: "nature", label: "Nature & Wildlife", color: "var(--nature)", hover: "var(--nature-hover)" },
  { id: "world", label: "World & Society", color: "var(--world)", hover: "var(--world-hover)" },
  { id: "tech", label: "Technology & Innovation", color: "var(--tech)", hover: "var(--tech-hover)" },
  { id: "everyday", label: "Everyday Wonders", color: "var(--everyday)", hover: "var(--everyday-hover)" },
] as const;
export type CategoryId = (typeof CATEGORIES)[number]["id"];
// Chip colours as CSS variables, so :hover and pressed can swap them (see .chip in globals.css).
// Pressed = the colour deeper (Figma: Art #f0bdf1 → #e098e2), same rule for every category.
export const chipStyle = (c: { color: string; hover: string }) =>
  ({ "--chip": c.color, "--chip-hover": c.hover, "--chip-on": `oklch(from ${c.color} calc(l - 0.085) calc(c * 1.44) h)` }) as React.CSSProperties;
export const category = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!;
