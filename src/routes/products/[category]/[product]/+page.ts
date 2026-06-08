import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params }) => {
  const product = {
    name: params.product,
    description: `Buy ${params.product} in ${params.category}`
  };

  return {
    title: `${product.name} | MyStore`,
    description: product.description
  };
};