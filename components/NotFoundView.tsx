"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { RiArrowLeftLine, RiRefreshLine, RiStore2Line, RiCloseLine } from "react-icons/ri";

const PRODUCT_PATH = /^\/products\/([^/]+)/;

type NotFoundViewProps = {
  variant?: "page" | "no-products";
  searchQuery?: string;
  /** If provided, the empty state is scoped to this category. */
  categoryName?: string;
  onReset?: () => void;
};

/** Decorative barcode, derived from the seed so each tag looks different. */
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
        <span key={i} className="bg-current" style={{ width: b.w, marginRight: b.gap }} />
      ))}
    </div>
  );
}

export default function NotFoundView({
  variant = "page",
  searchQuery,
  categoryName,
  onReset,
}: NotFoundViewProps) {
  const reduceMotion = useReducedMotion();
  const isEmpty = variant === "no-products";

  // null = not read yet. (Was "" before, which made the `=== null` check dead.)
  const [path, setPath] = useState<string | null>(null);

  useEffect(() => {
    setPath(window.location.pathname);
  }, []);

  // The empty state doesn't depend on the URL, so it can render immediately.
  if (path === null && !isEmpty) return null;

  const currentPath = path ?? "";
  const match = currentPath.match(PRODUCT_PATH);
  const productId =
    !isEmpty && match && match[1] !== "_fallback" && match[1] !== "preview"
      ? match[1]
      : null;
  const isProduct = Boolean(productId);
  const query = searchQuery?.trim();
  const category = categoryName?.trim();

  const tagBig = isEmpty ? "0" : "404";
  const tagLabel = isEmpty ? (category ? "Category" : "Results") : isProduct ? "Product ID" : "Page";
  const tagValue = isEmpty ? (category || query || "All products") : (productId ?? (currentPath || "/"));
  const barcodeSeed = isEmpty ? (category || query || "empty") : (productId ?? currentPath);

  const title = isEmpty
    ? query
      ? category
        ? `No results for “${query}” in ${category}`
        : `No results for “${query}”`
      : category
        ? `No products in ${category} yet`
        : "No products available"
    : isProduct
      ? "This product isn’t available"
      : "We can’t find that page";

  const message = isEmpty
    ? query
      ? "We couldn’t find a product matching your search. Check the spelling, try a more general term, or clear your filters."
      : category
        ? "There are no bales listed in this category right now. New bales are added regularly, so check back soon or browse the other products available."
        : "There are no products listed right now. New bales are added regularly, so check back soon."
    : isProduct
      ? "It may have been sold, taken down or doesn't exist. If it was just listed, give it a moment and refresh. Otherwise, browse the products that are available now."
      : "The link may be mistyped or the page may have moved. Head back to the marketplace to keep browsing.";

  const Wrapper = isEmpty ? "section" : "main"; // avoid nesting <main> inside the listing page

  const secondaryBtn =
    "inline-flex items-center justify-center gap-2 rounded-lg border px-5 py-3 text-sm font-semibold transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2";
  const primaryBtn =
    "inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2";

  return (
    <Wrapper
      className={`mx-auto flex w-full max-w-5xl flex-col items-center justify-center gap-10 px-6 md:flex-row md:gap-16 ${
        isEmpty ? "min-h-[50vh] py-12" : "min-h-[70vh] pb-16 pt-28"
      }`}
      style={{ color: "var(--text, #111827)" }}
    >
      {/* The tag */}
      <motion.div
        className="flex shrink-0 origin-top flex-col items-center"
        initial={reduceMotion ? false : { rotate: 9 }}
        animate={{ rotate: 0 }}
        transition={{ type: "spring", stiffness: 60, damping: 6, mass: 1.2 }}
      >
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
            {tagBig}
          </p>

          <div
            className="mt-6 border-t-2 border-dashed pt-4"
            style={{ borderColor: "var(--text-muted, #9ca3af)" }}
          >
            <p className="text-sm" style={{ color: "var(--text-muted, #6b7280)" }}>
              {tagLabel}
            </p>
            <p className="mb-3 break-all text-lg font-semibold tabular-nums line-clamp-2">
              {tagValue}
            </p>
            <Barcode seed={barcodeSeed} />
          </div>
        </div>
      </motion.div>

      {/* Message and actions */}
      <div className="max-w-md text-center md:text-left">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl wrap-break-word">
          {title}
        </h1>

        <p
          className="mt-4 text-base leading-relaxed"
          style={{ color: "var(--text-muted, #6b7280)" }}
        >
          {message}
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row md:justify-start sm:justify-center">
          {isEmpty ? (
            <>
              {onReset ? (
                <button
                  type="button"
                  onClick={onReset}
                  className={primaryBtn}
                  style={{ background: "var(--primary, #2a78d6)", outlineColor: "var(--primary, #2a78d6)" }}
                >
                  <RiCloseLine aria-hidden="true" className="h-5 w-5" />
                  {category ? "Clear filters" : "Clear search & filters"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className={primaryBtn}
                  style={{ background: "var(--primary, #2a78d6)", outlineColor: "var(--primary, #2a78d6)" }}
                >
                  <RiRefreshLine aria-hidden="true" className="h-5 w-5" />
                  Refresh
                </button>
              )}
              <Link
                href={category ? "/products" : "/"}
                className={secondaryBtn}
                style={{ borderColor: "var(--text-muted, #9ca3af)", outlineColor: "var(--primary, #2a78d6)" }}
              >
                {category ? (
                  <RiStore2Line aria-hidden="true" className="h-5 w-5" />
                ) : (
                  <RiArrowLeftLine aria-hidden="true" className="h-5 w-5" />
                )}
                {category ? "Browse all products" : "Go home"}
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/products"
                className={primaryBtn}
                style={{ background: "var(--primary, #2a78d6)", outlineColor: "var(--primary, #2a78d6)" }}
              >
                <RiStore2Line aria-hidden="true" className="h-5 w-5" />
                Browse products
              </Link>

              {isProduct ? (
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className={secondaryBtn}
                  style={{ borderColor: "var(--text-muted, #9ca3af)", outlineColor: "var(--primary, #2a78d6)" }}
                >
                  <RiRefreshLine aria-hidden="true" className="h-5 w-5" />
                  Refresh
                </button>
              ) : (
                <Link
                  href="/"
                  className={secondaryBtn}
                  style={{ borderColor: "var(--text-muted, #9ca3af)", outlineColor: "var(--primary, #2a78d6)" }}
                >
                  <RiArrowLeftLine aria-hidden="true" className="h-5 w-5" />
                  Go home
                </Link>
              )}
            </>
          )}
        </div>
      </div>
    </Wrapper>
  );
}