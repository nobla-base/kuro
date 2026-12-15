"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  CATEGORIES,
  type Category,
  type Listing,
  type ProofItem,
  type ProofKind,
} from "@/data/listings";
import { shrinkImage } from "@/lib/image";
import { saveLocalListing } from "@/lib/store";

type SlotDef = {
  kind: ProofKind;
  title: string;
  hint: string;
  videoAllowed?: boolean;
};

const SLOTS: SlotDef[] = [
  {
    kind: "kitchen",
    title: "Kitchen space",
    hint: "One unedited photo or clip of where you cook.",
    videoAllowed: true,
  },
  {
    kind: "ingredients",
    title: "Ingredients",
    hint: "Today's ingredients, out on the counter.",
  },
  {
    kind: "cooking",
    title: "Cooking",
    hint: "A photo or short video of the dish on the stove.",
    videoAllowed: true,
  },
  {
    kind: "dish",
    title: "Finished dish",
    hint: "The plate exactly as it will be packed.",
  },
  {
    kind: "cook",
    title: "You, the cook",
    hint: "A quick photo so customers know who cooked.",
  },
];

const SLOT_NOTES: Record<ProofKind, string> = {
  kitchen: "The kitchen where this batch was cooked.",
  ingredients: "Ingredients laid out before cooking.",
  cooking: "On the stove, mid-cook.",
  dish: "The finished plate, packed after cooking.",
  cook: "The person who cooked this batch.",
};

const FRAME_LABELS: Record<ProofKind, string> = {
  kitchen: "Kitchen space",
  ingredients: "Ingredients",
  cooking: "Cooking",
  dish: "Finished dish",
  cook: "The cook",
};

type SlotState = {
  preview: string;
  isVideo?: boolean;
  videoName?: string;
};

type FormState = {
  dish: string;
  category: Category;
  price: string;
  unit: string;
  portions: string;
  readyAt: string;
  cookName: string;
  area: string;
  tagline: string;
  ingredients: string;
  steps: string;
};

const EMPTY_FORM: FormState = {
  dish: "",
  category: "Meals",
  price: "",
  unit: "per plate",
  portions: "6",
  readyAt: "7:30 PM",
  cookName: "",
  area: "",
  tagline: "",
  ingredients: "",
  steps: "",
};

const MAX_FILE_MB = 10;

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "K";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function nowTime(): string {
  const date = new Date();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export default function SellForm() {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [slots, setSlots] = useState<Partial<Record<ProofKind, SlotState>>>({});
  const [fileError, setFileError] = useState("");
  const [publishError, setPublishError] = useState("");
  const [published, setPublished] = useState<Listing | null>(null);
  const fileInputs = useRef<Record<string, HTMLInputElement | null>>({});

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleFile(kind: ProofKind, file: File | undefined) {
    setFileError("");
    if (!file) return;
    const def = SLOTS.find((slot) => slot.kind === kind);
    if (!def) return;

    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");
    if (!isImage && !isVideo) {
      setFileError("Upload a photo or a video clip.");
      return;
    }
    if (isVideo && !def.videoAllowed) {
      setFileError(`"${def.title}" needs a photo, not a video.`);
      return;
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setFileError(`That file is bigger than ${MAX_FILE_MB} MB. Pick a smaller one.`);
      return;
    }

    if (isVideo) {
      setSlots((current) => ({
        ...current,
        [kind]: {
          preview: "",
          isVideo: true,
          videoName: file.name,
        },
      }));
      return;
    }

    try {
      const dataUrl = await shrinkImage(file);
      setSlots((current) => ({
        ...current,
        [kind]: { preview: dataUrl },
      }));
    } catch {
      setFileError("Couldn't read that photo. Try another file.");
    }
  }

  function removeSlot(kind: ProofKind) {
    setSlots((current) => {
      const next = { ...current };
      delete next[kind];
      return next;
    });
    const input = fileInputs.current[kind];
    if (input) input.value = "";
  }

  const filledCount = SLOTS.filter((slot) => slots[slot.kind]).length;

  const missingFields = useMemo(() => {
    const missing: string[] = [];
    if (form.dish.trim().length < 3) missing.push("Dish name");
    if (!form.price || Number(form.price) <= 0) missing.push("Price");
    if (!form.portions || Number(form.portions) < 1) missing.push("Portions");
    if (form.cookName.trim().length < 2) missing.push("Your name");
    if (form.area.trim().length < 2) missing.push("Area");
    if (form.tagline.trim().length < 10) missing.push("Short description");
    return missing;
  }, [form]);

  const missingProof = SLOTS.filter((slot) => !slots[slot.kind]).map((slot) => slot.title);
  const missingCount = missingFields.length + missingProof.length;
  const ready = missingCount === 0;

  function publish() {
    setPublishError("");
    if (!ready) return;

    const proof: ProofItem[] = SLOTS.map((slot) => {
      const state = slots[slot.kind]!;
      return {
        id: slot.kind,
        kind: slot.kind,
        label: FRAME_LABELS[slot.kind],
        time: nowTime(),
        image: state.preview,
        note: state.isVideo
          ? `Video attached: ${state.videoName ?? "clip"}`
          : SLOT_NOTES[slot.kind],
        isVideo: state.isVideo,
        position: slot.kind === "cook" ? "50% 22%" : undefined,
      };
    });

    const portions = Math.max(1, Math.round(Number(form.portions)));
    const slug = `local-${Date.now().toString(36)}`;
    const listing: Listing = {
      slug,
      dish: form.dish.trim(),
      tagline: form.tagline.trim(),
      category: form.category,
      price: Math.max(1, Math.round(Number(form.price))),
      unit: form.unit.trim() || "per plate",
      portionsLeft: portions,
      totalPortions: portions,
      readyAt: form.readyAt.trim() || "Tonight",
      veg: true,
      image: slots.dish!.preview,
      cook: {
        name: form.cookName.trim(),
        initials: initialsOf(form.cookName),
        area: form.area.trim(),
        since: "Today",
        bio: "New kitchen on Kuro. Proof frames are from today's batch.",
        verified: true,
        orders: 0,
      },
      proof,
      ingredients: form.ingredients
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
        .map((name) => ({ name })),
      steps: form.steps
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
      madeOn: "Today, just now",
    };

    const saved = saveLocalListing(listing);
    if (!saved) {
      setPublishError(
        "Your browser storage is full. Remove a listing or use smaller photos, then publish again."
      );
      return;
    }
    setPublished(listing);
  }

  if (published) {
    return (
      <div className="wrap">
        <div className="success-card" aria-live="polite">
          <p className="eyebrow">You&apos;re on the board</p>
          <h2>{published.dish} is live.</h2>
          <p className="success-card__lede">
            {published.proof.length} proof frames are attached and customers can now watch
            how it&apos;s made before they order. Every order will carry its own code to
            match on the parcel.
          </p>
          <ul className="success-list">
            {published.proof.map((item) => (
              <li key={item.id}>
                <span className="success-check" aria-hidden="true">
                  ✓
                </span>
                {item.label}
              </li>
            ))}
          </ul>
          <div className="success-actions">
            <Link href={`/dish/${published.slug}`} className="btn btn--primary">
              Open your dish page
            </Link>
            <Link href="/buy" className="btn btn--ghost">
              See it on the board
            </Link>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                setPublished(null);
                setForm(EMPTY_FORM);
                setSlots({});
              }}
            >
              List another dish
            </button>
          </div>
          <p className="sell-note">
            Demo only: this listing is saved in this browser, not on a server. Open it from
            this device and browser.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap sell-layout">
      <div>
        {fileError && (
          <p className="verify-result is-bad" role="alert">
            {fileError}
          </p>
        )}

        <section className="sell-step" aria-labelledby="step-dish">
          <div className="sell-step__head">
            <span className="sell-step__num mono">01</span>
            <h2 id="step-dish">The dish</h2>
          </div>
          <p className="sell-step__hint">
            Tell customers what you&apos;re cooking today and how much of it there is.
          </p>
          <div className="form-grid">
            <div className="field span-2">
              <label htmlFor="sell-dish">Dish name</label>
              <input
                id="sell-dish"
                className="input"
                value={form.dish}
                onChange={(event) => update("dish", event.target.value)}
                placeholder="e.g. Ghar ka Rajma Chawal"
              />
            </div>
            <div className="field">
              <label htmlFor="sell-category">Category</label>
              <select
                id="sell-category"
                className="input"
                value={form.category}
                onChange={(event) => update("category", event.target.value as Category)}
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="sell-unit">Portion unit</label>
              <input
                id="sell-unit"
                className="input"
                value={form.unit}
                onChange={(event) => update("unit", event.target.value)}
                placeholder="per plate / 4 pcs / 250 g"
              />
            </div>
            <div className="field">
              <label htmlFor="sell-price">Price (₹)</label>
              <input
                id="sell-price"
                className="input"
                type="number"
                min={1}
                inputMode="numeric"
                value={form.price}
                onChange={(event) => update("price", event.target.value)}
                placeholder="140"
              />
            </div>
            <div className="field">
              <label htmlFor="sell-portions">Portions today</label>
              <input
                id="sell-portions"
                className="input"
                type="number"
                min={1}
                max={60}
                inputMode="numeric"
                value={form.portions}
                onChange={(event) => update("portions", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="sell-ready">Ready by</label>
              <input
                id="sell-ready"
                className="input"
                value={form.readyAt}
                onChange={(event) => update("readyAt", event.target.value)}
                placeholder="7:30 PM"
              />
            </div>
            <div className="field">
              <label htmlFor="sell-cook">Your name</label>
              <input
                id="sell-cook"
                className="input"
                value={form.cookName}
                onChange={(event) => update("cookName", event.target.value)}
                placeholder="e.g. Anjali Deshmukh"
                autoComplete="name"
              />
            </div>
            <div className="field">
              <label htmlFor="sell-area">Area</label>
              <input
                id="sell-area"
                className="input"
                value={form.area}
                onChange={(event) => update("area", event.target.value)}
                placeholder="e.g. Kothrud"
              />
            </div>
            <div className="field span-2">
              <label htmlFor="sell-tagline">One-line description</label>
              <input
                id="sell-tagline"
                className="input"
                value={form.tagline}
                onChange={(event) => update("tagline", event.target.value)}
                placeholder="What's in it, and what makes it yours?"
                maxLength={140}
              />
            </div>
            <div className="field span-2">
              <label htmlFor="sell-ingredients">Key ingredients (comma separated, optional)</label>
              <input
                id="sell-ingredients"
                className="input"
                value={form.ingredients}
                onChange={(event) => update("ingredients", event.target.value)}
                placeholder="Basmati rice, rajma, tomato, onion, ghee"
              />
            </div>
            <div className="field span-2">
              <label htmlFor="sell-steps">How it&apos;s made (one step per line, optional)</label>
              <textarea
                id="sell-steps"
                className="input"
                rows={3}
                value={form.steps}
                onChange={(event) => update("steps", event.target.value)}
                placeholder={"Soak rajma overnight.\nCook the masala down slowly.\nSimmer and pack hot."}
              />
            </div>
          </div>
        </section>

        <section className="sell-step" aria-labelledby="step-proof">
          <div className="sell-step__head">
            <span className="sell-step__num mono">02</span>
            <h2 id="step-proof">The proof</h2>
          </div>
          <p className="sell-step__hint">
            All five frames are required. Upload your own photos or videos. Unedited is the
            point.
          </p>

          <div className="proof-slots">
            {SLOTS.map((slot, index) => {
              const state = slots[slot.kind];
              return (
                <div
                  key={slot.kind}
                  className={`proof-slot ${state ? "is-filled" : ""}`}
                >
                  <div className="proof-slot__thumb">
                    {state?.preview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={state.preview} alt={slot.title} />
                    ) : state?.isVideo ? (
                      <span className="mono" aria-hidden="true">
                        ▶
                      </span>
                    ) : (
                      <span className="mono">{String(index + 1).padStart(2, "0")}</span>
                    )}
                  </div>
                  <div>
                    <p className="proof-slot__title">
                      {slot.title}
                      <span className={`slot-state mono ${state ? "is-on" : ""}`}>
                        {state ? (state.isVideo ? "Video" : "Added") : "Required"}
                      </span>
                    </p>
                    <p className="proof-slot__hint">
                      {state?.isVideo
                        ? `Clip attached: ${state.videoName}`
                        : slot.hint}
                    </p>
                  </div>
                  <div className="proof-slot__actions">
                    <label className="slot-btn" htmlFor={`upload-${slot.kind}`}>
                      {state ? "Replace" : "Upload"}
                      <input
                        id={`upload-${slot.kind}`}
                        ref={(node) => {
                          fileInputs.current[slot.kind] = node;
                        }}
                        className="sr-only-input"
                        type="file"
                        accept={
                          slot.videoAllowed
                            ? "image/*,video/*"
                            : "image/*"
                        }
                        onChange={(event) => {
                          void handleFile(slot.kind, event.target.files?.[0]);
                          event.target.value = "";
                        }}
                      />
                    </label>
                    {state && (
                      <button
                        type="button"
                        className="slot-btn"
                        onClick={() => removeSlot(slot.kind)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <aside className="sell-side">
        <section className="proof-meter" aria-label="Proof progress">
          <h3>Proof meter</h3>
          <p>
            Customers won&apos;t see your dish until all five frames are in. That&apos;s the
            promise Kuro makes on your behalf.
          </p>
          <div className="meter-segments" aria-hidden="true">
            {SLOTS.map((slot) => (
              <span
                key={slot.kind}
                className={`meter-segment ${slots[slot.kind] ? "is-on" : ""}`}
              />
            ))}
          </div>
          <span className="mono proof-meter__count" aria-live="polite">
            {filledCount} of 5 proof items
          </span>
        </section>

        <section className="sell-summary">
          <p className="eyebrow">Before you publish</p>
          {ready ? (
            <p className="sell-summary__ready">
              Everything&apos;s in. Your dish will go live on the board right away.
            </p>
          ) : (
            <>
              <p className="sell-summary__label">Still needed</p>
              <ul className="missing-list">
                {missingFields.map((item) => (
                  <li key={item}>{item}</li>
                ))}
                {missingProof.map((item) => (
                  <li key={item}>{item} proof</li>
                ))}
              </ul>
            </>
          )}
          {publishError && (
            <p className="form-error" role="alert">
              {publishError}
            </p>
          )}
          <button
            type="button"
            className="btn btn--primary btn--block"
            disabled={!ready}
            onClick={publish}
          >
            Publish to the board
          </button>
          <p className="sell-note">
            Demo only: your listing stays in this browser. Nothing is sent to a server yet.
          </p>
        </section>
      </aside>
    </div>
  );
}
