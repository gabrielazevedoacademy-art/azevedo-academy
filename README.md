# Azevedo Academy

Portfólio da Azevedo Academy (azevedoacademy.com.br), feito em Next.js e publicado pela Vercel a cada envio para a branch `main`.

## Como a página inicial funciona

- `portfolio/src.html`: a página inteira (abertura com o ZOB, logo 3D com three.js, destaques, trabalhos, sobre, cursos e links).
- `portfolio/build.py`: gera `public/portfolio.html` com os metadados e as imagens do ZOB embutidas. Rode `python3 portfolio/build.py` depois de editar.
- `public/media`: vídeos completos, trechos de destaque (sem som) e capas.
- `next.config.ts` reescreve `/` para `/portfolio.html`. Outras rotas antigas mostram a página "Esta página saiu do ar." com 404.

A versão anterior completa (plataforma de cursos, biblioteca de materiais e painel, com Supabase) está guardada na branch `backup-site-plataforma-2026-11`.

## Rodar localmente

```bash
npm install
npm run dev
```
