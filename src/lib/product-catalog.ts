import type { Tables } from '@/integrations/supabase/types';
import type { Product } from './types';
import type { EcoVariant } from './sheet-mapping';

export function productFromRow(row: Tables<'products'>): Product {
  return { id: row.id, name: row.name, price: Number(row.price), inStock: row.in_stock,
    ...(row.image_url ? { image: row.image_url } : {}),
    ...(row.size_image_url ? { sizeImage: row.size_image_url } : {}),
    ...(row.description !== null ? { description: row.description } : {}),
    ...(row.category !== null ? { category: row.category } : {}),
    ...(row.parent_id ? { parentId: row.parent_id } : {}),
    ...(row.base_name ? { baseName: row.base_name } : {}),
    ...(row.variant_label ? { variantLabel: row.variant_label } : {}) };
}
export function productToRow(p: Product, sizes: EcoVariant[], index: number) {
  return { id: p.id, name: p.name, price: p.price, description: p.description ?? null,
    category: p.category ?? null, image_url: p.image ?? null,
    size_image_url: sizes.find(v => v.label === p.variantLabel)?.image ?? null,
    parent_id: p.parentId ?? null, base_name: p.baseName ?? null, variant_label: p.variantLabel ?? null,
    in_stock: p.inStock ?? true, sort_order: index,
    ...(p.buyingPrice !== undefined ? { buying_price: p.buyingPrice } : {}) };
}
export type ProductWrite = ReturnType<typeof productToRow>;
export function productChanges(before: ProductWrite[], after: ProductWrite[]) {
  const previous = new Map(before.map(p => [p.id, p]));
  const ids = new Set(after.map(p => p.id));
  return { upserts: after.filter(p => JSON.stringify(previous.get(p.id)) !== JSON.stringify(p)), removedIds: before.filter(p => !ids.has(p.id)).map(p => p.id) };
}
