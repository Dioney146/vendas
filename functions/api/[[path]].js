// API do app de vendas — Cloudflare Pages Functions + D1
// Rotas:
//   GET    /api/all              -> { produtos:[{id,data}], vendas:[{id,data}] }
//   PUT    /api/:colecao/:id     -> grava (cria ou substitui) o item
//   DELETE /api/:colecao/:id     -> apaga o item
// Toda requisição precisa do header "x-pin" igual à variável APP_PIN.

const COLECOES = new Set(['produtos', 'vendas']);

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

function pinOk(request, env) {
  const esperado = String(env.APP_PIN || '');
  const recebido = request.headers.get('x-pin') || '';
  if (!esperado || recebido.length !== esperado.length) return false;
  let diff = 0;
  for (let i = 0; i < esperado.length; i++) diff |= esperado.charCodeAt(i) ^ recebido.charCodeAt(i);
  return diff === 0;
}

export async function onRequest({ request, env, params }) {
  if (!env.DB) return json({ erro: 'Banco D1 não configurado (binding DB)' }, 500);
  if (!pinOk(request, env)) return json({ erro: 'PIN incorreto' }, 401);

  const partes = Array.isArray(params.path) ? params.path : params.path ? [params.path] : [];
  const metodo = request.method;

  // GET /api/all
  if (metodo === 'GET' && partes.length === 1 && partes[0] === 'all') {
    const { results } = await env.DB.prepare('SELECT col, id, data FROM itens').all();
    const out = { produtos: [], vendas: [] };
    for (const r of results) {
      if (out[r.col]) out[r.col].push({ id: r.id, data: JSON.parse(r.data) });
    }
    return json(out);
  }

  if (partes.length !== 2 || !COLECOES.has(partes[0])) return json({ erro: 'Rota não encontrada' }, 404);
  const [col, id] = partes;
  if (!id || id.length > 64) return json({ erro: 'ID inválido' }, 400);

  if (metodo === 'PUT') {
    let corpo;
    try {
      corpo = await request.json();
    } catch {
      return json({ erro: 'JSON inválido' }, 400);
    }
    if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) return json({ erro: 'Corpo inválido' }, 400);
    const texto = JSON.stringify(corpo);
    if (texto.length > 10000) return json({ erro: 'Item grande demais' }, 413);
    await env.DB.prepare(
      `INSERT INTO itens (col, id, data, atualizado) VALUES (?1, ?2, ?3, ?4)
       ON CONFLICT(col, id) DO UPDATE SET data = excluded.data, atualizado = excluded.atualizado`
    )
      .bind(col, id, texto, Date.now())
      .run();
    return new Response(null, { status: 204 });
  }

  if (metodo === 'DELETE') {
    await env.DB.prepare('DELETE FROM itens WHERE col = ?1 AND id = ?2').bind(col, id).run();
    return new Response(null, { status: 204 });
  }

  return json({ erro: 'Método não permitido' }, 405);
}
