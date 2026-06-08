import fs from 'fs';
import path from 'path';

const usersFile = path.resolve('data/users.json');
const cartFile = path.resolve('data/cart.json');
const wishlistFile = path.resolve('data/wishlist.json');
const productsFile = path.resolve('data/products.json');
const reviewsFile = path.resolve('data/reviews.json'); 

function initFile(filePath: string) {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, '[]');
  }
}

initFile(usersFile);
initFile(cartFile);
initFile(wishlistFile);
initFile(productsFile);
initFile(reviewsFile); 

export type User = {
  id: number;
  name: string;
  email: string;
  phone: string;
  password: string;
};

export function getUsers(): User[] {
  const data = fs.readFileSync(usersFile, 'utf-8');
  return JSON.parse(data || '[]');
}

export function saveUsers(users: User[]) {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

export function addUser(user: User) {
  const users = getUsers();
  users.push(user);
  saveUsers(users);
}

export type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
  brand: string;
  image?: string;
  description: string;
  tags?: string[];
};

export function getProducts(): Product[] {
  const data = fs.readFileSync(productsFile, 'utf-8');
  return JSON.parse(data || '[]');
}

export type Review = {
  productId: number;
  userId?: number;
  username: string;
  comment: string;
  rating?: number;
  date: string;
};

export function getReviews(): Review[] {
  const data = fs.readFileSync(reviewsFile, 'utf-8');
  return JSON.parse(data || '[]');
}

export function saveReviews(reviews: Review[]) {
  fs.writeFileSync(reviewsFile, JSON.stringify(reviews, null, 2));
}

export type CartItem = {
  id: number;
  name: string;
  price: number;
  userId: number;
  quantity: number;
};

export function getCart(): CartItem[] {
  return JSON.parse(fs.readFileSync(cartFile, 'utf-8') || '[]');
}

export function saveCart(cart: CartItem[]) {
  fs.writeFileSync(cartFile, JSON.stringify(cart, null, 2));
}

export type WishlistItem = {
  id: number;
  name: string;
  price: number;
  userId: number;
};

export function getWishlist(): WishlistItem[] {
  return JSON.parse(fs.readFileSync(wishlistFile, 'utf-8') || '[]');
}

export function saveWishlist(wishlist: WishlistItem[]) {
  fs.writeFileSync(wishlistFile, JSON.stringify(wishlist, null, 2));
}