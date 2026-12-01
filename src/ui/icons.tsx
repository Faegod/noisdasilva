// Ícones lineares mínimos (sem emojis).
export const IconClose = () => (
  <svg viewBox="0 0 16 16" aria-hidden><path d="M2 2l12 12M14 2L2 14" /></svg>
)
export const IconBack = () => (
  <svg viewBox="0 0 16 16" aria-hidden><path d="M10 3L5 8l5 5" /><circle cx="8" cy="8" r="7.2" opacity=".35" /></svg>
)
export const IconMap = () => (
  <svg viewBox="0 0 16 16" aria-hidden>
    <circle cx="8" cy="8" r="6.6" />
    <ellipse cx="8" cy="8" rx="6.6" ry="2.4" opacity=".6" />
    <circle cx="8" cy="8" r="1.1" fill="currentColor" />
  </svg>
)
export const IconSound = ({ muted }: { muted: boolean }) => (
  <svg viewBox="0 0 16 16" aria-hidden>
    {muted ? (
      <path d="M1.5 8h13" opacity=".7" />
    ) : (
      <path d="M1 8c1.2 0 1.2-4 2.4-4s1.2 8 2.4 8 1.2-10 2.4-10 1.2 12 2.4 12 1.2-6 2.4-6 1.2 2 2 2" />
    )}
  </svg>
)
export const IconSpark = () => (
  <svg viewBox="0 0 16 16" aria-hidden><path d="M8 1.5v13M1.5 8h13" opacity=".9" /><path d="M4 4l8 8M12 4l-8 8" opacity=".35" /></svg>
)
export const IconPlay = () => (
  <svg viewBox="0 0 12 12" aria-hidden><path d="M3 1.5v9l7-4.5z" /></svg>
)
export const IconPause = () => (
  <svg viewBox="0 0 12 12" aria-hidden><path d="M3 1.5h2v9H3zM7 1.5h2v9H7z" /></svg>
)
export const IconDrag = () => (
  <svg viewBox="0 0 18 18" aria-hidden><circle cx="9" cy="9" r="2.4" /><path d="M2 9a7 7 0 0 1 14 0" opacity=".5" /><path d="M14 6.5l2 2.5 2-2.5" opacity=".5" /></svg>
)
export const IconPinch = () => (
  <svg viewBox="0 0 18 18" aria-hidden><circle cx="5" cy="13" r="2" /><circle cx="13" cy="5" r="2" /><path d="M7 11l4-4" opacity=".5" /></svg>
)
export const IconTap = () => (
  <svg viewBox="0 0 18 18" aria-hidden><circle cx="9" cy="9" r="1.6" fill="currentColor" /><circle cx="9" cy="9" r="5" opacity=".5" /><circle cx="9" cy="9" r="8" opacity=".2" /></svg>
)
