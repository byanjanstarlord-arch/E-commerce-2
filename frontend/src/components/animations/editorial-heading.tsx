type Line = string | { text: string; muted: boolean };
export function EditorialHeading({
  lines,
  as: Tag = "h2",
  hero = false,
  className,
}: {
  lines: Line[];
  as?: "h1" | "h2";
  hero?: boolean;
  className?: string;
}) {
  return (
    <Tag
      className={className}
      aria-label={lines.map((line) => (typeof line === "string" ? line : line.text)).join(" ")}
      data-editorial-heading
      data-hero-heading={hero || undefined}
    >
      {lines.map((line, index) => (
        <span className="motion-line" aria-hidden="true" key={index}>
          <span
            className={`motion-line-inner ${typeof line !== "string" && line.muted ? "muted-heading" : ""}`}
          >
            {typeof line === "string" ? line : line.text}
          </span>
        </span>
      ))}
    </Tag>
  );
}
