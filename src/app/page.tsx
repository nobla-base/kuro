import Link from "next/link";
import FilterableListings from "@/components/FilterableListings";

const SELL_PROOF = [
  {
    title: "Kitchen space",
    note: "One unedited photo or clip of where you cook.",
  },
  {
    title: "Ingredients",
    note: "Today's ingredients, out on the counter.",
  },
  {
    title: "Cooking",
    note: "A photo or short video of the dish on the stove.",
  },
  {
    title: "Finished dish",
    note: "The plate exactly as it will be packed.",
  },
  {
    title: "You, the cook",
    note: "A quick photo so customers know who cooked.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="wrap hero__inner">
          <div className="hero__copy">
            <h1>
              See it cook.
              <br />
              <span className="hero__accent">Then order it.</span>
            </h1>
            <p className="hero__lede">
              Kuro is a food delivery market for home and cloud kitchens. Before you pay,
              watch how the food was made — the kitchen, the ingredients, the cooking — then
              match the code on your parcel.
            </p>
            <div className="hero__ctas">
              <Link href="/buy" className="btn btn--primary">
                Order tonight
              </Link>
              <Link href="/sell" className="btn btn--ghost">
                Sell your food
              </Link>
            </div>
            <ul className="hero__facts mono">
              <li>5 proof frames on every dish</li>
              <li>Order code matched on every parcel</li>
              <li>Small batches from real kitchens</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="board-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">The board</p>
              <h2 id="board-title">On the board</h2>
            </div>
            <p className="section-note">
              Meals, snacks, breakfast and sweets from kitchens near you. Each one is a
              small batch — when it&apos;s gone, it&apos;s gone.
            </p>
          </div>
          <FilterableListings />
        </div>
      </section>

      <section className="how-section" id="how-it-works" aria-labelledby="how-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">How the proof works</p>
              <h2 id="how-title">Watch. Order. Match the code.</h2>
            </div>
            <p className="section-note">
              Trust isn&apos;t a badge. It&apos;s something you can check in under a minute.
            </p>
          </div>

          <div className="how-grid">
            <article className="how-card">
              <span className="how-card__num mono">Step 01</span>
              <h3>Watch the proof</h3>
              <p>
                Every dish carries five time-stamped frames: kitchen space, ingredients,
                cooking, finished dish, and the cook. Unedited, from today&apos;s batch.
              </p>
            </article>
            <article className="how-card">
              <span className="how-card__num mono">Step 02</span>
              <h3>Order a plate</h3>
              <p>
                Reserve from today&apos;s batch before it runs out. The app gives you an
                order code as soon as the order is placed.
              </p>
            </article>
            <article className="how-card">
              <span className="how-card__num mono">Step 03</span>
              <h3>Match the code</h3>
              <p>
                The cook writes that code on your parcel. Compare it with the app before you
                accept — that&apos;s how you know it came from the kitchen you watched.
              </p>
              <span className="code-ticket">K-7X2M</span>
            </article>
          </div>
        </div>
      </section>

      <section className="sell-band" aria-labelledby="sell-title">
        <div className="wrap sell-band__grid">
          <div>
            <p className="eyebrow eyebrow--light">For home cooks and cloud kitchens</p>
            <h2 id="sell-title">Your kitchen is the proof.</h2>
            <p>
              No studio shoot. No filters. Show five things from today&apos;s cook, set
              your batch, and start taking orders from people who can see exactly how their
              food is made.
            </p>
            <Link href="/sell" className="btn btn--light">
              Start selling
            </Link>
          </div>

          <ol className="proof-checklist">
            {SELL_PROOF.map((item) => (
              <li key={item.title}>
                <span className="proof-checklist__check" aria-hidden="true">
                  ✓
                </span>
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.note}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
