import { json, type RequestHandler } from '@sveltejs/kit';
import { getUsers } from '$lib/db';

export const POST: RequestHandler = async ({ request }) => {
  const { email, password } = await request.json();

  if (!email || !password) {
    return json({ error: 'Email and password required' }, { status: 400 });
  }

  const users = getUsers(); 

  const user = users.find(
    (u) => u.email === email && u.password === password
  );

  if (!user) {
    return json({ error: 'Invalid credentials' }, { status: 401 });
  }

  return json({
    message: 'Login successful',
    user
  });
};