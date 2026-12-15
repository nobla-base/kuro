export type ProofKind = "kitchen" | "ingredients" | "cooking" | "dish" | "cook";

export type ProofItem = {
  id: string;
  kind: ProofKind;
  label: string;
  time: string;
  image: string;
  note: string;
  isVideo?: boolean;
  position?: string;
};

export type Cook = {
  name: string;
  initials: string;
  area: string;
  since: string;
  bio: string;
  verified: boolean;
  orders: number;
};

export type Ingredient = {
  name: string;
  note?: string;
};

export type Category = "Meals" | "Snacks" | "Breakfast" | "Sweets";

export const CATEGORIES: Category[] = ["Meals", "Snacks", "Breakfast", "Sweets"];

export const PROOF_LABELS: Record<ProofKind, string> = {
  kitchen: "Kitchen space",
  ingredients: "Ingredients",
  cooking: "Cooking",
  dish: "Finished dish",
  cook: "You, the cook",
};

export type Listing = {
  slug: string;
  dish: string;
  tagline: string;
  category: Category;
  price: number;
  unit: string;
  portionsLeft: number;
  totalPortions: number;
  readyAt: string;
  veg: boolean;
  spice?: string;
  image: string;
  cook: Cook;
  proof: ProofItem[];
  ingredients: Ingredient[];
  steps: string[];
  madeOn: string;
};

/** The board starts empty. Listings come from cooks publishing through /sell. */
export const listings: Listing[] = [];

export function getListing(slug: string): Listing | undefined {
  return listings.find((item) => item.slug === slug);
}

/** Pick three proof frames for compact card strips: what went in, cooking, finished dish. */
export function cardProof(listing: Listing): ProofItem[] {
  const wanted: ProofKind[] = ["ingredients", "cooking", "dish"];
  const picked = wanted
    .map((kind) => listing.proof.find((item) => item.kind === kind))
    .filter((item): item is ProofItem => Boolean(item));
  return picked.length ? picked : listing.proof.slice(0, 3);
}

export function formatRs(amount: number): string {
  return "₹" + amount.toLocaleString("en-IN");
}
