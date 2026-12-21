import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "سلة التسوق",
  description: "راجع منتجاتك وأكمل طلبك من مترو الفيصل.",
};

export default function CartLayout({
  children,
}: LayoutProps<"/cart">) {
  return children;
}
