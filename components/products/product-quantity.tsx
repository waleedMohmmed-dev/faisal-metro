"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductQuantityProps {
  quantity: number;
  onIncrease: () => void;
  onDecrease: () => void;
  className?: string;
}

export function ProductQuantity({
  quantity,
  onIncrease,
  onDecrease,
  className,
}: ProductQuantityProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between rounded-lg border border-border-gray bg-white",
        className
      )}
    >
      <button
        type="button"
        onClick={onDecrease}
        aria-label="تقليل الكمية"
        className="flex h-9 w-9 items-center justify-center rounded-l-lg text-navy hover:bg-soft-gray disabled:opacity-40"
        disabled={quantity <= 1}
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="min-w-8 text-center text-sm font-bold text-navy">
        {quantity}
      </span>
      <button
        type="button"
        onClick={onIncrease}
        aria-label="زيادة الكمية"
        className="flex h-9 w-9 items-center justify-center rounded-r-lg text-navy hover:bg-soft-gray"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
