# Roteiro — Orlando 2026

App web mobile-first para a viagem em família a Orlando: lista ordenada de paradas por dia, checks, gastos por orçamento e sync na nuvem.

## Modelo

Cada dia tem paradas ordenadas; cada parada aponta para um **local** único (com categoria: hotel, alimentação, compras, lazer, transporte). Não há mais campos Manhã / Tarde / Noite.

Fonte da verdade: planilha revisada (`scripts/Orlando-2026_revisado.xlsx`). Schema SQL de referência: `supabase/roteiro_paradas.sql`.

## Como usar

```bash
npm install
cp .env.example .env   # opcional: ligar sync compartilhado
npm run dev
```

### Sync da família (recomendado)

Sem `.env`, o app funciona **só neste aparelho**.  
Com Supabase configurado, checks e gastos ficam no banco com login — qualquer um da família no site vê a mesma atualização em tempo real.

Passo a passo: **[SYNC.md](./SYNC.md)** (também compara Excel/OneDrive vs Supabase).

### Abas

- **Hoje** — dia ativo + widgets de orçamento
- **Roteiro** — todos os dias com paradas e checks
- **Gastos** — Marcos / Dielen / Helena / Alimentação / Outros
- **Locais** — catálogo único por categoria
- **Dicas** — produtos e serviços com texto + foto (editáveis no app)
- **Parques** — filas ao vivo
- **Excel** — baixar/reimportar o roteiro (formato Seq / Ordem no dia / Local / Status)

### Orçamentos (topo)

Tetos canônicos em **US$** (Marcos 1.600 · Alimentação 1.700 · Outros 500). O equivalente em **R$** usa o **câmbio do dia** (PTAX comercial, com fallback Wise / 5,15).

### Moeda

Gastos são gravados em **US$** (valor digitado). O equivalente em **R$** na interface usa o **câmbio do dia** (PTAX comercial → Wise → 5,15) tanto no lançamento quanto na home/orçamentos.

## Scripts

- `npm run dev` — desenvolvimento
- `npm run build` — build de produção
- `npm run preview` — preview do build
