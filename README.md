# Vendas com sócio — Cloudflare Workers + D1

```
public/index.html     app (mobile)
src/worker.js         API + entrega do site
schema.sql            tabela do banco D1
wrangler.toml         configuração (nome do Worker, pasta do site, banco)
```

## Configuração (uma vez)

1. **Banco D1** `vendas-db`: no Console, execute o conteúdo de `schema.sql`.
2. **wrangler.toml**: troque `COLE_AQUI_O_ID_DO_BANCO` pelo Database ID
   (Storage & Databases → D1 → vendas-db → o ID aparece no topo da página).
3. **PIN**: Worker `sales` → Settings → Variables and Secrets → Add →
   tipo **Secret**, nome `APP_PIN`, valor = PIN combinado com o sócio.

Cada commit na branch `main` do GitHub publica o site sozinho.

## Testar local

```bash
npx wrangler d1 execute vendas-db --local --file=schema.sql
echo 'APP_PIN=1234' > .dev.vars
npx wrangler dev
```
