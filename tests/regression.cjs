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

// 22/12/2026: a página inicial deixou de ser provisória e virou o portfólio (título novo)
test('Página inicial abre com o título e o link do YouTube', async (browser) => {
  const page = await browser.newPage();
  const r = await page.goto(BASE + '/');
  if (r.status() !== 200) throw new Error('status ' + r.status());
  if (!(await page.getByRole('heading', { name: /Azevedo Academy/ }).count())) throw new Error('título ausente');
  if (!(await page.locator('a[href*="youtube.com"]').count())) throw new Error('link do YouTube ausente');
});

// 22/12/2026: toda capa e vídeo citado pela página precisa existir (um arquivo esquecido deixa um card preto)
test('Todos os vídeos e capas do portfólio existem', async (browser) => {
  // a galeria é montada por script, então os arquivos são lidos da página já carregada
  const page = await browser.newPage();
  await page.route(/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/, (r) => r.abort());
  await page.goto(BASE + '/');
  const html = await page.evaluate(() => document.documentElement.outerHTML + ' ' + [...document.querySelectorAll('[src],[data-src],[poster]')].map((e) => [e.getAttribute('src'), e.dataset.src, e.getAttribute('poster')].join(' ')).join(' '));
  const files = [...new Set(html.match(/media\/[a-z0-9-]+\.(?:mp4|jpg|webp)/g) || [])];
  if (files.length < 20) throw new Error('poucos arquivos encontrados: ' + files.length);
  const missing = [];
  for (const f of files) { const res = await fetch(BASE + '/' + f, { method: 'HEAD' }); if (!res.ok) missing.push(f); }
  if (missing.length) throw new Error('faltando: ' + missing.join(', '));
});

// 22/12/2026: a abertura não pode depender de clique; o ZOB se apresenta sozinho e sem erros de script
test('Abertura: o ZOB se apresenta sozinho, sem erros na página', async (browser) => {
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/, (r) => r.abort());
  await page.goto(BASE + '/');
  await page.waitForFunction(() => document.querySelector('#bubble')?.textContent === 'Oi! Eu sou o ZOB.', null, { timeout: 8000 });
  await page.waitForFunction(() => document.documentElement.classList.contains('dark'), null, { timeout: 15000 });
  if (await page.locator('#composer').isVisible()) throw new Error('a caixa do prompt não devia aparecer');
  if (errs.length) throw new Error('erros: ' + errs.join(' | '));
});

// 22/12/2026: botão do comercial nos cursos precisa abrir o WhatsApp certo com a mensagem pronta
test('Botão do WhatsApp do comercial com número e mensagem', async (browser) => {
  const page = await browser.newPage();
  await page.route(/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/, (r) => r.abort());
  await page.goto(BASE + '/');
  const href = await page.locator('#aprenda a.wa').getAttribute('href');
  const u = new URL(href);
  if (u.hostname !== 'wa.me' || u.pathname !== '/555491938200') throw new Error('número errado: ' + href);
  if (u.searchParams.get('text') !== 'Olá! Vim do site da Azevedo Academy e quero saber mais sobre os cursos.') throw new Error('mensagem errada: ' + u.searchParams.get('text'));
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
