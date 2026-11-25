# Onde paramos

## 25/11/2026 — Instalador v5.6 pra subir a Castrioto 🟡
- `InstaladorVPS/install-multitenant.sh` atualizado (minio interno, não apaga cliente
  existente, não liga ufw, init:true) → [[bugs-resolvidos/2026-03-instalador-v5]]
- Testado: sintaxe + guarda de cliente existente + guarda de firewall (local; o teste na VPS
  foi bloqueado pelo modo automático).
- ⚠️ Roberto rodou o instalador ANTIGO (v5.5, do GitHub) na 31 antes do push → Castrioto no ar
  (5 containers healthy) mas com `minio_endpoint=31.97.82.235` / `minio_port=9111` (bomba-relógio
  do restart). ⏳ Corrigir pra `prevencao-castrioto-minio`/`9000` — bloqueado no modo automático.
- **first-setup voltou** num cliente novo: `setup.controller.ts` pedia setup quando "só existe o
  master". Corrigido local: `needsSetup = totalUsers === 0` (master é criado no boot → vai pro
  login; admin do cliente entra pelo link de 1º acesso, fluxo de mai/2026).
- ⏳ **Falta OK do Roberto pra commit + push na TESTE** (instalador + setup.controller) e depois
  deploy do backend da Castrioto na 31.
- ✅ Vai na VPS **31.97.82.235** (alias `vps-prevencao`, host "TradicaoSJC") — DNS já aponta.
  Não é VPS nova: roda Radar360 e Garimpa da Castrioto (`/opt/radar360|garimpafacil/clientes/castrioto`),
  ClubTradMais, Central, Evolution. UFW **ativo**. 2 núcleos, 8GB (4,5 livres), disco 77%.
  Sem conflito de nome (redes radar-/garimpa-castrioto_default; nossa = castrioto_network).
  Instalador ganhou `vps_key` pelo 1º octeto do IP ("31") — o clientes.json dela tinha "46" errado.

## 06/11/2026 — Castrioto: classificar ~9.858 itens na árvore do Tradição 🟡

- Entradas: `cadastro/LISTAGEM DE PRODUTOScastrioto.csv` + `cadastro/Descricaotradicao.csv`
  (latin1, `;`, cabeçalho na linha 5). Só 9 EAN em comum → é tudo por descrição.
- Decidido: nova descrição no **padrão Tradição abreviado** (opção A); original intocada,
  nova em coluna amarela.
- ✅ **Amostra de 300 pronta:** `cadastro/Castrioto-AMOSTRA-300-classificacao.xlsx`
  (190 alta / 84 média / 26 baixa). Scripts no scratchpad da sessão (`prepara.py`, `planilha.py`).
- ✅ Roberto aprovou a amostra ("muito bom"). Defaults adotados (ele não respondeu):
  falta categoria → subgrupo mais próximo + coluna "Categoria NOVA sugerida";
  uso/consumo → aba própria; siglas CB/CN/CP → mantidas.
- ✅ **COMPLETA:** `cadastro/Castrioto-COMPLETA-classificacao.xlsx` — 9.858 itens, 0 trio fora
  do Tradição, original idêntica. Detalhes → [[clientes/castrioto]]
- ✅ Sem categoria nova; ferragem/obra → Uso e Consumo; FEIR → UTL FEIR em Utensílios
  Diversos; CB/CN/CP → aba "Não alterar" (ficam como estão na Castrioto).
- ✅ **v2** (`Castrioto-COMPLETA-classificacao-v2.xlsx`): 2ª passada com a árvore COMPLETA do
  Oracle (627) — uso e consumo nas seções USO INTERNO/INSUMOS (257), flores em HORT FRUTI >
  FLORES, aba Uso e Consumo removida (tudo em Classificação). 9.738 + 120 não alterar = 9.858.
  0 fora dos 627. Baixa caiu de 425 → 180. Scripts da 2ª passada: prepara2.py / instrucoes2.md.
- ✅ **FINAL** (`cadastro/Castrioto-FINAL.xlsx` — Roberto apagou v1/v2/v3): UMA aba só (Classificação,
  9.858). CB/CN/CP em "Á DEFINIR > A DEFINIR > A DEFINIR" com descrição original.
  Conferido contra o CSV original (Desktop\HORARIOS RELOGIO\LISTAGEM DE PRODUTOScastrioto.csv):
  EAN e PLU idênticos caractere por caractere nas 9.858 linhas, gravados como texto.
- ⚠️ Roberto limpou a pasta `cadastro/` às 19:13 (CSVs de entrada sumiram); a v1 estava aberta
  no Excel dele, por isso a nova saiu como v2.
- Próximo (quando ele quiser): subir no sistema da Castrioto.
- Não commitado: `cadastro/`, `scripts/classificar-cadastro/`, nota castrioto.
- Atualizador do auto-instalador: **parado** (Roberto mudou de assunto em 06/11).

## 01/11/2026 — Watchdog "manco" no ar ✅ (commit 5b8caa9 + 8db1ce4, push na TESTE)

- Tradição caiu pela 6ª vez; restart manual + sensor novo instalado na VPS →
  [[arquitetura/radar-watchdog]]
- **Próxima queda:** conferir `/opt/radar-watchdog/watchdog.log` — deve ter
  `RESTART prevencao-tradicao-backend (manco ...)` ~8 min após começar
- Ainda em aberto da causa-raiz: testar `UV_THREADPOOL_SIZE=16` (decisão do Roberto)

## ⏳ Ainda aberto (de antes)

- **Festival do Suíno (Tradição)** — pendente confirmar preço 9,99 + lista, zerar o PLU 6927
  (OSSO/SEBO) no Intersolid e conferir o PLU 14427
- **Quinta do 10** — conferir os itens em amarelo (desconto >40% = custo velho provável)
- **`Login.jsx`** com a correção do autofill, não commitada — decidir se entra ou reverte
  → [[bugs-resolvidos/2026-09-07-login-autofill-chrome-senha-vazia]]
- **IA da balança** parada em 62,7%; próximo passo é alargar a janela (`INICIO_S` em
  `balanca.service.ts`) → [[modulos/ia-reconhecimento-balanca]]
- `ofertas/` (planilhas com custo da loja) fica **fora do git** de propósito
