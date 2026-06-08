import { json, type RequestHandler } from '@sveltejs/kit';
import { getWishlist, saveWishlist } from '$lib/db';

export const GET: RequestHandler = async ({ url }) => {
  const userId = Number(url.searchParams.get('userId'));

  const wishlist = getWishlist(); 
  const userWishlist = wishlist.filter(item => item.userId === userId);

  return json(userWishlist);
};

export const POST: RequestHandler = async ({ request }) => {
  const item = await request.json();
  let wishlist = getWishlist();

  const exists = wishlist.find(
    (w) => w.id === item.id && w.userId === item.userId
  );

  if (exists) {
    wishlist = wishlist.filter(
      (w) => !(w.id === item.id && w.userId === item.userId)
    );
  } else {
    wishlist.push(item);
  }

  saveWishlist(wishlist);

  return json(wishlist); 
};

export const DELETE: RequestHandler = async ({ request }) => {
  const { id, userId } = await request.json();

  let wishlist = getWishlist(); 

  wishlist = wishlist.filter(
    (item) => !(item.id === id && item.userId === userId)
  );

  saveWishlist(wishlist); 

  return json(wishlist);
};