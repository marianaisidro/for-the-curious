// Loading state: the "C" of the logo filling in, the way it is written. `text` = the "Loading..." line under it (Figma).
export default function Loader({ text = true, className }: { text?: boolean; className?: string }) {
  return (
    <div className={`loader ${className ?? ""}`} role="status" aria-label="Loading">
      <span className="loader-c" aria-hidden />
      {text && <span className="loader-text" aria-hidden>Loading...</span>}
    </div>
  );
}
