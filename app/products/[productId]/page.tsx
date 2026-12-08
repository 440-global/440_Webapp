import ProductDetailsClient from "./ProductDetailsClient";

export async function generateStaticParams() {
  const baseURL =
    process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, "") ||
    process.env.API_ORIGIN?.replace(/\/$/, "") ||
    "";

  if (!baseURL) {
    console.warn("[generateStaticParams] returning fallback static route");

    return [{ productId: "preview" }, { productId: "_fallback" }];
  }

  try {
    const ids = new Set<string>();
    let page = 1;
    const limit = 100;
    const maxPages = 200;

    while (page <= maxPages) {
      const res = await fetch(`${baseURL}/buyer/bales?page=${page}&limit=${limit}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        console.warn(
          `[generateStaticParams] /buyer/bales failed on page ${page}:`,
          res.status
        );
        break;
      }

      const body = await res.json();
      const bales = Array.isArray(body?.data) ? body.data : [];
      if (!bales.length) {
        break;
      }

      for (const bale of bales) {
        if (bale?.id != null) {
          ids.add(String(bale.id));
        }
      }

      if (bales.length < limit) {
        break;
      }
      page += 1;
    }

    // `_fallback` is the shell public/.htaccess serves for ids not built yet.
    ids.add("_fallback");
    return Array.from(ids).map((productId) => ({ productId }));
  } catch (e) {
    console.warn("[generateStaticParams] fetch error:", e);
    return [{ productId: "_fallback" }];
  }
}

export default function ProductPage() {
  return <ProductDetailsClient />;
}
