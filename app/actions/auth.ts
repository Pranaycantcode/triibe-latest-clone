'use server';

import prisma from '@/lib/prisma';
import { getSession, signSession, setSessionCookie, clearSessionCookie } from '@/lib/session';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function logoutAction() {
  await clearSessionCookie();
  redirect('/login');
}

export async function updateUserNameAction(formData: FormData) {
  const session = await getSession();
  if (!session) return;

  const name = (formData.get('name') as string)?.trim();
  if (!name) return;

  const updatedUser = await prisma.user.update({
    where: { id: session.userId },
    data: { name },
  });

  const newToken = await signSession({
    userId: updatedUser.id,
    email: updatedUser.email,
    name: updatedUser.name,
  });

  await setSessionCookie(newToken);
  revalidatePath('/mytriibe');
}