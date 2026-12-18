/**
 * Sentinela de "conexao NOVA" — autodefesa contra o bug do backend "manco".
 *
 * O bug (vault: bugs-resolvidos/2026-08-22-backend-nao-abre-conexao-nova-watchdog-nao-ve.md):
 * de tempos em tempos o processo Node para de conseguir abrir conexao NOVA
 * (Postgres, IMAP, ...). As conexoes ja abertas seguem servindo, entao o
 * /api/health responde 200 e ninguem percebe. Um processo NOVO no mesmo
 * container conecta normalmente — o defeito e interno ao processo.
 *
 * O que esta sentinela faz:
 *   1. A cada INTERVALO abre um pg.Client NOVO (nao usa o pool) e roda SELECT 1.
 *   2. Depois de FALHAS_PARA_AGIR falhas seguidas, faz a MESMA prova num
 *      processo filho separado (contraprova).
 *        - filho conecta e o pai nao  -> e o bug: loga a pericia e sai (exit 1);
 *          o Docker (restart: unless-stopped) sobe o backend de novo.
 *        - filho tambem falha         -> o problema e o banco/rede; reiniciar nao
 *          cura nada, entao NAO sai (evita loop de restart com Postgres fora).
 *   3. Nunca sai nos primeiros AQUECIMENTO ms de vida (trava anti-loop).
 *
 * Desligar: SENTINELA_CONEXAO=off no environment do backend.
 */
import { Client } from 'pg';
import { spawn } from 'child_process';
import * as fs from 'fs';
import { getDatabaseUrl } from '../config/database';

const INTERVALO = 60_000;
const TIMEOUT_PROVA = 15_000;
const FALHAS_PARA_AGIR = 3;
const AQUECIMENTO = 10 * 60_000;
const TIMEOUT_FILHO = 30_000;

let falhasSeguidas = 0;
let rodando = false;
const inicio = Date.now();

async function provaNoProprioProcesso(): Promise<void> {
  const client = new Client({
    connectionString: getDatabaseUrl(),
    connectionTimeoutMillis: TIMEOUT_PROVA,
    query_timeout: TIMEOUT_PROVA,
  });
  try {
    await client.connect();
    await client.query('SELECT 1');
  } finally {
    client.end().catch(() => {});
  }
}

/** Mesma prova num processo novo. true = conectou, false = falhou, null = inconclusivo. */
function provaEmProcessoSeparado(): Promise<boolean | null> {
  return new Promise((resolve) => {
    let pgPath: string;
    try {
      pgPath = require.resolve('pg');
    } catch {
      return resolve(null);
    }
    const codigo = `
      const { Client } = require(${JSON.stringify(pgPath)});
      const c = new Client({ connectionString: process.env.SENTINELA_DB_URL, connectionTimeoutMillis: ${TIMEOUT_PROVA} });
      c.connect().then(() => c.query('SELECT 1')).then(() => { c.end(); process.exit(0); })
        .catch(() => process.exit(2));
    `;
    let resolvido = false;
    const fim = (v: boolean | null) => { if (!resolvido) { resolvido = true; resolve(v); } };
    try {
      const filho = spawn(process.execPath, ['-e', codigo], {
        env: { ...process.env, SENTINELA_DB_URL: getDatabaseUrl() },
        stdio: 'ignore',
      });
      const t = setTimeout(() => { try { filho.kill('SIGKILL'); } catch { /* */ } fim(null); }, TIMEOUT_FILHO);
      filho.on('exit', (code) => { clearTimeout(t); fim(code === 0 ? true : code === 2 ? false : null); });
      filho.on('error', () => { clearTimeout(t); fim(null); });
    } catch {
      fim(null);
    }
  });
}

/** Pericia das threads (sincrona: nao depende do threadpool que pode estar travado). */
function pericia(): string {
  const linhas: string[] = [];
  try {
    for (const tid of fs.readdirSync('/proc/self/task')) {
      let comm = '?', wchan = '?';
      try { comm = fs.readFileSync(`/proc/self/task/${tid}/comm`, 'utf8').trim(); } catch { /* */ }
      try { wchan = fs.readFileSync(`/proc/self/task/${tid}/wchan`, 'utf8').trim(); } catch { /* */ }
      linhas.push(`${tid}:${comm}:${wchan}`);
    }
  } catch { linhas.push('sem /proc'); }
  let fds = '?';
  try { fds = String(fs.readdirSync('/proc/self/fd').length); } catch { /* */ }
  return `threads=[${linhas.join(' ')}] fds=${fds} UV_THREADPOOL_SIZE=${process.env.UV_THREADPOOL_SIZE || '4(padrao)'} uptime=${Math.round(process.uptime())}s`;
}

async function ciclo(): Promise<void> {
  if (rodando) return;
  rodando = true;
  try {
    try {
      await provaNoProprioProcesso();
      if (falhasSeguidas > 0) console.log(`🛡️ [Sentinela] conexao nova voltou apos ${falhasSeguidas} falha(s)`);
      falhasSeguidas = 0;
      return;
    } catch (err: any) {
      falhasSeguidas++;
      console.error(`🛡️ [Sentinela] conexao NOVA falhou (${falhasSeguidas}/${FALHAS_PARA_AGIR}): ${err?.message || err}`);
    }

    if (falhasSeguidas < FALHAS_PARA_AGIR) return;

    const filho = await provaEmProcessoSeparado();
    if (filho !== true) {
      console.error(`🛡️ [Sentinela] contraprova em processo separado ${filho === false ? 'TAMBEM falhou' : 'inconclusiva'} — problema no banco/rede, NAO vou reiniciar`);
      return;
    }

    const vida = Date.now() - inicio;
    if (vida < AQUECIMENTO) {
      console.error(`🛡️ [Sentinela] processo manco, mas so ${Math.round(vida / 1000)}s de vida (< ${AQUECIMENTO / 1000}s) — aguardando`);
      return;
    }

    console.error(`🛡️ [Sentinela] PROCESSO MANCO: processo separado conecta e este nao. Pericia: ${pericia()}`);
    console.error('🛡️ [Sentinela] Saindo com exit(1) para o Docker reiniciar o backend.');
    process.exit(1);
  } finally {
    rodando = false;
  }
}

export function iniciarSentinelaConexaoNova(): void {
  if ((process.env.SENTINELA_CONEXAO || '').toLowerCase() === 'off') {
    console.log('🛡️ [Sentinela] desligada (SENTINELA_CONEXAO=off)');
    return;
  }
  setInterval(() => { ciclo().catch((e) => console.error('🛡️ [Sentinela] erro inesperado:', e?.message || e)); }, INTERVALO);
  console.log(`🛡️ [Sentinela] conexao nova a cada ${INTERVALO / 1000}s (age apos ${FALHAS_PARA_AGIR} falhas + contraprova)`);
}
