// Exports id/name/price/inStock of the static base catalog to functions/catalog.json
// so the Cloud Function can price orders server-side.
// Usage: node scripts/export-catalog.js   (re-run whenever src/assets/data/products.js changes)
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '../src/assets/data/products.js'), 'utf8')
  .replace(/^import .*$/gm, '')
  .replace(/imgUrl:\s*[A-Za-z0-9_]+/g, 'imgUrl: ""')
  .replace(/export default \w+;?/, '');
const products = new Function(`${src}; return products;`)();
const out = products.map((p) => ({
  id: String(p.id),
  productName: p.productName,
  price: Number(p.price),
  inStock: p.inStock !== false,
}));
fs.writeFileSync(path.join(__dirname, '../functions/catalog.json'), JSON.stringify(out, null, 2) + '\n');
console.log(`Exported ${out.length} products`);
