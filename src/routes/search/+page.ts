import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch, url }) => {
  const q = url.searchParams.get('q') || '';

  const res = await fetch(`/api/products?search=${q}`);
  const products = await res.json();

  return {
    products,
    q
  };
};