export type PricedItem = {
  priceCents: number;
  eventId?: string;
  eventSlug?: string;
  bundleMinQty?: number;
  bundleDiscountPct?: number;
};

export function calculateCartPricing(items: PricedItem[]) {
  const groups = new Map<string, PricedItem[]>();
  for (const item of items) {
    const key = item.eventId || item.eventSlug || "default";
    const list = groups.get(key) || [];
    list.push(item);
    groups.set(key, list);
  }

  let subtotalCents = 0;
  let discountCents = 0;

  for (const group of groups.values()) {
    const groupSubtotal = group.reduce((s, i) => s + i.priceCents, 0);
    subtotalCents += groupSubtotal;

    const minQty = group[0]?.bundleMinQty ?? 3;
    const pct = group[0]?.bundleDiscountPct ?? 0;

    if (pct > 0 && group.length >= minQty) {
      discountCents += Math.round((groupSubtotal * pct) / 100);
    }
  }

  return {
    subtotalCents,
    discountCents,
    totalCents: Math.max(0, subtotalCents - discountCents),
  };
}
