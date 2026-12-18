---
tags:
  - arquitetura
  - infra
  - vps
  - resiliencia
data: 2026-07-25
---

# 🐕 Radar Watchdog — reinicia container congelado (com disjuntor)

Vigia instalado na **VPS 46** em 25/07, depois do incidente em que o backend do Tradição
**congelou vivo por 10h** e o Docker viu e não agiu
([[../bugs-resolvidos/2026-07-25-backend-tradicao-congelou-queda-oracle]]).

## 🎯 Por que NÃO usamos `autoheal` pronto

> 🔴 **Roberto relatou incidente passado:** automação desse tipo "tentou recriar tudo
> sozinho, esquentou a VPS e gerou bloqueios".

O dado que confirma o medo: **13 frontends da VPS estão `unhealthy` agora**, todos
falso-positivo crônico (healthcheck sonda porta errada — ver [[../modulos/dvr-cameras]]).
Um autoheal com `MONITOR_ALL` ficaria **reiniciando 13 containers a cada ciclo, para
sempre**. Por isso: script próprio, **lista branca**, sem imagem de terceiro.

## 📂 Onde mora

| Caminho | O quê |
|---|---|
| `/opt/radar-watchdog/watchdog.sh` | o script |
| `/opt/radar-watchdog/watch.list` | **lista branca** (1 nome por linha, `#` = comentário) |
| `/opt/radar-watchdog/state/` | contadores por container (strikes / último / histórico) |
| `/opt/radar-watchdog/watchdog.log` | log de tudo (logrotate semanal, 4 semanas) |
| `/etc/systemd/system/radar-watchdog.{service,timer}` | agendamento a cada **2 min** |

Custo medido: **111 ms de CPU por execução**, `Nice=15` + `CPUSchedulingPolicy=idle` —
nunca disputa CPU com os containers.

## 🛡️ As 5 travas (é isso que impede o descontrole)

| Trava | Valor | Para quê |
|---|---|---|
| **Lista branca** | só `watch.list` | não enxerga o resto da VPS |
| **Confirmações** | 2 ciclos seguidos | ignora piscada de healthcheck |
| **Cooldown** | 15 min | não martela o mesmo container |
| **Disjuntor** | 3 restarts / 6h | **estourou, DESISTE** e pede olho humano |
| **1 por ciclo** | máx. 1 restart | nunca reinicia dois juntos |

**Só faz `docker restart`.** Nunca `up`, nunca `compose`, nunca `pull`, nunca recria.

## ✅ Por que é seguro ligar isso no backend

O `/api/health` ([[../../packages/backend/src/routes/health.routes.ts|health.routes.ts]])
devolve **HTTP 200 mesmo com o Oracle fora** — reporta `allConnected:false` no corpo, mas
o código continua 200, e o healthcheck do Docker só olha o código.

> 🔑 **Logo: queda de ERP NÃO marca `unhealthy`.** Só travamento/morte marca.
> Sem esse detalhe, o watchdog reiniciaria o backend em loop a cada oscilação do Oracle.
> **Antes de adicionar QUALQUER container na lista, confirmar que o healthcheck dele não
> depende de serviço externo.**

## 🧪 Como foi validado (repetir se mexer no script)

Testado com container descartável (`--health-cmd 'exit 1'`), **sem tocar em produção**:
1. 1ª rodada → `AGUARDA (1/2)`; 2ª → `RESTART` ✅ (`StartedAt` mudou)
2. Cooldown barrou a rodada seguinte ✅
3. Disjuntor com histórico forjado → `!! DISJUNTOR ABERTO` e **não reiniciou** ✅
4. 3 rodadas com a lista real → **`StartedAt` dos 13 frontends idêntico** ✅

## 📋 Operação

```bash
tail -f /opt/radar-watchdog/watchdog.log       # o que ele fez
systemctl list-timers radar-watchdog.timer     # próximo disparo
DRY_RUN=1 /opt/radar-watchdog/watchdog.sh      # simula sem agir
systemctl disable --now radar-watchdog.timer   # desliga tudo
```

**Adicionar container** = uma linha em `watch.list` (efeito no próximo ciclo, sem reload).
Se aparecer `!! DISJUNTOR ABERTO`, **não é pra insistir** — o container está quebrado de
verdade e reiniciar não resolve.

## 🚧 Lista branca atual (3 backends)

```
prevencao-tradicao-backend
prevencao-supervital-backend
prevencao-maxvale-backend
```

> 🔴 **`prevencao-nunes-backend` está FORA** — decisão do Roberto (03/08). Ele roda o código
> antigo (sem a correção anti-travamento) **e** sem vigia: se congelar, fica fora até alguém
> reparar na tela, como aconteceu com o SuperVital (3 dias).

Ampliada em **03/08/2026**, depois que o **SuperVital congelou e ficou 3 dias fora** sem
ninguém perceber — ele não estava na lista.
Ver [[../bugs-resolvidos/2026-07-25-backend-tradicao-congelou-queda-oracle]].

> 🔴 **`kontrata-*` (9 containers) continuam FORA.** São outro produto (porta 3010) e o
> health endpoint deles **não foi auditado** — não dá pra afirmar que devolve 200 com o ERP
> fora. Só entram depois de conferir isso; senão viram loop de restart.

⏭️ **Pendência que destrava os frontends:** o healthcheck deles sonda `localhost:3004`,
mas o nginx do container só escuta IPv4 e `localhost` resolve `::1`. Fix = `listen [::]:3004;`
no `default.conf`. Só depois disso frontend pode entrar na lista.

## 🦵 Sensor 2 — backend "manco" (✅ instalado 01/11/2026 18:58 BRT)

Backup do script antigo: `/opt/radar-watchdog/watchdog.sh.bak-2026-11-01`.
**Desligar só o sensor 2:** apagar/comentar `/opt/radar-watchdog/manco.list`.
**Voltar tudo:** `cp watchdog.sh.bak-2026-11-01 watchdog.sh`.

O sensor `unhealthy` é **cego por construção** ao bug do
[[../bugs-resolvidos/2026-08-22-backend-nao-abre-conexao-nova-watchdog-nao-ve|backend que não abre conexão nova]]
(6 quedas de 4h a 21h, container `healthy` o tempo todo). Segundo sensor, com lista
branca **própria** (`manco.list`, só `prevencao-tradicao-backend`):

| Regra | Valor | Por quê |
|---|---|---|
| Padrão no log | `Connection terminated due to connection timeout` | é do `pg` (Postgres) — queda de Oracle/IMAP **não** conta |
| Limite | **30+ em 10 min** **e** **5+ nos últimos 3 min** | saudável = 0, manco ≈ 70/10min; o 2º corte exige que *ainda* esteja falhando |
| Janela começa no **boot** | `max(agora-600, StartedAt)` | sem isso, logo após o restart o log antigo re-acusaria |
| `--since` em **epoch** | não ISO | VPS em UTC-3: ISO sem `Z` = futuro = 0 falso |
| Postgres do cliente doente | **SKIP** | se o banco caiu, reiniciar backend não cura |
| Confirmação / cooldown / **disjuntor** / 1 por ciclo | os mesmos | histórico `.hist` **compartilhado** entre os 2 sensores |

Tempo até agir num episódio real: ~5 min pra bater 30 + 1 ciclo de confirmação ≈ **7–9 min**.
Custo medido: **0,58 s de CPU/ciclo** (era 0,11) — ainda com `Nice=15`/idle.

Código: `InstaladorVPS/radar-watchdog/watchdog.sh` (agora versionado — antes só existia
na VPS) + `teste-manco.sh` (5 cenários com containers `wdtest-*` descartáveis: AGUARDA →
RESTART → COOLDOWN, SKIP com Postgres ruim, saudável ignorado, disjuntor, prod em DRY_RUN
sem ação). Todos passaram em 01/11.

**Instalar** = copiar o script por cima de `/opt/radar-watchdog/watchdog.sh` + criar
`/opt/radar-watchdog/manco.list`. Sem `manco.list` o sensor 2 simplesmente não roda.

## 🙈 Sensor 2 CEGO: logrotate `copytruncate` nos logs do Docker (18/12/2026)
**Por que o "manco" voltou e ninguém reiniciou:** `/etc/logrotate.d/docker-containers`
(criado 02/07/2026) faz `copytruncate` **diário** (~00:57) em `/var/lib/docker/containers/*/*-json.log`.
O dockerd continua escrevendo no offset antigo → o arquivo fica com **MBs de `\x00` no começo**
→ `docker logs` / `docker logs --since` **param de ler no lixo** (dockerd: `Error decoding log
file … '\x00'`). O sensor 2 usa `docker logs --since` → **vê 0 erros** mesmo com 968 no arquivo.
- Medido 18/12: 11 containers com zeros (todos os backends da lista); zerados 00:57:30 BRT.
- `docker logs --tail N` ainda funciona (lê do fim) — por isso a gente vê o log e o vigia não.
- O Docker **já rotaciona sozinho** (`daemon.json`: `max-size 10m`, `max-file 3`) → a regra do
  logrotate é redundante e destrutiva. **Remover** (com backup); arquivos zerados somem na próxima
  rotação do próprio Docker (10 MB).
- Teste rápido: `head -c1 <LogPath> | od -An -tx1` = `00` → arquivo envenenado.

**✅ Corrigido 18/12/2026 (com OK do Roberto):**
1. Regra removida — backup em `/root/docker-containers.logrotate.bak-20261218`.
2. `conta_falhas()` **não usa mais `docker logs`**: lê o arquivo bruto (`{{.LogPath}}` + `.1`),
   `tr -d '\000'`, `grep -F` do padrão e compara o campo `"time"` (UTC, texto) com a janela.
   Se não achar o LogPath, cai no `docker logs` antigo. Backup: `watchdog.sh.bak-2026-12-18`.
   Validação: no mesmo arquivo, sensor novo = **971** erros do dia, `docker logs` = **0**.
> 🔑 Lição: **sensor que lê log nunca confia só no `docker logs`** — qualquer coisa que corrompa
> o começo do arquivo o deixa cego em silêncio, e "0 erros" parece saúde.

## 🕳️ Ponto cego: SellsSync preso "em voo" (13/12/2026)
Depois da queda do link da loja (08–10/12), **2 SellsSync ficaram pendurados em TCP morto** e o
teto (`MAX_EM_VOO = 2`, `sells-sync.service.ts`) recusou todo sync novo por ≥2 dias
("🛑 2 syncs ainda em voo … provável Oracle fora do ar" — 863x). Tela de vendas com erro.
- Health = ok, Oracle por conexão NOVA = 198 ms → **nenhum sensor pegou** (nem o "manco").
- Prova rápida: rodar `SELECT SYSDATE FROM DUAL` com `OracleService` num **processo separado** no
  container; se responde e o log só mostra "em voo", o problema é o pool do processo vivo.
- Resolveu: `docker restart prevencao-tradicao-backend` → sync voltou em 1 min (3–4 s cada).
- ⏭️ Candidato a Sensor 3 (não feito, depende do Roberto): "em voo" contínuo há > 15 min com
  Oracle respondendo por fora → restart, com as mesmas 5 travas.

## 🔗 Relacionados
- [[../bugs-resolvidos/2026-07-25-backend-tradicao-congelou-queda-oracle|O incidente que motivou]]
- [[estrutura-vps|Estrutura da VPS 46]]
- [[deploy|Deploy Multi-Tenant]]
