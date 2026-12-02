import { createServer } from 'node:http';

const fixtureHost = 'http://127.0.0.1:54331';
const productId = '00000000-0000-4000-8000-000000000011';
const whiteId = '00000000-0000-4000-8000-000000000012';
const blueId = '00000000-0000-4000-8000-000000000013';
const whiteStock = '00000000-0000-4000-8000-000000000014';
const blueStock = '00000000-0000-4000-8000-000000000015';
const unavailable = '00000000-0000-4000-8000-000000000016';

const data = {
  products: [{ id: productId, slug: 'fixture-poplin', name: 'Fixture Poplin', family: 'Poplin', description: 'Local catalogue contract fixture.', price_lkr: 5900, occasions: ['office'], is_featured: true, detail_image_path: null }],
  product_colorways: [
    { id: whiteId, product_id: productId, name: 'White', hex: '#fbf8f3', image_path: '/images/product-white.webp', sort_order: 1 },
    { id: blueId, product_id: productId, name: 'Sky Blue', hex: '#a4bfd9', image_path: '/images/product-blue.webp', sort_order: 2 },
  ],
  product_variants: [
    { id: whiteStock, colorway_id: whiteId, size: 'M' },
    { id: unavailable, colorway_id: whiteId, size: 'L' },
    { id: blueStock, colorway_id: blueId, size: 'L' },
  ],
  product_media: [{ colorway_id: blueId, storage_path: 'local-blue.webp', sort_order: 1 }],
  hw_public_availability: [
    { variant_id: whiteStock, available: true },
    { variant_id: unavailable, available: false },
    { variant_id: blueStock, available: true },
  ],
};

createServer((request, response) => {
  const { pathname, searchParams } = new URL(request.url, fixtureHost);
  const table = pathname.replace('/rest/v1/', '');
  response.setHeader('content-type', 'application/json');
  if (request.method !== 'GET' || !Object.hasOwn(data, table) || (table === 'products' && searchParams.get('is_published') !== 'eq.true')) {
    response.writeHead(404).end(JSON.stringify({ message: 'Unexpected fixture request' }));
    return;
  }
  response.end(JSON.stringify(data[table]));
}).listen(54331, '127.0.0.1');
