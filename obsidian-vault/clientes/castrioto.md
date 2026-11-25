# Castrioto (Mercado Castrioto II)

Loja nova que o Roberto assumiu em nov/2026 (São José dos Campos, CNPJ 68.568.844/0001-77).
O cadastro dela foi **reclassificado na árvore do Tradição** (seção > grupo > subgrupo) e as
descrições reescritas no **padrão Tradição abreviado** (`AMAC CONC CONFORT 500ML`).

## 🖥️ Onde roda (25/11/2026)
VPS **31.97.82.235** (SSH `vps-prevencao`, hostname "TradicaoSJC") — **não é a VPS 46**.
A Castrioto já tem lá: **Radar 360** (`/opt/radar360/clientes/castrioto`, containers
`radar-castrioto-*`) e **Garimpa Fácil** (`/opt/garimpafacil/clientes/castrioto`,
`castrioto-*`). O **Prevenção no Radar** entra pelo instalador em `/root/clientes/castrioto`
(`prevencao-castrioto-*`, rede `castrioto_network`), domínio `castrioto.prevencaonoradar.com.br`.
VPS apertada: 2 núcleos, 8GB, disco 77% — UFW **ativo** (diferente da 46).

## 📦 Cadastro (06/11/2026)
- Export do ERP: `cadastro/LISTAGEM DE PRODUTOScastrioto.csv` — **latin1, `;`, cabeçalho na
  linha 5** (4 linhas de cabeçalho da empresa antes). Colunas Marcas/Segmento vêm vazias.
- **9.858 itens que o Tradição não vende** — só 9 EAN em comum. Classificação é 100% por descrição.
- Resultado: `cadastro/Castrioto-COMPLETA-classificacao.xlsx` (original intocada na col. D,
  nova em amarelo na E, confiança, categoria nova sugerida, aba Uso e Consumo).
  7.378 alta / 1.829 média / 467 baixa / 184 uso e consumo.

## ⭐ Particularidades do cadastro
- **ZANNI** (bijuteria/maquiagem, 46 itens): vem como `420098-BRINCO ARGOLA ZANNI`, às vezes
  `Z1300262-...` ou com "ZANNI" cortado (`...ZA`, `...ZANN`). **Regra do Roberto:**
  `UTL ZANNI <nome> <numero>` em BAZAR > UTILIDADE E OUTROS > **CHUVEIRO** — de propósito,
  pra achar todos juntos e mover depois pelo sistema.
- Mistura mercadoria com **uso e consumo da loja** (etiqueta/bobina de balança, bandeja de
  isopor, freezer, mistura de bolo 5KG, ferragem de manutenção) — ver regra de uso interno abaixo.
- Vende o que o Tradição **não tem categoria**: papelaria (100), flores e plantas (91),
  esmalte (80), ferragens (44), vestuário/calçados, piscina, carnaval, queijos especiais.
  ⛔ **Roberto (06/11): NÃO cria categoria nova** — tudo vai no subgrupo existente mais
  próximo (confiança baixa). Coluna "categoria nova" foi tirada da planilha.
- **Uso e consumo vai pras seções de USO INTERNO do Tradição** (não aba separada), com os
  prefixos da casa: `PRD P` insumo padaria, `SUPRE EMB` embalagem, `SUPRE USO INT`
  ferramenta/manutenção/elétrico, `ATV` equipamento — ver [[tradicao]] "Árvore de categorias".
  257 itens. Exceção: display NEDO e itens de varejo com EAN = mercadoria.
- **Flores e plantas** (81): todas em HORT FRUTI > HORTALIÇAS > FLORES com prefixo `FLV`.
- A árvore certa é a do **Oracle (627 subgrupos)**, não a do CSV (553): ela tem ESMALTES,
  BACALHAU, MANTEIGA SEM SAL, RAÇÃO PARA AVES etc. que tiraram itens da confiança baixa.
- **`FEIR.`** (79 itens, todos EAN 789 — utensílios Santana/Jaguar/Ercaplast). **Regra do
  Roberto:** `UTL FEIR <produto>` em BAZAR > UTENSILIOS E ITENS PARA CASA > UTENSILIOS DIVERSOS.
  Cuidado: "FEIRANTE" (bacia feirante) é nome de produto, não o prefixo.
- `CB` / `CN` / `CP` (120 itens, deduzido: cesta Básica / Natal / Páscoa — componentes de
  montar cesta, quase todos **código interno**). **Regra do Roberto: NÃO mexer** — ficam com
  o grupo que já têm na Castrioto, numa aba "Não alterar", fora da subida.

## ⚠️ Antes de subir no sistema
- Seção/grupo/subgrupo **precisam existir letra por letra** no Tradição, senão a importação
  trava. O gerador confere contra o CSV original — inclusive 2 nomes com **espaço duplo**
  no Tradição: `TRATAMENTO PARA  FACE` e `CREME  DE CEBOLA`.
- O único "FLORES" do Tradição (`HORT FRUTI > HORTALIÇAS > FLORES`) contém salsão e
  almeirão — nome errado, **não serve** para flor.

## 🛠️ Como refazer
Scripts em `scripts/classificar-cadastro/` (paths apontam pro scratchpad da sessão de
06/11 — ajustar): `prepara.py` (árvore + 5 vizinhos por palavra) → `lotes_full.py` (lotes de 250)
→ agentes seguindo `instrucoes.md` → `planilha.py` (junta, regra Zanni, unifica categorias
novas, valida contra o Tradição). Os vizinhos por palavra **sozinhos erram feio**
("CHOC MILKA" → achocolatado); quem decide é a leitura do agente.

## 🏷️ Tags
#cliente #cadastro #classificacao
