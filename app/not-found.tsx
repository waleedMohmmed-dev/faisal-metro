import Link from "next/link";
import { Home } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export const metadata = { title: "الصفحة غير موجودة" };

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="flex min-h-screen flex-col items-center justify-center bg-soft-gray p-4 text-center">
        <h1 className="mb-2 text-2xl font-extrabold text-navy">
          الصفحة غير موجودة
        </h1>
        <p className="mb-4 text-brand-gray">عذرا، المحتوى المطلوب غير متوفر.</p>
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg bg-navy px-4 py-2 text-sm font-bold text-white"
        >
          <Home className="h-4 w-4" />
          العودة للرئيسية
        </Link>
      </main>
      <Footer />
    </>
  );
}
