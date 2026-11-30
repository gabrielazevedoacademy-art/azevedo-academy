import 'server-only';
import { createClient } from '@supabase/supabase-js';
import type { CatalogItem } from '@/lib/catalog';
import { SUPABASE_KEY, SUPABASE_URL } from '@/lib/supabase/env';

const anon = () => createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
const soon = (item: CatalogItem): CatalogItem => ({ ...item, href: undefined, comingSoon: true });

/*
  Cards de cursos: seguem a ordem do painel, usam o link de venda (Kiwify) quando definido
  e mostram "Em breve" enquanto o curso da plataforma não estiver publicado, para ninguém cair numa tela vazia.
  Se o banco não responder, mantém o arquivo como está.
*/
export async function orderCourses(items: CatalogItem[]) {
  try {
    const { data, error } = await anon().rpc('course_order');
    if (error) return items;
    const rows = (data ?? []) as { slug: string; external_url: string | null; published: boolean }[];
    const bySlug = new Map(rows.map((r, i) => [r.slug, { ...r, rank: i }]));
    return items
      .map((item) => {
        const row = item.slug ? bySlug.get(item.slug) : undefined;
        if (!row) return item;
        if (row.external_url) return { ...item, href: row.external_url, comingSoon: false };
        if (item.href?.startsWith('/cursos/') && !row.published) return soon(item);
        return item;
      })
      .map((item, i) => ({ item, key: item.slug && bySlug.has(item.slug) ? bySlug.get(item.slug)!.rank : 1000 + i }))
      .sort((a, b) => a.key - b.key)
      .map((x) => x.item);
  } catch {
    return items;
  }
}

// Ferramentas: a "Biblioteca de prompts" mostra "Em breve" até o primeiro material ser publicado
export async function prepareTools(items: CatalogItem[]) {
  if (!items.some((i) => i.href === '/materiais')) return items;
  try {
    const { count, error } = await anon().from('materials').select('id', { count: 'exact', head: true }).eq('is_published', true);
    if (error || count === null) return items;
    return count > 0 ? items : items.map((i) => (i.href === '/materiais' ? soon(i) : i));
  } catch {
    return items;
  }
}
