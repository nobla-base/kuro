"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function SiteHeader() {
  const pathname = usePathname();
  const onBuy = pathname === "/buy" || pathname?.startsWith("/dish");
  const onSell = pathname === "/sell";

  return (
    <header className="site-header">
      <div className="wrap site-header__inner">
        <Link href="/" className="wordmark" aria-label="Kuro home">
          <span className="wordmark__stamp" aria-hidden="true">K</span>
          <span>Kuro</span>
        </Link>

        <nav className="site-nav" aria-label="Primary">
          <Link href="/buy" className={onBuy ? "is-active" : undefined}>
            Buy food
          </Link>
          <Link href="/sell" className={onSell ? "is-active" : undefined}>
            Sell food
          </Link>
        </nav>
      </div>
    </header>
  );
}
