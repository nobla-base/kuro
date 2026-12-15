import type { ProofItem } from "@/data/listings";

type Props = {
  items: ProofItem[];
  variant?: "full" | "mini";
};

export default function ProofStrip({ items, variant = "full" }: Props) {
  return (
    <div
      className={`proof-strip proof-strip--${variant}`}
      tabIndex={variant === "full" ? 0 : undefined}
      role={variant === "full" ? "region" : undefined}
      aria-label={
        variant === "full"
          ? `Proof frames from today. Scroll sideways to see ${items.length} frames.`
          : undefined
      }
    >
      {items.map((item) => (
        <figure className="proof-frame" key={item.id}>
          <div className={`proof-frame__media ${item.isVideo ? "has-video" : ""}`}>
            {item.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.image}
                alt={item.note}
                loading="lazy"
                style={item.position ? { objectPosition: item.position } : undefined}
              />
            ) : (
              <span className="proof-frame__fallback mono" aria-hidden="true">
                ▶ Video clip
              </span>
            )}
            {variant === "full" && (
              <span className="proof-frame__kind mono">{item.label}</span>
            )}
            {variant === "mini" && (
              <span className="proof-frame__kind mono">{item.label}</span>
            )}
            {item.isVideo && (
              <span className="proof-frame__video mono" aria-hidden="true">
                ▶ 0:48
              </span>
            )}
          </div>
          {variant === "full" && (
            <figcaption>
              <span className="mono proof-frame__meta">
                {item.time} · {item.label}
              </span>
              <p>{item.note}</p>
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}
