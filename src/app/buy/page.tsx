import type { Metadata } from "next";
import FilterableListings from "@/components/FilterableListings";

export const metadata: Metadata = {
  title: "Buy food — Kuro",
  description:
    "Browse home kitchens cooking near you today. See proof of how each dish was made before you order.",
};

export default function BuyPage() {
  return (
    <div>
      <header className="page-head">
        <div className="wrap">
          <p className="eyebrow">The board</p>
          <h1>Buy food</h1>
          <p className="page-head__lede">
            Home kitchens cooking small batches near you. Filter by craving, watch how each
            dish was made, then reserve a plate with an order code to match on the parcel.
          </p>
        </div>
      </header>

      <section className="section section--tight">
        <div className="wrap">
          <FilterableListings showSearch />
        </div>
      </section>
    </div>
  );
}
