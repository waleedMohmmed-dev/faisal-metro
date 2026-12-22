"use client";

import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type TouchEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Milk,
  ShoppingBasket,
  type LucideIcon,
} from "lucide-react";

interface Slide {
  id: string;
  eyebrow: string;
  icon: LucideIcon;
  title: string;
  description: string;
  ctaText: string;
  ctaLink: string;
  image: string;
  imageAlt: string;
}

const slides: Slide[] = [
  {
    id: "dairy",
    eyebrow: "قسم الألبان",
    icon: Milk,
    title: "منتجات الألبان",
    description: "تشكيلة متنوعة من منتجات الألبان والبيض الطازج.",
    ctaText: "تسوق منتجات الألبان",
    ctaLink: "/categories/dairy-eggs",
    image: "/images/products/juhayna-milk-full.png",
    imageAlt: "عبوة حليب جهينة كامل الدسم",
  },
  {
    id: "home-essentials",
    eyebrow: "احتياجات البيت",
    icon: ShoppingBasket,
    title: "عروض واحتياجات البيت",
    description: "كل ما تحتاجه الأسرة من مستلزمات يومية في مكان واحد.",
    ctaText: "تصفح الأقسام",
    ctaLink: "/categories",
    image: "/images/products/apple.png",
    imageAlt: "تفاحة حمراء طازجة",
  },
  {
    id: "easy-shopping",
    eyebrow: "الطلب عبر واتساب",
    icon: MessageCircle,
    title: "تسوق بسهولة مع مترو الفيصل",
    description: "أضف منتجاتك إلى السلة وأكمل طلبك بسهولة عبر واتساب.",
    ctaText: "ابدأ التسوق",
    ctaLink: "/categories",
    image: "/images/products/almarai-juice-mango.png",
    imageAlt: "زجاجة عصير مانجو المراعي",
  },
];

const AUTO_ROTATE_INTERVAL = 5000;
const SWIPE_THRESHOLD = 45;

export function PromotionalSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [isTouching, setIsTouching] = useState(false);
  const [isKeyboardFocused, setIsKeyboardFocused] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const isPaused = isHovering || isTouching || isKeyboardFocused;

  useEffect(() => {
    if (isPaused) return;

    const timeout = window.setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, AUTO_ROTATE_INTERVAL);

    return () => window.clearTimeout(timeout);
  }, [currentIndex, isPaused]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  const goToPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleFocusCapture = (event: FocusEvent<HTMLDivElement>) => {
    if (event.target instanceof HTMLElement && event.target.matches(":focus-visible")) {
      setIsKeyboardFocused(true);
    }
  };

  const handleBlurCapture = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsKeyboardFocused(false);
    }
  };

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    setIsTouching(true);
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    setIsTouching(false);

    if (!start) return;

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    if (Math.abs(deltaX) < SWIPE_THRESHOLD || Math.abs(deltaX) <= Math.abs(deltaY)) {
      return;
    }

    if (deltaX > 0) {
      goToNext();
    } else {
      goToPrev();
    }
  };

  const handleTouchCancel = () => {
    touchStartRef.current = null;
    setIsTouching(false);
  };

  return (
    <section
      aria-label="عروض مترو الفيصل"
      aria-roledescription="carousel"
      className="border-b border-border-gray bg-white px-3 py-3 sm:px-5 sm:py-4"
    >
      <div
        className="relative mx-auto max-w-7xl overflow-hidden rounded-2xl border border-border-gray bg-navy shadow-[0_10px_30px_rgba(3,50,125,0.12)]"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onFocusCapture={handleFocusCapture}
        onBlurCapture={handleBlurCapture}
      >
        <div
          className="overflow-hidden"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchCancel}
        >
          <div
            dir="rtl"
            className="flex transition-transform duration-700 ease-out motion-reduce:transition-none"
            style={{ transform: `translateX(${currentIndex * 100}%)` }}
          >
            {slides.map((slide, index) => {
              const Icon = slide.icon;
              const isActive = index === currentIndex;

              return (
                <article
                  key={slide.id}
                  dir="rtl"
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} من ${slides.length}: ${slide.title}`}
                  aria-hidden={!isActive}
                  inert={!isActive ? true : undefined}
                  className="relative w-full shrink-0 overflow-hidden bg-gradient-to-l from-navy via-navy-light to-royal text-white"
                >
                  <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                    <div className="absolute -top-24 right-[-4rem] h-64 w-64 rounded-full bg-white/10 blur-3xl" />
                    <div className="absolute -bottom-28 left-[18%] h-64 w-64 rounded-full bg-royal-light/25 blur-3xl" />
                    <div
                      className="absolute inset-0 opacity-[0.14]"
                      style={{
                        backgroundImage: "radial-gradient(rgba(255,255,255,0.85) 1px, transparent 1px)",
                        backgroundSize: "20px 20px",
                      }}
                    />
                  </div>

                  <div className="relative z-10 grid min-h-[232px] grid-cols-[minmax(0,1fr)_96px] items-center gap-2.5 px-4 py-5 sm:min-h-[252px] sm:grid-cols-[minmax(0,1fr)_152px] sm:gap-5 sm:px-7 sm:py-7 md:min-h-[272px] md:grid-cols-[minmax(0,1fr)_224px] md:gap-8 md:px-10 lg:min-h-[292px] lg:grid-cols-[minmax(0,1fr)_264px] lg:px-14">
                    <div className="min-w-0 text-right">
                      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold text-white ring-1 ring-white/25 sm:gap-2 sm:px-3 sm:text-xs">
                        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {slide.eyebrow}
                      </span>

                      <h2 className="mt-2 text-[17px] font-extrabold leading-snug tracking-tight sm:mt-3 sm:text-2xl lg:text-[2rem] lg:leading-tight">
                        {slide.title}
                      </h2>

                      <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-white/85 sm:mt-2 sm:text-sm md:text-base">
                        {slide.description}
                      </p>

                      <Link
                        href={slide.ctaLink}
                        className="group mt-3 inline-flex min-h-10 w-fit items-center gap-1.5 rounded-xl bg-white px-3.5 py-2.5 text-xs font-extrabold text-navy shadow-[0_6px_16px_rgba(2,37,94,0.28)] transition-colors hover:bg-soft-gray focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy-light sm:mt-4 sm:px-4 sm:text-sm"
                      >
                        {slide.ctaText}
                        <ChevronLeft
                          className="h-4 w-4 transition-transform group-hover:-translate-x-0.5 motion-reduce:transition-none"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>

                    <div className="relative aspect-square w-full justify-self-center rounded-2xl bg-white p-2 shadow-[0_12px_30px_rgba(2,37,94,0.35)] ring-1 ring-white/60 sm:rounded-[22px] sm:p-3 md:p-5">
                      <Image
                        src={slide.image}
                        alt={slide.imageAlt}
                        fill
                        priority={index === 0}
                        sizes="(max-width: 639px) 96px, (max-width: 767px) 152px, (max-width: 1023px) 224px, 264px"
                        className="object-contain p-1 sm:p-1.5 md:p-2"
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-3 border-t border-white/10 bg-navy-dark px-3 py-2.5 sm:px-5 sm:py-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={goToPrev}
              aria-label="عرض الشريحة السابقة"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy-dark sm:h-10 sm:w-10"
            >
              <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goToNext}
              aria-label="عرض الشريحة التالية"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy-dark sm:h-10 sm:w-10"
            >
              <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-0.5" role="group" aria-label="اختيار الشريحة">
            {slides.map((slide, index) => {
              const isActive = index === currentIndex;

              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goToSlide(index)}
                  aria-label={`عرض ${slide.eyebrow}`}
                  aria-current={isActive ? "true" : undefined}
                  className="group flex h-8 w-6 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:h-9"
                >
                  <span
                    className={`block h-2 rounded-full transition-all duration-300 motion-reduce:transition-none ${
                      isActive ? "w-7 bg-white" : "w-2 bg-white/40 group-hover:bg-white/60"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <span
            dir="ltr"
            className="min-w-10 text-center text-[11px] font-bold tabular-nums text-white/75 sm:text-xs"
          >
            {currentIndex + 1} / {slides.length}
          </span>
        </div>
      </div>
    </section>
  );
}
