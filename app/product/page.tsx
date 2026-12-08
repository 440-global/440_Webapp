import { Suspense } from "react";
import ProductDetailsClient from "./ProductDetailsClient";

export default function ProductPage() {
  return (
    <Suspense fallback={null}>
      <ProductDetailsClient />
    </Suspense>
  );
}