import type { Metadata } from "next";
import { Anton, DM_Mono, Instrument_Sans } from "next/font/google";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";

const display = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const body = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const mono = DM_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Kuro — See how it's cooked, then order it",
  description:
    "Kuro is a food delivery market for home and cloud kitchens. Watch the kitchen, the ingredients and the cooking before you order — then match the code on your parcel.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable} ${mono.variable}`}>
        <SiteHeader />
        <main>{children}</main>
        <footer className="site-footer">
          <div className="wrap site-footer__inner">
            <div>
              <p className="wordmark wordmark--small">
                <span className="wordmark__stamp" aria-hidden="true">K</span>
                Kuro
              </p>
              <p className="site-footer__line">
                See how it&apos;s cooked. Then order it.
              </p>
            </div>
            <nav className="site-footer__nav" aria-label="Footer">
              <a href="/buy">Buy food</a>
              <a href="/sell">Sell food</a>
              <a href="/#how-it-works">How the proof works</a>
            </nav>
            <p className="mono site-footer__note">
              Concept build · Demo checkout takes no payment.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
