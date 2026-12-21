export interface Promotion {
  id: string;
  message: string;
}

export const promotions: Promotion[] = [
  {
    id: "promo-free-delivery",
    message: "توصيل مجاني على طلبك",
  },
  {
    id: "promo-24h",
    message: "خدمة 24 ساعة على مدار الأسبوع",
  },
];
