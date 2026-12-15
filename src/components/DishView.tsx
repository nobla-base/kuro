"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import OrderPanel from "@/components/OrderPanel";
import ProofStrip from "@/components/ProofStrip";
import { type Listing } from "@/data/listings";
import { getLocalListing, LISTINGS_EVENT } from "@/lib/store";

type Props = {
  slug: string;
  initialListing?: Listing;
};

export default function DishView({ slug, initialListing }: Props) {
  const [listing, setListing] = useState<Listing | null | undefined>(initialListing);

  useEffect(() => {
    if (initialListing) return;
    const sync = () => setListing(getLocalListing(slug) ?? null);
    sync();
    window.addEventListener(LISTINGS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(LISTINGS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [slug, initialListing]);

  if (listing === undefined) {
    return (
      <div className="wrap dish-page">
        <p className="mono">Loading dish…</p>
      </div>
    );
  }

  if (listing === null) {
    return (
      <div className="wrap dish-page">
        <div className="empty-state">
          <p className="empty-state__title">That dish isn&apos;t on the board.</p>
          <p>The kitchen may have taken the listing down, or the link is old.</p>
          <Link href="/buy" className="btn btn--ghost btn--small">
            Back to the board
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap dish-page">
      <Link href="/buy" className="back-link mono">
        ← All dishes
      </Link>

      <div className="dish-grid">
        <div className="dish-main">
          <header className="dish-head">
            <p className="mono kicker">
              {listing.category} · {listing.veg ? "Veg" : "Non-veg"}
              {listing.spice ? ` · ${listing.spice} spice` : ""}
            </p>
            <h1>{listing.dish}</h1>
            <p className="dish-tagline">{listing.tagline}</p>

            <div className="cook-block">
              <span className="cook-avatar" aria-hidden="true">
                {listing.cook.initials}
              </span>
              <div>
                <p className="cook-meta">
                  {listing.cook.name}
                  {listing.cook.verified && <span className="verified">Proof verified</span>}
                </p>
                <p className="mono cook-sub">
                  {listing.cook.area} · cooking since {listing.cook.since} ·{" "}
                  {listing.cook.orders} orders
                </p>
                <p className="cook-bio">{listing.cook.bio}</p>
              </div>
            </div>
          </header>

          <section className="dish-section dish-section--proof" aria-labelledby="proof-title">
            <div className="section-head">
              <div>
                <p className="eyebrow">Unedited proof · {listing.madeOn}</p>
                <h2 id="proof-title">See how it was made</h2>
              </div>
              <p className="section-note">
                {listing.proof.length} time-stamped frames from this batch. Scroll the strip
                to review each one before you order.
              </p>
            </div>
            <ProofStrip items={listing.proof} variant="full" />
          </section>

          {listing.ingredients.length > 0 && (
            <section className="dish-section" aria-labelledby="ingredients-title">
              <p className="eyebrow">What went in</p>
              <h2 id="ingredients-title">Ingredients</h2>
              <ul className="ing-grid">
                {listing.ingredients.map((ingredient) => (
                  <li key={ingredient.name}>
                    <span className="ing-dot" aria-hidden="true" />
                    <div>
                      <strong>{ingredient.name}</strong>
                      {ingredient.note && <span>{ingredient.note}</span>}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {listing.steps.length > 0 && (
            <section className="dish-section" aria-labelledby="steps-title">
              <p className="eyebrow">What the cook did</p>
              <h2 id="steps-title">How it&apos;s made</h2>
              <ol className="steps">
                {listing.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </section>
          )}

          <p className="trust-note">
            A clip shows the kitchen, not every plate that leaves it. The code written on
            your parcel closes that gap for this order.
          </p>
        </div>

        <div className="dish-side">
          <OrderPanel listing={listing} />
        </div>
      </div>
    </div>
  );
}
