import { expect, test } from 'bun:test';
import { productFromRow, productToRow, productChanges } from './product-catalog';
import { productImage } from './product-image';
const sizes = [{ label: '3 ml', oilMl: 3, packagingCost: 10, image: 'https://res.cloudinary.com/shop/image/upload/size.jpg' }];
const row = productToRow({ id: '01v3ml', name: 'wadi 3 ml', price: 100, parentId: 'eco-01', baseName: 'wadi', variantLabel: '3 ml' }, sizes, 0);
test('public row preserves exact SKU, size grouping and size photo without local settings', () => {
  const p = productFromRow({ ...row, updated_at: '2026-12-03T00:00:00Z' });
  expect(p.id).toBe('01v3ml'); expect(p.parentId).toBe('eco-01'); expect(p.variantLabel).toBe('3 ml');
  expect(productImage(p)).toBe(sizes[0]?.image);
});
test('product-owned Cloudinary photo overrides the size photo', () => {
  const own = 'https://res.cloudinary.com/shop/image/upload/wadi.jpg';
  const p = productFromRow({ ...row, image_url: own, updated_at: '2026-12-03T00:00:00Z' });
  expect(productImage(p, sizes)).toBe(own);
});
test('deleting one SKU only deletes that exact row and never unchanged products', () => {
  expect(productChanges([row, { ...row, id: '02v3ml' }], [row])).toEqual({ upserts: [], removedIds: ['02v3ml'] });
});
test('an edit or sheet merge updates only changed rows', () => {
  expect(productChanges([row], [{ ...row, price: 200 }])).toEqual({ upserts: [{ ...row, price: 200 }], removedIds: [] });
});
