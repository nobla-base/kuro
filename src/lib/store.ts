import type { Listing } from "@/data/listings";

export const LISTINGS_KEY = "kuro.listings.v1";
export const ORDERS_KEY = "kuro.orders.v1";
export const LISTINGS_EVENT = "kuro:listings-updated";

export type Order = {
  code: string;
  listingSlug: string;
  dish: string;
  cook: string;
  quantity: number;
  total: number;
  name: string;
  phone: string;
  address: string;
  placedAt: string;
};

function read<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function write<T>(key: string, value: T[]): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getLocalListings(): Listing[] {
  return read<Listing>(LISTINGS_KEY);
}

export function saveLocalListing(listing: Listing): boolean {
  const all = getLocalListings().filter((item) => item.slug !== listing.slug);
  const ok = write(LISTINGS_KEY, [listing, ...all]);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(LISTINGS_EVENT));
  }
  return ok;
}

export function removeLocalListing(slug: string): boolean {
  const all = getLocalListings().filter((item) => item.slug !== slug);
  const ok = write(LISTINGS_KEY, all);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(LISTINGS_EVENT));
  }
  return ok;
}

export function getLocalListing(slug: string): Listing | undefined {
  return getLocalListings().find((item) => item.slug === slug);
}

export function getOrders(): Order[] {
  return read<Order>(ORDERS_KEY);
}

export function saveOrder(order: Order): boolean {
  return write(ORDERS_KEY, [order, ...getOrders()].slice(0, 20));
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function makeOrderCode(): string {
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return "K-" + code;
}
