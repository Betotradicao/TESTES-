# 🧠 Segundo Cérebro — Radar 360

Índice principal do conhecimento sobre o projeto **Prevenção no Radar / Radar 360**.

## 🗺️ Como ver o Grafo Visual
Atalho: **Ctrl + G** ou clica no ícone de 3 bolinhas ligadas na barra lateral esquerda.

## 📁 Clientes
- [[clientes/supervital|SuperVital]] — Multi-loja, Oracle Intersolid
- [[clientes/tradicao|Tradição]] — Loja única, rede local, Oracle Intersolid
- [[clientes/maxvalle|MaxValle]] — Oracle Intersolid
- [[clientes/nunes|Nunes]] — ⚠️ ERP diferente (RP INFO PostgreSQL)
- [[clientes/castrioto|Castrioto]] — loja nova (nov/2026), cadastro reclassificado na árvore do Tradição

## 🏗️ Arquitetura
- [[arquitetura/deploy|Deploy Multi-Tenant]]
- [[arquitetura/oracle-intersolid|Oracle Intersolid]]
- [[arquitetura/trava-peso-pdv-liberacao-fiscal|⚖️ Trava de peso no PDV — a liberação da fiscal NÃO chega na retaguarda]]
- [[arquitetura/mapeamento-tabelas|Mapeamento de Tabelas (v1/v2)]]
- [[arquitetura/estrutura-vps|Estrutura da VPS 46]]
- [[arquitetura/radar-watchdog|🐕 Radar Watchdog — reinicia container congelado (com disjuntor)]]
- [[bugs-resolvidos/2026-08-25-trava-de-cron-sem-prazo-parou-10h|⏳ Trava de cron precisa EXPIRAR — booleano sozinho trava pra sempre]]
- [[bugs-resolvidos/2026-08-22-backend-nao-abre-conexao-nova-watchdog-nao-ve|⚠️ `healthy` NÃO prova que o backend está vivo — o watchdog não pega backend manco]]
- [[arquitetura/whitelabel|Whitelabel — Estado Atual + Plano de Mudança]] ← antes de mexer, ler

## ⚙️ Módulos do Sistema

### Prevenção no Radar
- [[modulos/bipagens|Bipagens]]
- [[modulos/leitor-codigo-barras|Leitor de codigo de barras (coletor da loja)]]
- [[modulos/monitor-dvr-email|Monitor do DVR por e-mail (RADAR 360)]]
- [[modulos/ativar-produtos|Ativar Produtos (RADAR 360)]]
- [[modulos/vision-palavra-chave|Vision Palavra-Chave]]
- [[modulos/vision-facial|Vision Facial / Reconhecimento Facial]]
- [[modulos/vision-antifurto|🔮 Vision Antifurto — POC IA (planejamento)]]
- [[modulos/ia-reconhecimento-balanca|⚖️ IA — Reconhecimento de produto na balança]]
- [[modulos/acougue-desmembramento|🥩 Açougue — Desmembramento (⚠️ rendimentos NÃO sincronizam com o ERP)]]
- [[modulos/dvr-cameras|DVR e Câmeras]]
- [[modulos/rupturas|Rupturas]]
  - [[bugs-resolvidos/2026-08-22-grupo-similar-nunca-funcionou|🔗 Grupo de similares — `products` é cache PARCIAL do ERP, não espelho]]
- [[modulos/etiquetas|Etiquetas]]
- [[modulos/perdas-quebras|Perdas e Quebras]]
- [[modulos/hortfruti|HortFruti]]
- [[modulos/producao|Produção / Açougue]]
- [[modulos/frente-caixa|Frente de Caixa]]
- [[modulos/prevencao-tributaria|Prevenção Tributária]]
- [[modulos/prevencao-caixa|Prevenção de Caixa]]

### Gestão no Radar
- [[modulos/gestao-inteligente|Gestão Inteligente]]
- [[modulos/compra-venda|Compra x Venda]]
- [[modulos/analise-preco|Análise de Preço / Margem / Estoque]]
- [[modulos/oferta-combo-valor-fechado|🔟 Oferta de valor fechado (Quinta do 10) — a conta e as armadilhas]]
- [[modulos/financeiro|Financeiro]]

### Marketing no Radar
- [[modulos/marketing-whatsapp|Marketing WhatsApp]]

### Oferta no Radar (Garimpador 360)
- [[modulos/garimpador|Garimpador]]

### IA no Radar
- [[modulos/rota-crescimento|Rota de Crescimento]]

### RH no Radar
- [[modulos/rh|RH (Recursos Humanos) — reformulado abril/2026]]
- [[modulos/lgpd-compliance|⚖️ LGPD Compliance — plano pendente]]
- [[modulos/rh-escala-planejamento|📅 Escala de Trabalho — especificação pronta pra codar]]
- [[modulos/rh-ia-recrutadora|🤖 IA Recrutadora — entrevistas por vídeo automatizadas (ideia validada)]]

### Outros
- [[modulos/metas-rankings|Metas e Rankings]]

## 🐛 Bugs Resolvidos / Features Recentes

### Setembro 2026
- [[bugs-resolvidos/2026-09-22-sells-sync-so-olha-hoje-dia-perdido-nunca-volta|🕳️ Sells Sync só olha HOJE — dia que a frente de caixa atrasa fica vazio pra sempre (⛔ decidido 22/09: deixar como está)]]
- [[bugs-resolvidos/2026-09-22-tela-zerada-era-o-erp-da-loja-parado|🔍 Tela zerada não é bug do Radar até perguntar ao Oracle qual foi a última venda]]
- [[bugs-resolvidos/2026-09-21-teste-falho-desliga-a-integracao-inteira|🚨 Clicar em "Testar" com o link do cliente fora DESLIGA a integração inteira — e ela não volta sozinha]]
- [[bugs-resolvidos/2026-08-22-backend-nao-abre-conexao-nova-watchdog-nao-ve|🚨 O backend para de abrir conexao NOVA — 4x (22/08, 07/09, 15/09). Perícia de 15/09 derrubou a hipótese do threadpool]]
- [[bugs-resolvidos/2026-09-07-login-autofill-chrome-senha-vazia|🔐 Autofill do Chrome x input controlado — a senha pode ir VAZIA no login (latente, corrigido no codigo)]]

### Agosto 2026
- [[bugs-resolvidos/2026-08-20-bipagem-com-desconto-nunca-casava|🌟🚨 Venda com desconto NUNCA casava — todo desconto virava falso alarme de furto]]
- [[bugs-resolvidos/2026-08-13-auditoria-presa-contador-so-da-sessao|🌟 Auditoria não fechava: o contador olhava a SESSÃO, não o banco (Etiquetas + Rupturas)]]
- [[bugs-resolvidos/2026-08-05-conciliacao-rate-limit-engoliu-classificacoes|🌟🚨 O rate limit engolia classificações em silêncio (+ tela branca por hook fora de ordem)]]

### Julho 2026
- [[bugs-resolvidos/2026-07-25-backend-tradicao-congelou-queda-oracle|🌟🚨 Queda de 38min do Oracle CONGELOU o backend por 10h — e o Docker viu e não fez nada]]
- [[bugs-resolvidos/2026-07-24-dvr-tradicao-mudou-de-ip-sozinho|🌟📡 DVR do Tradição mudou de IP sozinho (DHCP) — como ACHAR o DVR na rede]]
- [[bugs-resolvidos/2026-07-21-demonstrativo-manual-conta-chumbada|🌟💰 Demonstrativo Manual mostrava só UMA conta (chumbada no código) — dinheiro sumindo do DRE]]
- [[bugs-resolvidos/2026-07-21-disparo-recibo-entrega-payload-achatado-v2|📬 Disparo: Entregue/Lida sempre vazias — payload do messages.update é achatado na v2]]
- [[bugs-resolvidos/2026-07-20-comunidade-whatsapp-numeros-ocultos-lid|🌟🚨 Comunidade do WhatsApp esconde o número dos membros (LID) — sorteio por comunidade é inviável]]
- [[bugs-resolvidos/2026-07-20-chatbot-mudo-webhook-evolution|🤖 Chatbot: mudo (webhook) + menu repetindo + só responde a número]]
- [[bugs-resolvidos/2026-07-15-dvr-tradicao-reinicia-ao-ler-gravacao|⚡ DVR Tradição reiniciava ao dar Play — era a TOMADA (e a pista falsa que me enganou)]]
- [[bugs-resolvidos/2026-07-15-tunel-dvr-chave-nao-autorizada-matava-oracle|🌟🚨 Túnel DVR com chave inválida matava o Oracle a cada 60s — um túnel morto derruba TODOS]]
- [[bugs-resolvidos/2026-07-10-sells-sync-deadlock|🌟 Sells Sync deadlock — cron de cruzamento parava e não voltava (watchdog + statement_timeout)]]
- [[bugs-resolvidos/2026-07-10-minio-endpoint-boot-hang|⚠️ Backend trava no boot quando minio_endpoint aponta pro IP/domínio público (hairpin NAT)]]
- [[bugs-resolvidos/2026-07-10-santander-certificado-renovacao|🔐 Renovação certificado Santander — senha PFX, 403=cert não registrado, conversão .pfx→.cer]]
- [[bugs-resolvidos/2026-07-10-oracle-pool-njs064-stuck|🌟 Oracle pool preso em "closing" (NJS-064) — Gestão Inteligente parava (status check + reconnect)]]

### Maio 2026
- [[bugs-resolvidos/2026-05-22-custo-nunes-formula-correta|🌟 Custo real Nunes — fórmula ctmedio+ctvenda em movprodd (99,85%)]]
- [[bugs-resolvidos/2026-05-pre-clipes-vision-palavra-chave|Pre-clipes DVR no Vision Palavra-Chave (botao Play verde)]]

### Abril 2026
- [[bugs-resolvidos/2026-04-15-tiposSaida-gestao|NF Transferência contaminando Gestão Inteligente]]
- [[bugs-resolvidos/2026-04-15-dif-anual-itens|Dif Anual em branco nos itens Compra x Venda]]
- [[bugs-resolvidos/2026-04-bifurcacao-postgresql-nunes|🌟 Bifurcação PostgreSQL para Nunes (feature grande)]]
- [[bugs-resolvidos/2026-04-cupom-cancelados-desconto|Itens cancelados/desconto no rodapé cupom]]
- [[bugs-resolvidos/2026-04-dvr-h265-h264|DVR H.265 → H.264 para browser]]
- [[bugs-resolvidos/2026-04-auto-reconnect-oracle|Auto-reconnect Oracle]]

### Março 2026
- [[bugs-resolvidos/2026-03-marketing-whatsapp-completo|Marketing WhatsApp (módulo completo)]]
- [[bugs-resolvidos/2026-03-vision-palavra-chave-v2|Vision Palavra-Chave v2]]
- [[bugs-resolvidos/2026-03-vision-pdv-dvr|Vision PDV + integração DVR CFTV]]
- [[bugs-resolvidos/2026-03-rh-radar-completo|RH no Radar (módulo completo + Método DISC)]]
- [[bugs-resolvidos/2026-03-garimpador-analytics|Garimpador Analytics (IA + PGVector)]]
- [[bugs-resolvidos/2026-03-gestao-inteligente-evolucoes|Gestão Inteligente — evoluções]]
- [[bugs-resolvidos/2026-03-seguranca-cors-helmet|Segurança: CORS, Helmet, Rate Limiting]]
- [[bugs-resolvidos/2026-03-white-label|White-Label (logo/empresa)]]
- [[bugs-resolvidos/2026-03-instalador-v5|Auto-Instalador v5.0 / v5.1]]
- [[bugs-resolvidos/2026-03-multi-loja-expansion|Expansão Multi-Loja (dezenas de telas)]]
- [[bugs-resolvidos/2026-03-venda-dia-a-dia-drill|Venda Dia a Dia (drill-down)]]
- [[bugs-resolvidos/2026-03-prevencao-acougue|Prevenção Açougue (Desmembramento + Rendimento)]]
- [[bugs-resolvidos/2026-03-metas-no-radar|Metas no Radar (desativado)]]
- [[bugs-resolvidos/2026-03-saude-estoque-queda-vendas|Saúde do Estoque — Queda de Vendas]]
- [[bugs-resolvidos/2026-03-cron-monitor-scanner|Cron Monitor / Scanner Service]]
- [[bugs-resolvidos/2026-03-bipagens-offline-salvar|Bipagens salvas mesmo com Oracle offline]]
- [[bugs-resolvidos/2026-08-feature-email-e-recuperacao-de-senha|RADAR 360: e-mail e recuperacao de senha]]
- [[bugs-resolvidos/2026-08-cadastro-por-link-e-varias-lojas|RADAR 360: cadastro por link e varias lojas por pessoa]]

## 🎨 Padrões / Convenções
- [[padroes/estilo-criacao|Estilo de Criação de Telas (Radar 360)]]
- [[padroes/regras-ssh-windows|SSH no Windows (PowerShell wrapper)]]

## 🚧 Sessão Atual
- [[_current-work|Trabalho em Andamento (SESSÃO ATUAL)]]

---

## 🎯 Como usar este cérebro

Quando abrir um chat novo com o Claude:
1. Diga: *"Claude, vamos trabalhar no cliente X"* ou *"Vamos mexer no módulo Y"*
2. Ele lê a nota específica + relacionadas automaticamente
3. Sem precisar re-explicar contexto

## 📝 Convenções
- `[[Nota]]` = link pra outra nota
- `#tag` = etiqueta pra filtrar
- Pastas organizam por tema, não por data

## 🤖 Skills Obsidian Instaladas
Skills oficiais do **Kepano (CEO do Obsidian)** em `.claude/skills/`:
- **obsidian-markdown** — criação padronizada de notas
- **obsidian-cli** — manipular vault via CLI
- **obsidian-bases** — Bases (tabelas filtráveis)
- **defuddle** — extrair web limpo
- **json-canvas** — canvas visuais
