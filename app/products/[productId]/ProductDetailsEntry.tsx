"use client"

import NotFoundView from "@/components/NotFoundView";
import { useEffect, useState } from "react";
import ProductDetailsClient from "./ProductDetailsClient";

export default function ProductDetailsEntry() {
  // undefined = not read yet, null = no usable id in the URL
  const [productId, setProductId] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    const segments = window.location.pathname.split("/").filter(Boolean);
    const i = segments.indexOf("products");
    const raw = i >= 0 ? segments[i + 1] : undefined;
    setProductId(raw && raw !== "_fallback" ? decodeURIComponent(raw) : null);
  }, []);

  if (productId === undefined) return null;
  if (productId === null) return <NotFoundView />;

  return <ProductDetailsClient productId={productId} />;
}