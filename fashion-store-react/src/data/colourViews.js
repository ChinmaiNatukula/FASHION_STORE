// Colour -> photos for each view (front / left side / right side / back).
//
// To show REAL photos for a colour, put the files in  public/products/<ID>/<colour>/  and list them here:
//
// export const COLOUR_VIEWS = {
//   'FS-101': {
//     Red:   [
//       { src: '/products/FS-101/red/front.jpg', label: 'Front' },
//       { src: '/products/FS-101/red/left.jpg',  label: 'Left side' },
//       { src: '/products/FS-101/red/right.jpg', label: 'Right side' },
//       { src: '/products/FS-101/red/back.jpg',  label: 'Back' }
//     ],
//     Black: [ ...same four views... ]
//   }
// };
//
// A colour with no entry here still works: it shows the product's normal views (full look, left side, right side...).
export const COLOUR_VIEWS = {};

// Swatch colours for the round buttons. Unknown names fall back to a neutral grey.
export const SWATCHES = {
  red: '#c62828', black: '#111111', white: '#f7f7f7', pink: '#f48fb1', blue: '#1e5bb8',
  green: '#2e7d32', yellow: '#fbc02d', orange: '#ef6c00', purple: '#6a1b9a', maroon: '#7b1e2b',
  navy: '#1a2a5e', grey: '#9e9e9e', gray: '#9e9e9e', beige: '#d9c3a0', brown: '#6d4c41',
  gold: '#c9a227', cream: '#f3e9d2', peach: '#ffb88c', mustard: '#d4a017', teal: '#00897b'
};

// ' White' (stray space), 'white' etc. all become 'White'
export const cleanColour = (c) => String(c).trim().replace(/^\w/, (m) => m.toUpperCase());

// Views for one colour of one product, or null to use the product's normal gallery.
export function getColourFrames(productId, colour) {
  const list = COLOUR_VIEWS[productId]?.[colour];
  return Array.isArray(list) && list.length ? list : null;
}

// ---------- Recolouring the existing photos ----------
// Colours offered per category (no White). Used to fill up a product's own colour list.
const DEFAULT_COLOURS = {
  Sarees: ['Red', 'Maroon', 'Green', 'Blue', 'Purple', 'Teal'],
  'Half Sarees': ['Pink', 'Green', 'Blue', 'Yellow', 'Maroon', 'Orange'],
  Lehengas: ['Maroon', 'Pink', 'Blue', 'Green', 'Purple', 'Teal'],
  Kurtis: ['Pink', 'Blue', 'Yellow', 'Green', 'Orange', 'Purple', 'Teal'],
  Jeans: ['Blue', 'Black', 'Grey', 'Navy'],
  Tops: ['Pink', 'Black', 'Blue', 'Green', 'Yellow', 'Orange'],
  Nightwear: ['Pink', 'Blue', 'Black', 'Purple', 'Teal', 'Maroon'],
  Shorts: ['Blue', 'Black', 'Grey', 'Navy', 'Beige']
};
const FALLBACK_COLOURS = ['Red', 'Blue', 'Green', 'Black', 'Purple'];
const NOT_OFFERED = ['white', 'cream', 'off white'];

// Colours for a product's page. The FIRST one ('original') is the photo as it is; the rest recolour that photo.
// A product's own `colours` come first (so its real colour stays first), then the category colours.
export function getColours(product) {
  const own = (product.colours || []).map(cleanColour).filter((c) => c && !NOT_OFFERED.includes(c.toLowerCase()));
  const extra = (DEFAULT_COLOURS[product.category] || FALLBACK_COLOURS).filter(
    (c) => !own.some((o) => o.toLowerCase() === c.toLowerCase())
  );
  const list = own.length ? [...own, ...extra].slice(0, 7) : ['Original', ...extra.slice(0, 6)];
  return { list, original: list[0] };
}
