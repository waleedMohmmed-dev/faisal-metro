import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "البحث عن المنتجات",
  description: "ابحث عن المنتجات والعلامات التجارية في مترو الفيصل.",
};

export default function SearchLayout({
  children,
}: LayoutProps<"/search">) {
  return children;
}
