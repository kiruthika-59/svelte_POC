import { json, type RequestHandler } from '@sveltejs/kit';
import { getUsers, saveUsers, type User } from '$lib/db';

export const POST: RequestHandler = async ({ request }) => {
  const { name, email, phone, password } = await request.json();

  let users = getUsers(); 

  const existingUser = users.find((u) => u.email === email);
  if (existingUser) {
    return json({ error: 'Email already exists' }, { status: 400 });
  }

  const newUser: User = {
    id: Date.now(), 
    name,
    email,
    phone,
    password
  };

  users.push(newUser);

  saveUsers(users); 

  return json({ message: 'User created successfully' });
};