// Returns the views shown in a product's gallery.
//
// RULE: only photos that belong to THIS product are ever used (never another product's photo).
//
//  1. Real photos: list them in src/data/productImages.js (front / back / side / detail ...)
//     and they are used exactly as given, in that order.
//  2. Otherwise the product's own photo is shown in several views: the full look plus
//     close-ups of the top, fabric, hem and both sides. No other image is added.
const large = (url) => url.replace(/w=\d+/, 'w=1600');

// Close-up labels per category (top, fabric, hem, left side, right side)
const LABELS = {
  Sarees: ['Blouse & pleats', 'Fabric & zari weave', 'Border & hem', 'Left drape', 'Right drape'],
  'Half Sarees': ['Blouse & dupatta', 'Pattu weave', 'Border & hem', 'Left side', 'Right side'],
  Lehengas: ['Blouse & neckline', 'Embroidery work', 'Flare & hem', 'Left side', 'Right side'],
  Kurtis: ['Neckline & yoke', 'Embroidery close-up', 'Hem & flare', 'Left side', 'Right side'],
  Jeans: ['Waist & pockets', 'Denim texture', 'Hem & fit', 'Left side', 'Right side'],
  Tops: ['Neckline', 'Fabric close-up', 'Hem & fit', 'Left side', 'Right side'],
  Nightwear: ['Neckline & trim', 'Fabric feel', 'Hem & fit', 'Left side', 'Right side'],
  Shorts: ['Waistband', 'Fabric close-up', 'Hem & fit', 'Left side', 'Right side']
};
const DEFAULT_LABELS = ['Top detail', 'Fabric close-up', 'Hem detail', 'Left side', 'Right side'];

// zoom level + focus point of each close-up
const CROPS = [
  { scale: 2.0, origin: '50% 12%' },
  { scale: 2.8, origin: '50% 48%' },
  { scale: 2.0, origin: '50% 92%' },
  { scale: 1.7, origin: '6% 50%' },
  { scale: 1.7, origin: '94% 50%' }
];

export function getGallery(product) {
  if (Array.isArray(product.gallery) && product.gallery.length) {
    return product.gallery.map((g, i) => ({
      scale: 1,
      origin: '50% 50%',
      ...(typeof g === 'string' ? { src: g, label: `View ${i + 1}` } : g)
    }));
  }
  const src = large(product.image);
  const labels = LABELS[product.category] || DEFAULT_LABELS;
  return [
    { src, label: 'Full look', scale: 1, origin: '50% 50%' },
    ...CROPS.map((c, i) => ({ src, label: labels[i], ...c }))
  ];
}
