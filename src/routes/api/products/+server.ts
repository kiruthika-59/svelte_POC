import { json, type RequestHandler } from '@sveltejs/kit';
import { getProducts } from '../../../lib/db';
import { getReviews } from '../../../lib/db';

function calculateAverage(productId: number, reviews: any[]) {
  const productReviews = reviews.filter(r => r.productId === productId);

  if (productReviews.length === 0) return 0;

  return (
    productReviews.reduce((sum, r) => sum + (r.rating || 0), 0) /
    productReviews.length
  );
}

export const GET: RequestHandler = async ({ url }) => {
  const category = url.searchParams.get('category');
  const name = url.searchParams.get('name');
  const search = url.searchParams.get('search');
  const id = url.searchParams.get("id");

  const products = getProducts();
  const reviews = getReviews(); 

  if (name) {
    const product = products.find(
      (p) => p.name.toLowerCase() === name.toLowerCase()
    );

    if (!product) return json(null);

    const avg = calculateAverage(product.id, reviews);

    return json({ ...product, averageRating: avg }); 
  }

    if (id) {
    const product = products.find(p => p.id == Number(id));
    return new Response(JSON.stringify(product));
  }

  if (search) {
    const q = search.toLowerCase();

    const filtered = products
      .filter((p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags?.some((tag: string) => tag.toLowerCase().includes(q))
      )
      .map((p) => ({
        ...p,
        averageRating: calculateAverage(p.id, reviews), 
      }));

    return json(filtered);
  }

  if (category) {
    const filtered = products
      .filter(
        (p) => p.category.toLowerCase() === category.toLowerCase()
      )
      .map((p) => ({
        ...p,
        averageRating: calculateAverage(p.id, reviews), 
      }));

    return json(filtered);
  }

  const enriched = products.map((p) => ({
    ...p,
    averageRating: calculateAverage(p.id, reviews), 
  }));

  return json(enriched);
};