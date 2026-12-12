# Vendas com sócio — Cloudflare Pages + D1

```
public/index.html              app (mobile)
functions/api/[[path]].js      API (Pages Functions)
schema.sql                     tabela do banco D1
wrangler.toml                  configuração
```

## Subir pelo terminal (wrangler)

```bash
npm install -g wrangler
wrangler login

# 1. Criar o banco e copiar o "database_id" que aparecer para o wrangler.toml
wrangler d1 create vendas-db

# 2. Criar a tabela
wrangler d1 execute vendas-db --remote --file=schema.sql

# 3. Criar o projeto e publicar
wrangler pages project create vendas-socios --production-branch main
wrangler pages deploy

# 4. Definir o PIN que você e seu sócio vão usar
wrangler pages secret put APP_PIN --project-name vendas-socios

# 5. Publicar de novo para o PIN valer
wrangler pages deploy
```

O site fica em https://vendas-socios.pages.dev

## Subir pelo GitHub (alternativa)

1. Suba esta pasta para um repositório no GitHub.
2. Cloudflare → Workers & Pages → Create → Pages → Connect to Git → escolha o repositório.
   Build command: (vazio) · Build output directory: `public`
3. Storage & Databases → D1 → Create `vendas-db` → aba Console → cole o conteúdo de `schema.sql` e execute.
4. No projeto Pages → Settings → Bindings → Add → D1 database: nome `DB`, banco `vendas-db`.
5. Settings → Variables and Secrets → Add → `APP_PIN` (tipo Secret) com o PIN de vocês.
6. Deployments → Retry deployment.

## Testar local

```bash
wrangler d1 execute vendas-db --local --file=schema.sql
echo 'APP_PIN=1234' > .dev.vars
wrangler pages dev
```
