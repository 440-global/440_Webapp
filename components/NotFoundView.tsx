"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { RiArrowLeftLine, RiRefreshLine, RiStore2Line } from "react-icons/ri";

const PRODUCT_PATH = /^\/products\/([^/]+)/;

/** Decorative barcode, derived from the path so each 404 tag looks different. */
function Barcode({ seed }: { seed: string }) {
  const source = seed || "product";
  const bars = Array.from({ length: 34 }, (_, i) => {
    const code = source.charCodeAt(i % source.length) + i * 7;
    return { w: (code % 3) + 1, gap: (code % 2) + 2 };
  });

  return (
    <div
      aria-hidden="true"
      className="flex h-10 items-stretch overflow-hidden"
      style={{ color: "var(--text-muted, #6b7280)" }}
    >
      {bars.map((b, i) => (
        <span
          key={i}
          className="bg-current"
          style={{ width: b.w, marginRight: b.gap }}
        />
      ))}
    </div>
  );
}

export default function NotFoundView() {
  const reduceMotion = useReducedMotion();
  const [path, setPath] = useState("");
  const [queryId, setQueryId] = useState<string | null>(null);

  useEffect(() => {
    setPath(window.location.pathname);
    setQueryId(new URLSearchParams(window.location.search).get("id"));
  }, []);
  

  const match = path.match(PRODUCT_PATH);
  const productId = queryId ?? (match && match[1] !== "_fallback" ? match[1] : null);
  const isProduct = Boolean(productId);

  return (
    <main
      className="mx-auto flex min-h-[70vh] w-full max-w-5xl flex-col items-center justify-center gap-10 px-6 py-16 md:flex-row md:gap-16"
      style={{ color: "var(--text, #111827)" }}
    >
      {/* The tag: the one memorable element */}
      <motion.div
        className="flex shrink-0 origin-top flex-col items-center"
        initial={reduceMotion ? false : { rotate: 9 }}
        animate={{ rotate: 0 }}
        transition={{ type: "spring", stiffness: 60, damping: 6, mass: 1.2 }}
      >
        {/* strap */}
        <svg width="60" height="64" viewBox="0 0 60 64" aria-hidden="true">
          <path
            d="M6 0 C 6 34, 30 30, 30 62 M54 0 C 54 34, 30 30, 30 62"
            fill="none"
            stroke="var(--text-muted, #6b7280)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>

        <div
          className="relative w-64 rounded-2xl border-2 px-6 pb-6 pt-10 sm:w-72"
          style={{
            background: "var(--bg-surface, #ffffff)",
            borderColor: "var(--primary, #2a78d6)",
          }}
        >
          {/* punched hole */}
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-3 h-4 w-4 -translate-x-1/2 rounded-full border-2"
            style={{
              borderColor: "var(--primary, #2a78d6)",
              background: "var(--bg, #f3f4f6)",
            }}
          />

          <p
            className="text-center text-7xl font-extrabold leading-none tracking-tight sm:text-8xl"
            style={{ color: "var(--primary, #2a78d6)" }}
          >
            404
          </p>

          <div
            className="mt-6 border-t-2 border-dashed pt-4"
            style={{ borderColor: "var(--text-muted, #9ca3af)" }}
          >
            <p
              className="text-sm"
              style={{ color: "var(--text-muted, #6b7280)" }}
            >
              {isProduct ? "Product ID" : "Page"}
            </p>
            <p className="mb-3 break-all text-lg font-semibold tabular-nums">
              {productId ?? (path || "/")}
            </p>
            <Barcode seed={productId ?? path} />
          </div>
        </div>
      </motion.div>

      {/* Message and actions */}
      <section className="max-w-md text-center md:text-left">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {isProduct ? "This product isn’t available" : "We can’t find that page"}
        </h1>

        <p
          className="mt-4 text-base leading-relaxed"
          style={{ color: "var(--text-muted, #6b7280)" }}
        >
          {isProduct
            ? "It may have been sold or taken down. If it was just listed, give it a moment and refresh. Otherwise, browse the products that are available now."
            : "The link may be mistyped or the page may have moved. Head back to the marketplace to keep browsing."}
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row md:justify-start sm:justify-center">
          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              background: "var(--primary, #2a78d6)",
              outlineColor: "var(--primary, #2a78d6)",
            }}
          >
            <RiStore2Line aria-hidden="true" className="h-5 w-5" />
            Browse products
          </Link>

          {isProduct ? (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 rounded-lg border px-5 py-3 text-sm font-semibold transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                borderColor: "var(--text-muted, #9ca3af)",
                outlineColor: "var(--primary, #2a78d6)",
              }}
            >
              <RiRefreshLine aria-hidden="true" className="h-5 w-5" />
              Refresh
            </button>
          ) : (
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-lg border px-5 py-3 text-sm font-semibold transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                borderColor: "var(--text-muted, #9ca3af)",
                outlineColor: "var(--primary, #2a78d6)",
              }}
            >
              <RiArrowLeftLine aria-hidden="true" className="h-5 w-5" />
              Go home
            </Link>
          )}
        </div>
      </section>
    </main>
  );
}