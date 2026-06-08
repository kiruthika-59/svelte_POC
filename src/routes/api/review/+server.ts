import { json } from '@sveltejs/kit';
import fs from 'fs';
import path from 'path';
import type {  RequestHandler } from '@sveltejs/kit';

const filePath = path.resolve('data/reviews.json');
let reviews: any[] = [];
export async function GET() {
  const data = fs.readFileSync(filePath, 'utf-8');
  reviews = JSON.parse(data);
  return json(reviews);
}

export const POST: RequestHandler = async ({ request }) => {
  try {
    const newReview = await request.json();

    const data = fs.readFileSync(filePath, 'utf-8');
    const reviews = JSON.parse(data);

    const alreadyReviewed = reviews.some(
      (r: any) =>
        r.productId === newReview.productId &&
        r.userId === newReview.userId
    );

    if (alreadyReviewed) {
      return json(
        { error: "You already reviewed this product" },
        { status: 400 }
      );
    }

    reviews.push({
      ...newReview,
      date: new Date().toLocaleString()
    });

    fs.writeFileSync(filePath, JSON.stringify(reviews, null, 2));

    return json({ message: "Review added" });
  } catch (err) {
    return json({ error: "Failed to save review" }, { status: 500 });
  }
};

export const DELETE: RequestHandler = async ({ request }) => {
    try {
        const { productId, userId } = await request.json();

        const data = fs.readFileSync(filePath, 'utf-8');
        let reviews = JSON.parse(data);

        const initialLength = reviews.length;

        reviews = reviews.filter(
            (r: any) => !(r.productId === productId && r.userId === userId)
        );

        if (reviews.length === initialLength) {
            return json({ error: "Review not found" }, { status: 404 });
        }

        fs.writeFileSync(filePath, JSON.stringify(reviews, null, 2));

        return json({ message: "Deleted successfully" });

    } catch (err) {
        return json({ error: "Delete failed" }, { status: 500 });
    }
};