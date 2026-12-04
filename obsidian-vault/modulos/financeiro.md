# Financeiro

Módulos de gestão financeira: entradas, saídas, bancos, boletos, extratos.

## 📂 Arquivos
- `EntradasSaidas.jsx` — lançamento de entradas/saídas
- `DemonstrativoCaixa.jsx` — demonstrativo de caixa diário
- `ConciliacaoBancaria.jsx` — conciliação com extrato bancário
- `ExtratoBanco24h.jsx` — extrato Banco 24h
- `ExtratoSantander.jsx` — extrato Santander
- `BoletoDDA.jsx` — boletos DDA

## 🏧 Banco 24h (TecBan) — como auditar o que a TecBan creditou

- O cofre do ATM credita na **SANTANDER LTDA** (33 / 3310 / 130075973) como
  **`DEP DINHEIRO ETV`** no extrato, **um lançamento por depósito** (valor idêntico ao do ATM).
- A API (`/v2/transacao/consulta-depositos`) traz `valor` **em centavos**, `nsuTransacao`,
  `identicacao` (= "ID depositante" do comprovante, ex. `000000000000001`).
  🔑 **O "ID" do comprovante termina com o NSU**: `ID 924192105013` = NSU `5013` (conferido em
  2 comprovantes de 03/12/2026). O NSU é contador do ATM 41017, pula números e **volta a 0
  depois de 9999** → identificar um depósito sempre por NSU + data.
- ⚠️ **A TecBan atrasa e às vezes NÃO credita:** 24–25/11/2026 sem crédito nenhum (tudo veio
  26–27/11); 4 depósitos de 23/11 17:11–17:19 (NSU 7939/7947/7949/7956, R$ 17.610) **nunca caíram**;
  desde 02/12 18:39 nada caiu. Suspeita: TecBan compensando os R$ 25.730 (carta cita arts. 368/369)
  → confirmar com eles antes de devolver por PIX. Por isso o casamento usa **prazo 10 dias + folga
  de 15 dias** (com 5/7 deu falso "no banco e não no caixa" de R$ 1.700 em 02/12).
- Tela: status por linha CONCILIADO / NÃO CAIU (passou do dia previsto) / AGUARDANDO + filtros
  "No caixa e NÃO no banco" / "No banco e NÃO no caixa". Mês inteiro ≈ 90s (o nginx do host dá
  300s no /api, ok). Primeira versão: coluna **"Caiu no Banco"** + alertas (crédito sem depósito / depósito que não caiu) via
  `GET /banco24horas/conciliacao` (`Banco24horasService.getConciliacao`). Leva ~45s para 20 dias
  (extrato LTDA tem ~200 lançamentos/dia, paginado de 50 em 50).
- Auditoria: casar cada `DEP DINHEIRO ETV` com um depósito do ATM de mesmo valor e data ≤ crédito
  (até 4 dias, fim de semana acumula pra segunda). Usar janela de ~1 mês, senão a borda distorce.
- **04/12/2026:** carta da TecBan cobrou R$ 25.730,00 de crédito em duplicidade em 10/11/2026.
  O cruzamento deu **exatamente R$ 25.730,00** (47 créditos sem depósito: 43 em 10/11, 3 em 11/11,
  1 em 12/11) → a cobrança procede. Scripts: `tecban1011.js` / `tecban2.js` (SELECT/GET só).
  Com janela 16/10–25/11: **todo depósito do ATM teve crédito** (nenhum perdido). Os 3 "suspeitos"
  da 1ª passada eram efeito de borda da janela. ⚠️ Lição: casamento greedy por valor precisa de
  ~1 semana de folga ANTES do período analisado, senão aponta falso "depósito sem crédito".
  Calendário: 02/11 (Finados) e fim de semana não creditam → tudo cai no dia útil seguinte.
- Certificado/assinatura da API → [[../bugs-resolvidos/2026-07-10-santander-certificado-renovacao]].

## 🏷️ Tags
#modulo #financeiro #financas
