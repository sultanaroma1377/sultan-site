import { database } from './customer.server';
import { productFromRow } from './product-catalog';

export async function readCatalogProducts(includeCosts = false) {
  const sb = await database();
  const products = [];
  for (let offset = 0; ; offset += 50) {
    const result = await sb.from('products').select('*').order('sort_order').order('id').range(offset, offset + 49);
    if (result.error) throw new Error('Could not load perfumes');
    products.push(...result.data.map(productFromRow));
    if (result.data.length < 50) break;
  }
  if (!includeCosts) return products;
  const costs = new Map<string, number>();
  for (let offset = 0; ; offset += 1000) {
    const result = await sb.from('product_costs').select('*').order('product_id').range(offset, offset + 999);
    if (result.error) throw new Error('Could not load purchase costs');
    result.data.forEach(p => costs.set(p.product_id, Number(p.buying_price)));
    if (result.data.length < 1000) break;
  }
  return products.map(p => ({ ...p, buyingPrice: costs.get(p.id) ?? 0 }));
}
