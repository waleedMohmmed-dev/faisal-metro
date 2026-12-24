import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Package, 
  Layers, 
  ShoppingBag, 
  Settings, 
  Store 
} from "lucide-react";

interface AdminSidebarProps {
  onMobileClose?: () => void;
}

const navItems = [
  { href: "/admin", label: "الرئيسية", icon: LayoutDashboard },
  { href: "/admin/products", label: "المنتجات", icon: Package },
  { href: "/admin/categories", label: "الفئات", icon: Layers },
  { href: "/admin/orders", label: "الطلبات", icon: ShoppingBag },
  { href: "/admin/settings", label: "إعدادات المتجر", icon: Settings },
];

export function AdminSidebar({ onMobileClose }: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-[#03327D] text-white flex flex-col h-full shadow-xl select-none" dir="rtl">
      {/* Brand Header */}
      <div className="p-6 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-extrabold text-lg tracking-wide">مترو الفيصل</h2>
            <p className="text-xs text-white/60">لوحة التحكم الإدارية</p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
          
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onMobileClose}
              className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                isActive 
                  ? "bg-white text-[#03327D] shadow-lg shadow-black/10" 
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "text-[#03327D]" : "text-white/70"}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer / Store Link */}
      <div className="p-4 border-t border-white/10 space-y-2">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-white/90 transition-colors"
        >
          <span>عرض المتجر الرئيسي</span>
          <Store className="w-4 h-4" />
        </Link>
      </div>
    </aside>
  );
}