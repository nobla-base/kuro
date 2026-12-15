"use client";

import { useEffect, useMemo, useState } from "react";
import ListingCard from "@/components/ListingCard";
import {
  CATEGORIES,
  listings as staticListings,
  type Category,
  type Listing,
} from "@/data/listings";
import { getLocalListings, LISTINGS_EVENT } from "@/lib/store";

type Props = {
  showSearch?: boolean;
};

export default function FilterableListings({ showSearch = false }: Props) {
  const [category, setCategory] = useState<"All" | Category>("All");
  const [query, setQuery] = useState("");
  const [localListings, setLocalListings] = useState<Listing[]>([]);

  useEffect(() => {
    const sync = () => setLocalListings(getLocalListings());
    sync();
    window.addEventListener(LISTINGS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(LISTINGS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const allListings = useMemo(
    () => [...localListings, ...staticListings],
    [localListings]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allListings.filter((listing) => {
      if (category !== "All" && listing.category !== category) return false;
      if (!q) return true;
      return [listing.dish, listing.tagline, listing.cook.name, listing.cook.area]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [allListings, category, query]);

  const hasFilters = category !== "All" || query.trim().length > 0;

  function clearFilters() {
    setCategory("All");
    setQuery("");
  }

  return (
    <div>
      <div className="filter-bar">
        <div className="filter-pills" role="group" aria-label="Filter by category">
          {(["All", ...CATEGORIES] as const).map((item) => (
            <button
              key={item}
              type="button"
              className="pill-btn"
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {showSearch && (
          <div className="search-box">
            <label htmlFor="dish-search" className="sr-only">
              Search dishes, cooks or areas
            </label>
            <input
              id="dish-search"
              type="search"
              className="input"
              placeholder="Search dish, cook or area"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
        )}
      </div>

      <p className="mono filter-count" aria-live="polite">
        {visible.length} {visible.length === 1 ? "dish" : "dishes"} on the board
        {localListings.length > 0 ? " · includes your listings" : ""}
      </p>

      {visible.length > 0 ? (
        <div className="listing-grid">
          {visible.map((listing) => (
            <ListingCard key={listing.slug} listing={listing} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <p className="empty-state__title">Nothing in this corner of the board yet.</p>
          <p>
            {allListings.length === 0
              ? "No kitchens have listed a dish yet."
              : "Try another category, clear the search, or check back when the next batch goes live."}
          </p>
          {hasFilters && (
            <button type="button" className="btn btn--ghost btn--small" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
