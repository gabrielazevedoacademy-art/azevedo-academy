/*
  Testes de regressão: cada bug corrigido ganha um teste aqui para não voltar.
  Uso: npm run build && npm run test:regression
  Requer o pacote "playwright" (global ou instalado) com o Chromium.
*/
const { spawn } = require('node:child_process');
const { chromium } = require('playwright');

const PORT = 3210;
const BASE = `http://localhost:${PORT}`;

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

/* ---------- Testes ---------- */

test('Página inicial abre com o título e o link do YouTube', async (browser) => {
  const page = await browser.newPage();
  const r = await page.goto(BASE + '/');
  if (r.status() !== 200) throw new Error('status ' + r.status());
  if (!(await page.getByRole('heading', { name: 'O futuro já chegou.' }).count())) throw new Error('título ausente');
  if (!(await page.locator('a[href*="youtube.com"]').count())) throw new Error('link do YouTube ausente');
});

// 20/12/2026: o site virou página provisória; endereços antigos não podem quebrar
test('Endereços antigos mostram a página provisória com 404', async (browser) => {
  const page = await browser.newPage();
  for (const p of ['/entrar', '/cursos/aulas-no-youtube', '/materiais', '/admin', '/influencer-com-ia']) {
    const r = await page.goto(BASE + p);
    if (r.status() !== 404) throw new Error(`${p} status ${r.status()}`);
    if (!(await page.getByText('Esta página saiu do ar.').count())) throw new Error(`${p} sem a página provisória`);
  }
});

test('Prévia de compartilhamento, sitemap e robots', async () => {
  const html = await (await fetch(BASE + '/')).text();
  const og = html.match(/<meta property="og:image" content="([^"]+)"/);
  if (!og) throw new Error('sem og:image');
  if (!(await fetch(BASE + new URL(og[1]).pathname)).ok) throw new Error('imagem de prévia não abre');
  if (!/Sitemap:/.test(await (await fetch(BASE + '/robots.txt')).text())) throw new Error('robots.txt incompleto');
  if (!(await (await fetch(BASE + '/sitemap.xml')).text()).includes('<loc>')) throw new Error('sitemap.xml ausente');
});

/* ---------- Execução ---------- */

async function waitServer() {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(BASE + '/')).ok) return; } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('servidor não subiu (rodou npm run build?)');
}

(async () => {
  const server = spawn('npx', ['next', 'start', '-p', String(PORT)], { stdio: 'ignore', detached: true });
  let failed = 0;
  try {
    await waitServer();
    const browser = await chromium.launch();
    for (const t of tests) {
      try { await t.fn(browser); console.log(`✓ ${t.name}`); }
      catch (e) { failed++; console.log(`✗ ${t.name}\n    ${e.message.split('\n')[0]}`); }
    }
    await browser.close();
  } finally {
    try { process.kill(-server.pid); } catch {}
  }
  console.log(failed ? `\n${failed} teste(s) falharam` : `\nTodos os ${tests.length} testes passaram`);
  process.exit(failed ? 1 : 0);
})();
