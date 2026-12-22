# Azevedo Academy

Portfólio da Azevedo Academy (Next.js 16 + Vercel). Push em `main` publica em azevedoacademy.com.br.
A página inicial é estática: edite `portfolio/src.html` e rode `python3 portfolio/build.py` (gera `public/portfolio.html`; `/` é reescrito para ela em `next.config.ts`). Vídeos e capas ficam em `public/media`.
Textos do site em português do Brasil. Nunca colocar chaves secretas no código.
Em 20/12/2026 o site foi zerado; a versão completa anterior (com Supabase) está na branch `backup-site-plataforma-2026-11`.

## Regra de regressão (obrigatória)

1. Ao corrigir um bug, adicione um teste em `tests/regression.cjs` que falharia sem a correção (comente data e sintoma).
2. Antes de todo push: `npm run build && npm run test:regression`. Só publique com todos passando.
3. Nunca apague ou afrouxe um teste existente para fazê-lo passar; corrija o código.
