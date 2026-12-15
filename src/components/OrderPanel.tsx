"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatRs, type Listing } from "@/data/listings";
import { makeOrderCode, saveOrder, type Order } from "@/lib/store";

type Props = {
  listing: Listing;
};

type VerifyState = "idle" | "ok" | "bad";

export default function OrderPanel({ listing }: Props) {
  const { cook, dish, price, unit, portionsLeft, totalPortions, readyAt } = listing;
  const [quantity, setQuantity] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [order, setOrder] = useState<Order | null>(null);
  const [verifyInput, setVerifyInput] = useState("");
  const [verifyState, setVerifyState] = useState<VerifyState>("idle");

  const firstName = useMemo(() => cook.name.split(" ")[0], [cook.name]);
  const soldOut = portionsLeft <= 0;
  const maxQty = Math.max(1, Math.min(portionsLeft, 20));
  const total = price * quantity;
  const fillPercent = Math.max(
    4,
    Math.min(100, Math.round((portionsLeft / Math.max(1, totalPortions)) * 100))
  );

  function adjustQuantity(delta: number) {
    setQuantity((current) => Math.min(maxQty, Math.max(1, current + delta)));
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (soldOut) return;

    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) nextErrors.name = "Enter the name for this order.";
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 12) {
      nextErrors.phone = "Enter a 10-digit mobile number.";
    }
    if (address.trim().length < 8) {
      nextErrors.address = "Enter a full delivery address so the courier can find you.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const placed: Order = {
      code: makeOrderCode(),
      listingSlug: listing.slug,
      dish,
      cook: cook.name,
      quantity,
      total,
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      placedAt: new Date().toISOString(),
    };
    saveOrder(placed);
    setOrder(placed);
    setVerifyState("idle");
    setVerifyInput("");
  }

  function handleVerify(event: React.FormEvent) {
    event.preventDefault();
    if (!order) return;
    let cleaned = verifyInput.trim().toUpperCase().replace(/\s+/g, "");
    if (!cleaned) return;
    if (!cleaned.startsWith("K-")) cleaned = "K-" + cleaned.replace(/^-/, "");
    setVerifyState(cleaned === order.code ? "ok" : "bad");
  }

  function resetOrder() {
    setOrder(null);
    setQuantity(1);
    setVerifyInput("");
    setVerifyState("idle");
  }

  if (order) {
    return (
      <aside className="order-panel" aria-live="polite">
        <p className="eyebrow">Order placed</p>
        <h2>Write this code on the parcel.</h2>
        <p className="order-panel__small">
          {firstName} writes this code on the package before handover. When it arrives,
          match it with the code below.
        </p>

        <div className="order-code">
          <span className="mono">Order code · {dish}</span>
          <p className="order-code__value">{order.code}</p>
          <span className="mono">
            {order.quantity} × {formatRs(price)} · {formatRs(order.total)} · delivery included
          </span>
        </div>

        <ul className="order-summary">
          <li>
            <span>Name</span>
            <strong>{order.name}</strong>
          </li>
          <li>
            <span>Phone</span>
            <strong>{order.phone}</strong>
          </li>
          <li>
            <span>Deliver to</span>
            <strong className="order-summary__address">{order.address}</strong>
          </li>
          <li>
            <span>Kitchen</span>
            <strong>
              {order.cook} · {listing.cook.area}
            </strong>
          </li>
          <li>
            <span>Ready by</span>
            <strong>{readyAt}</strong>
          </li>
        </ul>

        <form onSubmit={handleVerify} className="verify-block">
          <label className="field-label" htmlFor="verify-code">
            Match the parcel code
          </label>
          <div className="verify-row">
            <input
              id="verify-code"
              className="input"
              placeholder="K-XXXX"
              value={verifyInput}
              onChange={(event) => {
                setVerifyInput(event.target.value);
                setVerifyState("idle");
              }}
              autoComplete="off"
            />
            <button type="submit" className="btn btn--small btn--dark">
              Check
            </button>
          </div>
          {verifyState === "ok" && (
            <p className="verify-result is-ok">
              Match — this parcel came from {firstName}&apos;s kitchen in {listing.cook.area}.
            </p>
          )}
          {verifyState === "bad" && (
            <p className="verify-result is-bad">
              That code doesn&apos;t match this order. Don&apos;t accept the parcel.
            </p>
          )}
        </form>

        <div className="order-panel__actions">
          <button type="button" className="btn btn--ghost btn--small" onClick={resetOrder}>
            Place another order
          </button>
          <Link href="/buy" className="text-link">
            Back to the board
          </Link>
        </div>
      </aside>
    );
  }

  return (
    <aside className="order-panel">
      <p className="eyebrow">From {firstName}&apos;s kitchen</p>
      <h2>Reserve a plate</h2>
      <div className="order-price">
        <span className="order-price__value">{formatRs(price)}</span>
        <span className="mono">{unit}</span>
      </div>

      <ul className="order-meta">
        <li>
          <span>Ready by</span>
          <strong>{readyAt}</strong>
        </li>
        <li>
          <span>Kitchen</span>
          <strong>
            {listing.cook.area}
          </strong>
        </li>
        <li>
          <span>Delivery</span>
          <strong>Included</strong>
        </li>
      </ul>

      <div className="portion-block">
        <div className="portion-block__row">
          <span>Portions left today</span>
          <strong>{portionsLeft}</strong>
        </div>
        <div className="portion-bar" aria-hidden="true">
          <span style={{ width: `${fillPercent}%` }} />
        </div>
      </div>

      {soldOut ? (
        <p className="verify-result is-bad">
          This batch is finished. Check the board for another kitchen cooking now.
        </p>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <div className="qty-row">
            <label htmlFor="order-qty">Quantity</label>
            <div className="qty-control">
              <button
                type="button"
                onClick={() => adjustQuantity(-1)}
                disabled={quantity <= 1}
                aria-label="One fewer portion"
              >
                −
              </button>
              <span aria-live="polite">{quantity}</span>
              <button
                type="button"
                onClick={() => adjustQuantity(1)}
                disabled={quantity >= maxQty}
                aria-label="One more portion"
              >
                +
              </button>
            </div>
          </div>

          <div className="field">
            <label htmlFor="order-name">Your name</label>
            <input
              id="order-name"
              className="input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Lohit Sharma"
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name && <p className="form-error">{errors.name}</p>}
          </div>

          <div className="field">
            <label htmlFor="order-phone">Mobile number</label>
            <input
              id="order-phone"
              className="input"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="98765 43210"
              autoComplete="tel"
              aria-invalid={Boolean(errors.phone)}
            />
            {errors.phone && <p className="form-error">{errors.phone}</p>}
          </div>

          <div className="field">
            <label htmlFor="order-address">Delivery address</label>
            <textarea
              id="order-address"
              className="input"
              rows={3}
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="Flat, building, street, area"
              autoComplete="street-address"
              aria-invalid={Boolean(errors.address)}
            />
            {errors.address && <p className="form-error">{errors.address}</p>}
          </div>

          <button type="submit" className="btn btn--primary btn--block">
            Place order · {formatRs(total)}
          </button>
          <p className="order-panel__small">
            Demo checkout: no payment is taken. You&apos;ll get an order code to match on
            the parcel.
          </p>
        </form>
      )}
    </aside>
  );
}
