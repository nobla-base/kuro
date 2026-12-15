import Link from "next/link";
import ProofStrip from "@/components/ProofStrip";
import { cardProof, formatRs, type Listing } from "@/data/listings";

export default function ListingCard({ listing }: { listing: Listing }) {
  const { slug, dish, tagline, price, unit, portionsLeft, readyAt, cook, category } =
    listing;

  return (
    <article className="listing-card">
      <Link href={`/dish/${slug}`} className="listing-card__media" aria-label={dish}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={listing.image} alt={dish} loading="lazy" />
        <span className="pill mono">Ready by {readyAt}</span>
      </Link>

      <div className="listing-card__body">
        <p className="mono listing-card__kicker">
          {category} · {cook.area}
        </p>
        <div className="listing-card__title-row">
          <h3>
            <Link href={`/dish/${slug}`}>{dish}</Link>
          </h3>
          <p className="listing-card__price">
            {formatRs(price)}
            <span className="mono">{unit}</span>
          </p>
        </div>
        <p className="listing-card__tagline">{tagline}</p>

        <div className="listing-card__proof-label mono">
          Proof from today · {listing.proof.length} frames
        </div>
        <ProofStrip items={cardProof(listing)} variant="mini" />

        <div className="listing-card__foot">
          <span className="mono">
            {cook.name.split(" ")[0]}&apos;s kitchen · {portionsLeft} left
          </span>
          <Link href={`/dish/${slug}`} className="text-link">
            See how it&apos;s made →
          </Link>
        </div>
      </div>
    </article>
  );
}
