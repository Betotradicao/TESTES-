# Tradição

Cliente de supermercado **loja única**, hospedado na VPS 46. É o cliente de **referência/desenvolvimento** — funcionalidades novas costumam ser testadas aqui primeiro.

## 📊 Dados Básicos
- **VPS:** `46.202.150.64` (alias SSH: `vps2-hostinger`)
- **Diretório:** `/root/clientes/tradicao`
- **Containers:** `prevencao-tradicao-frontend`, `prevencao-tradicao-backend`, `prevencao-tradicao-postgres`
- **Portas:** Frontend 3903, Backend 4903, Postgres 6303, MinIO 9903/10003

## 🔌 ERP
- Usa [[../arquitetura/oracle-intersolid|Oracle Intersolid]]
- Schema: `INTERSOLID`

## ⭐ Particularidades
- **Loja única** (diferente de [[supervital|SuperVital]] que é multi-loja)
- É a "rede local" do usuário — mais fácil de testar na hora
- Primeiro cliente a receber novos deploys geralmente
- **PLU de balança = 5 dígitos** (ver seção EAN abaixo)

## 🔢 EAN de balança — usa **5 dígitos** de PLU
Formato do EAN-13 que a balança gera:
```
2 + PLU(5) + valor(6) + DV(1) = 13 dígitos
```
Cada cliente é configurado diferente: Tradição usa 5, SuperVital e Nunes usam 6.

## 🌳 Árvore de categorias — o export de produtos NÃO mostra tudo (06/11/2026)
O CSV "Descrição Seção/Grupo/SubGrupo" exportado do ERP só traz **553** subgrupos; o sistema
tem **627**. Faltam os vazios e as seções inteiras de uso interno. Fonte certa = Oracle:
`scripts/arvore-e-uso-consumo-oracle.js` (SELECT só, roda no container do backend).

Seções que só aparecem pelo Oracle:
- **18 USO INTERNO SUPRIMENTOS** — embalagens (sacolas, bandejas e formas, bobinas, outros),
  limpeza, manutenção (elétrico/hidráulico, refrigeração, informática), escritório,
  marketing, ferramentas de trabalho, combustível, gás-carvão, comodato
- **19 USO INTERNO ATIVO IMOBILIZADO** > EQUIPAMENTOS (equipamentos / maquinários)
- **999 Á DEFINIR > A DEFINIR > A DEFINIR** (com acento no Á da seção)
- Insumos: PADARIA > PRODUÇÃO PRÓPRIA > INSUMOS DE PRODUÇÃO; AÇOUGUE > INSUMOS DE PRODUÇÃO > TEMPEROS

**Prefixos de descrição de uso interno** (padrão da casa):
`SUPRE EMB` embalagem · `SUPRE LIMP` limpeza · `SUPRE ADM` escritório · `SUPRE MKT` marketing ·
`SUPRE USO INT` ferramenta/manutenção/gás · `SUPRE CMDT` comodato · `ATV` ativo/equipamento ·
`PRD P` insumo padaria · `PRD A` insumo açougue · `FLV (INSUMO)` insumo hortifruti.
⚠️ `(PRD)` no meio da descrição = **produção própria de venda** (receita do açougue), não uso.

## 🚀 Deploy
Ver [[../arquitetura/deploy|Deploy Multi-Tenant]].

## 🏷️ Tags
#cliente #oracle #loja-unica #vps46 #rede-local
