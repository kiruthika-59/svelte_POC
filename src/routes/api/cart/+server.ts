import { json, type RequestHandler } from '@sveltejs/kit';
import { getCart, saveCart } from '$lib/db';

export const GET: RequestHandler = async ({ url }) => {
  const userId = Number(url.searchParams.get('userId'));
  const productId = url.searchParams.get('productId');

  const cart = getCart();

  if (productId) {
    const exists = cart.find(
      (item) =>
        item.userId === userId && item.id === Number(productId)
    );

    return json({ exists: !!exists });
  }

  const userCart = cart.filter(item => item.userId === userId);
  return json(userCart);
};

export const POST: RequestHandler = async ({ request }) => {
  const newItem = await request.json();
  const cart = getCart();

  const existing = cart.find(
    (c) => c.id === newItem.id && c.userId === newItem.userId
  );

  if (existing) {
    existing.quantity = newItem.quantity;
  } else {
    cart.push({ ...newItem, quantity: newItem.quantity || 1 });
  }

  saveCart(cart); 

  return json(cart);
};

export const DELETE: RequestHandler = async ({ request }) => {
  const { id, userId } = await request.json();

  let cart = getCart(); 

  cart = cart.filter(
    (item) => !(item.id === id && item.userId === userId)
  );

  saveCart(cart); 

  return json(cart);
};