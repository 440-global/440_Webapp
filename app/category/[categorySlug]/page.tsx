import CategoryEntry from "@/components/category/CategoryEntry";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Category",
};

export function generateStaticParams() {
  return [{ categorySlug: "_fallback" }];
}

export default function ProductPage() {
  return <CategoryEntry />;
}