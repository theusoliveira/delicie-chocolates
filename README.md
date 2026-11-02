# 🍫 Deliciê Chocolates — Sistema de Gestão

SaaS de gestão para a Deliciê Chocolates com 4 módulos: **Vendas**, **Compras**, **Produtos** e **Cotações**, além de um painel inicial com o resumo do mês.

## Stack
- **Next.js 16** (App Router, Server Components, Server Actions, Turbopack)
- **React 19** (`useActionState`, `useFormStatus`)
- **Tailwind CSS v4** (tema “cacau & rosa” em `src/app/globals.css`)
- **Neon** (Postgres serverless) + **Drizzle ORM**
- **Zod 4** para validação no servidor · **lucide-react** para ícones

## Como rodar
1. Requisitos: Node.js 20.9+ (recomendado 22 LTS).
2. Crie um projeto em https://console.neon.tech e copie a *connection string* (botão **Connect**).
3. No terminal:
   ```bash
   npm install
   cp .env.example .env        # cole sua DATABASE_URL no .env
   npm run db:push             # cria as tabelas no Neon
   npm run db:seed             # (opcional) dados de exemplo
   npm run dev
   ```
4. Acesse http://localhost:3000

## Como funciona
| Menu | O que faz |
|---|---|
| **Produtos** | Catálogo do que é vendido (nome, preço, unidade). Clique no status para ativar/desativar. Produtos com vendas não são apagados, só desativados. |
| **Vendas** | Venda com vários itens; o preço é preenchido pelo cadastro, mas pode ser ajustado. Venda + itens são gravados numa única transação. |
| **Compras** | Cadastro de insumos (chocolate, leite condensado, embalagens…) e registro de compras. Opcionalmente salva o preço pago no histórico de cotações. |
| **Cotações** | Histórico de preços de insumos e produtos, com variação percentual em relação à cotação anterior do mesmo item. |

## Estrutura
```
src/
├── app/            # rotas: / , /vendas, /compras, /produtos, /cotacoes
├── actions/        # Server Actions por domínio (validação Zod + Drizzle)
├── components/     # UI (server) e formulários (client)
├── db/             # schema Drizzle, conexão Neon e seed
└── lib/            # queries, validação e formatação (R$, datas)
```

## Comandos do banco
- `npm run db:push` — sincroniza o schema com o Neon (ideal no início)
- `npm run db:generate` + `npm run db:migrate` — migrações versionadas (ideal em produção)
- `npm run db:studio` — interface visual do banco

## Próximos passos sugeridos
- **Autenticação** (ex.: Better Auth ou Clerk) antes de publicar — hoje o sistema não tem login.
- Ficha técnica: ligar produtos aos insumos para calcular custo e margem.
- Deploy na Vercel com a integração nativa do Neon.
