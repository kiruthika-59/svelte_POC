import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import fs from 'fs';
import path from 'path';

const filePath = path.resolve('data/order.json');

export const POST: RequestHandler = async ({ request }) => {
  try {
    const body = await request.json();

    let orders = [];

    if (fs.existsSync(filePath)) {
      const fileData = fs.readFileSync(filePath, 'utf-8');
      orders = fileData ? JSON.parse(fileData) : [];
    }

    const newOrder = {
      id: Date.now(),
      ...body,
      date: new Date().toISOString()
    };

    orders.push(newOrder);

    fs.writeFileSync(filePath, JSON.stringify(orders, null, 2));

    return json({ success: true });

  } catch (err) {
    console.error(err);
    return json({ error: 'Failed to save order' }, { status: 500 });
  }
};

export const GET: RequestHandler = async () => {
  try {
    if (!fs.existsSync(filePath)) return json([]);

    const data = fs.readFileSync(filePath, 'utf-8');
    return json(JSON.parse(data));

  } catch {
    return json({ error: 'Failed to load orders' }, { status: 500 });
  }
};