---
name: nextjs-app-router
description: Usa este skill cuando trabajes con Next.js 15 App Router: define la frontera entre Server Components y Client Components, implementa Server Actions para mutaciones, maneja cookies con next/headers y configura el middleware de protección de rutas (/admin y /cuenta).
---

# Skill: Next.js App Router

## Arquitectura de Componentes

### Server Components (por defecto)
Usa Server Components para todo lo que no requiera interactividad del cliente:

export default async function HomePage() {
  const supabase = createClient();
  const { data: content } = await supabase
    .from("content_items")
    .select("*")
    .eq("status", "published");

  return <main>{/* render */}</main>;
}

### Client Components
Usa 'use client' solo cuando sea necesario:

'use client';

import { useState } from "react";

export function InteractiveButton() {
  const [clicked, setClicked] = useState(false);
  return <button onClick={() => setClicked(true)}>Click</button>;
}

## Server Actions

'use server';

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function createContentItem(formData: FormData) {
  const supabase = createClient();
  const { error } = await supabase.from("content_items").insert({
    title: formData.get("title"),
    status: "draft",
  });

  if (error) throw error;
  revalidatePath("/admin/content");
}

## Cookies con next/headers

import { cookies } from "next/headers";

const cookieStore = cookies();
const token = cookieStore.get("sb-access-token")?.value;

Nota: cookies() es async en Next.js 15.

## Middleware de Protección de Rutas

import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          response.cookies.set({ name, value: "", ...options });
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  if (request.nextUrl.pathname.startsWith("/admin") && !user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (request.nextUrl.pathname.startsWith("/cuenta") && !user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/cuenta/:path*"],
};

## Reglas de Uso

1. Predetermina Server Components; agrega 'use client' solo cuando sea estrictamente necesario.
2. Las mutaciones de datos van en Server Actions.
3. Usa next/headers (cookies) en el servidor, nunca document.cookie en Server Components.
4. Middleware protege rutas privadas y valida sesión de Supabase.
5. Usa revalidatePath después de mutaciones para invalidar caché.
