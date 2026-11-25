# Feature: Auto-Instalador v5.0 / v5.1 Multi-Tenant

**Data:** 2026-03 (commits `ad51f89`, `28a6e49`)
**Impacto:** Instalação de novos clientes

## 🎯 O que mudou (v5.0)
- Instalador totalmente reformulado para arquitetura multi-tenant
- Clona repo compartilhado `/root/prevencao-radar-repo`
- Cria diretório isolado `/root/clientes/<cliente>/`
- Gera docker-compose.yml e .env específicos
- SSH keys isoladas por cliente
- Nginx reverse proxy + SSL (Certbot) automático
- Registra no `clientes.json`

## 🆕 v5.1 (atualização)
- **Multi-loja** nativo (commit `28a6e49`)
- **pg_trgm** (extensão para busca fuzzy PostgreSQL)
- **Colunas operador** adicionais

## 🛡️ v5.6 (25/11/2026) — 3 armadilhas que o instalador carregava
Achadas comparando o que ele gera com Tradição/SuperVital em produção:

| Armadilha | Efeito | Correção |
|---|---|---|
| Gravava `minio_endpoint = HOST_IP` e `minio_port = porta pública` depois do seed | Cliente funciona até o **1º restart**; aí o boot pode **travar sem timeout** (hairpin NAT) — [[2026-07-10-minio-endpoint-boot-hang]] | Grava `prevencao-<cliente>-minio` / `9000` |
| Modo CLI com cliente **existente** rodava `docker compose down -v` **sozinho** | Apagava o banco do cliente sem perguntar | CLI **para**; interativo pede s/n **e** o nome do cliente |
| `apt install ufw` + `ufw --force enable` | VPS 46 **não tem ufw**: instalar um cliente LIGARIA firewall na VPS inteira (4 clientes, Kontrata, Evolution, túneis) | VPS **nova** (sem `/root/clientes/*`) → liga; VPS **com clientes** e sem ufw → **não mexe**; ufw já ativo → só garante regras |

Também: `init: true` no backend (como produção). Variáveis de ambiente conferidas contra
`process.env` do backend: nada obrigatório faltando (Evolution, Santander etc. são pela tela).

⚠️ O instalador faz `git reset --hard origin/TESTE` no **repo compartilhado** — antes de
rodar, conferir `git log 7f2e89d..origin/TESTE -- packages/` (se mexer em `packages/`, o
próximo deploy de QUALQUER cliente pega esse código).

## 📦 Comando de instalação
```bash
bash <(curl -s https://raw.githubusercontent.com/Betotradicao/TESTES-/TESTE/InstaladorVPS/install-multitenant.sh)
```

## 🏗️ O que o instalador faz
1. Pede nome do cliente e domínio
2. Calcula portas automaticamente baseado em clientes existentes
3. Clona/atualiza repo compartilhado
4. Cria diretório do cliente com docker-compose.yml e .env
5. Cria diretório `ssh_keys` isolado com chmod 700
6. Build e start dos containers (postgres, minio, backend, frontend, cron)
7. Aguarda PostgreSQL ficar saudável
8. Cria tabelas adicionais (configurations, database_connections + coluna mappings)
9. Configura Nginx reverse proxy com SSL (Certbot)
10. Registra cliente no `clientes.json`
11. Mostra URLs de acesso e credenciais

## 📂 Arquivo
`InstaladorVPS/install-multitenant.sh`

**Compatibilidade:** Envolto em `main()` para funcionar com `curl | bash`

## 🏷️ Tags
#feature #instalador #multi-tenant #devops #2026-03
