'use server';

import { createClient } from '@/lib/supabase/server';

export type ContactResult = { success: true } | { error: string };

export async function sendContactMessage(formData: FormData): Promise<ContactResult> {
  const name = String(formData.get('name') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim();
  const message = String(formData.get('message') ?? '').trim();

  if (!name || !email || !message) {
    return { error: 'Completa todos los campos para enviar el mensaje.' };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'El correo electrónico no es válido.' };
  }

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return {
      error:
        'El formulario aún no está conectado a la base de datos. Escríbenos a hello@plataforma3.org.',
    };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.from('contact_messages').insert({ name, email, message });

    if (error) {
      return { error: `No se pudo enviar el mensaje: ${error.message}` };
    }

    return { success: true };
  } catch {
    return {
      error: 'No se pudo enviar el mensaje. Inténtalo de nuevo o escríbenos a hello@plataforma3.org.',
    };
  }
}
