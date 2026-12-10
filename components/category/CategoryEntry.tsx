"use client";

import { useEffect, useState } from "react";
import CategoryView from "./CategoryView";

// undefined = not read yet (first render), null = no slug in the URL
export default function CategoryEntry() {
  const [slug, setSlug] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    const segments = window.location.pathname.split("/").filter(Boolean);
    const i = segments.indexOf("category");
    const raw = i >= 0 ? segments[i + 1] : undefined;
    setSlug(raw && raw !== "_fallback" ? decodeURIComponent(raw) : null);
  }, []);

  if (slug === undefined) return null;

  return <CategoryView slug={slug} />;
}