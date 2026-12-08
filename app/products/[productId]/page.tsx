import ProductDetailsClient from "./ProductDetailsClient";

/**
 * Static export: only the `_fallback` shell is built.
 *
 * The page is fully client-rendered. ProductDetailsClient reads the real bale
 * id from the URL and fetches live data, so a per-id HTML file adds nothing.
 * public/.htaccess rewrites every /products/<id>/ request to
 * products/_fallback/index.html, so old and new bales take the same path and
 * the build no longer depends on the API.
 */
export function generateStaticParams() {
  return [{ productId: "_fallback" }];
}

export default function ProductPage() {
  return <ProductDetailsClient />;
}