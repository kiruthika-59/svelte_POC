import { json, type RequestHandler } from '@sveltejs/kit';
import type { User } from '../../../lib/db';
 
export const GET: RequestHandler = async () => {
  return json([] as User[]);
};