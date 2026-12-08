import ProductDetailsClient from "./ProductDetailsClient";
import ProductDetailsEntry from "./ProductDetailsEntry";

/**
 * Static export: only `out/products/_fallback/index.html` is built.
 * public/.htaccess rewrites /products/<any-id> to it, and
 * ProductDetailsClient reads the real id from the URL and fetches live data.
 * Must stay a server component (generateStaticParams can't live in a client one).
 */
export function generateStaticParams() {
  return [{ productId: "_fallback" }];
}

export default function ProductPage() {
  return <ProductDetailsEntry />;
}