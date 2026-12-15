import type { Metadata } from "next";
import DishView from "@/components/DishView";
import { getListing, listings } from "@/data/listings";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return listings.map((listing) => ({ slug: listing.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const listing = getListing(decodeURIComponent(slug));
  if (!listing) {
    return { title: "Dish — Kuro" };
  }
  return {
    title: `${listing.dish} — Kuro`,
    description: listing.tagline,
  };
}

export default async function DishPage({ params }: Props) {
  const { slug } = await params;
  const decoded = decodeURIComponent(slug);
  const listing = getListing(decoded);

  return <DishView slug={decoded} initialListing={listing} />;
}
