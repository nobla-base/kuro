# Kuro

A trust-first food delivery app for home kitchens and cloud kitchens.

Kuro works like any other food delivery app: customers browse kitchens, order
food, and get it delivered. The difference is proof of who cooked it.

## The problem

Choosing a kitchen today means trusting ratings and marketing photos. Neither
tells you where the food actually came from, who cooked it, or what went into
it. For a home cook with no budget for photography and ads, that system is
almost impossible to enter.

## The idea

Every kitchen on Kuro shows short, unedited clips of:

- the kitchen environment,
- the products and ingredients it uses,
- how the food is actually cooked.

Cooks do not have to perform or talk. A silent recording is enough. The point is
not a polished showcase; it is a look at the real kitchen behind the order.

## How it works

1. **The kitchen records.** A cook captures a few short clips of the space, the
   ingredients, and the cooking. Nothing is scripted or edited inside the app.
2. **The customer watches before ordering.** Clips are attached to the kitchen,
   not to a marketing page, and stay visible after the order.
3. **The cook packs the order and writes a code** on the package.
4. **The customer compares codes.** The app shows the code for that order. If
   the package matches, the food came from the kitchen the customer chose and
   watched.

## The trust model

Two separate claims, backed differently:

| Claim | Evidence |
| --- | --- |
| This is the kitchen | Unedited clips, recorded over time, kept on the kitchen's profile |
| This order came from that kitchen | A per-order code written by the cook and shown in the app |

A clip shows the kitchen, not every plate that leaves it. The code closes that
gap for one order at a time. Kuro should be honest about both limits rather
than imply the video proves more than it does.

## Why it matters

- Customers can judge a kitchen for themselves instead of relying only on
  ratings and photos.
- Honest home cooks and small cloud kitchens can earn trust without a marketing
  budget.
- The same flow works for any kitchen, from a single home cook to a large chain.

## Products to build

| Surface | Who uses it | What it does |
| --- | --- | --- |
| Mobile app | Customers | Browse kitchens, watch clips, order, verify the code |
| Website | Customers | Same journey on the web, plus kitchen pages that can be shared |
| Kitchen console | Cooks | Record and upload clips, manage menu and hours, accept orders, see the order code |
| Courier app | Riders | Pick up, deliver, confirm handover (later) |

## Architecture (provisional)

Nothing is built yet. This is the shape the repository is expected to take.

```
kuro/
  apps/
    mobile/      Customer app (Expo + React Native)
    web/         Customer site + kitchen pages (Next.js)
    kitchen/     Kitchen console (Next.js)
    courier/     Rider app (later)
  packages/
    shared/      Types, validation, design tokens
  supabase/
    migrations/  Schema, row-level security, storage policies
  docs/          Product and engineering notes
```

Open questions to settle before writing code:

- **Backend:** managed Postgres with row-level security (Supabase) is the fast
  path; a separate API service can come later if order flow needs it.
- **Media:** clips are short, so direct-to-storage signed uploads with a
  processing step for transcoding and thumbnails.
- **Codes:** short, per-order, human-readable, checked by a unique constraint
  rather than a separate lookup table.
- **Money:** payment gateway and payouts to cooks need a decision early, because
  they shape the order model.

## Roadmap

1. **Concept.** The idea and trust model. *(current)*
2. **Vertical slice.** One kitchen, one neighbourhood, one customer: manual
   onboarding, manual payouts, working code verification.
3. **Customer app.** Clips pipeline, browsing, ordering, order tracking.
4. **Kitchen console.** Self-serve onboarding, clip capture, order management.
5. **Payments and couriers.** Gateway integration, rider app or partner
   delivery, payouts.
6. **Scale.** Multiple cities, discovery and ranking that still privileged
   verified kitchens over paid ones.

## Principles

- **Trust signals are not for sale.** No paid placement above verified kitchens,
  no boosted ratings, no ads that look like reviews.
- **No editing inside the app.** Clips are continuous and uploaded as recorded.
- **The cook stays visible.** Profiles credit the person cooking, not just the
  brand.
- **Small kitchens are the default case**, not an edge case to patch later.
- **Say what the proof proves.** Never claim more than the clips and codes
  actually support.

## Not in v1

Live rider tracking, loyalty programs, recommendations, ads, ratings-driven
ranking, multi-language support beyond one market.

## On studying other apps

Kuro should learn from good products, but not copy them.

- **Fine:** reading public documentation and design write-ups, using the app as
  a customer, using open-source delivery projects as a starting point, and
  analyzing Kuro's own builds with debugging and reverse-engineering tools.
- **Not fine:** decompiling Zomato, Swiggy, or any other vendor's app to clone
  its screens, private APIs, or data, or scraping their platforms. That breaks
  their terms of service and, in India, runs into the Copyright Act and the IT
  Act.
- **Also true:** the hard part of a delivery business is not the app screens. It
  is kitchens, riders, dispatch, payments, and support. Copying a UI does not
  move that work forward.

Tools like [REA](https://github.com/morluto/rea) are meant for software you own
or are authorized to examine. Use them on Kuro's own mobile and web builds when
debugging native code, bundles, or network payloads.

## Running the website

The first slice is a Next.js website. There is no backend yet: the board starts
empty (no seeded listings), and listings or orders created in the browser (sell
form, order panel) are saved to `localStorage`.

```bash
npm install
npm run dev
```

Routes:

- `/` — shopfront: headline, today's board, how the proof works, sell call to action.
- `/buy` — the full board with category filters and search.
- `/dish/[slug]` — uploaded proof strip, ingredients, cooking steps, and the order panel (creates an order code to match on the parcel).
- `/sell` — listing form with the five-item proof uploader (upload your own photos or video clips).

Next step: add a backend for listings, media uploads, orders, and payments.

## Status

Early concept. The website prototype (buy and sell flows) is in place; the
mobile app and backend come next.

## License

Not chosen yet. Add a `LICENSE` file before the repository is published.
