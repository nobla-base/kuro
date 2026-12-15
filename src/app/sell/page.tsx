import type { Metadata } from "next";
import Link from "next/link";
import SellForm from "@/components/SellForm";

export const metadata: Metadata = {
  title: "Sell food — Kuro",
  description:
    "List a dish from your home or cloud kitchen. Add five proof items — kitchen, ingredients, cooking, finished dish and you — and start taking orders.",
};

export default function SellPage() {
  return (
    <div>
      <header className="page-head">
        <div className="wrap">
          <p className="eyebrow">For cooks</p>
          <h1>Sell your food</h1>
          <p className="page-head__lede">
            Add a dish, attach five proof items from today&apos;s cook, and go live on the
            board. Customers will see your kitchen before they place an order.{" "}
            <Link href="/" className="text-link">
              Back to the shopfront
            </Link>
          </p>
        </div>
      </header>

      <SellForm />
    </div>
  );
}
