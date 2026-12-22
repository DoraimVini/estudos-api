# Roadmap da API

A API é a base condensada de estudos: serve a trilha (`PLANO.md`), registra o progresso e traz exercícios com correção automática.
Começou como ferramenta pessoal do Vini e vai virar uma **plataforma aberta**: outras pessoas estudando do zero, cada uma com o próprio progresso.
Cada versão é uma branch `feat/` com PR para `develop`. A `v1.0` vai para a `main` como primeiro release público.

## Decisões

| Tema | Decisão | Por quê |
|---|---|---|
| Fonte da trilha | `src/db/trilha.json`; `npm run plano` gera o `PLANO.md` | Trilha fechada antes de começar: um arquivo só, API e texto nunca divergem |
| Quem constrói | Claude constrói a API; Vini revisa cada PR e resolve os exercícios | Pronta a tempo, e a prática fica nos exercícios |
| Exercícios | Pasta `exercicios/` com enunciado, arquivo para completar e testes | Correção automática; a API registra o que foi resolvido |
| Cursos | `courses` fica só com cursos externos (Curso.dev, graduação, certificações) | Temas de estudo viram módulos da trilha |
| Ordem | Fundação e trilha antes de 01/11; o resto em seguida | Migrações precisam existir antes dos dados reais |
| Público | Plataforma aberta, multiusuário, para quem começa do zero | Decidido em dez/2026: compartilhar a plataforma, não só mostrar no portfólio |
| Do zero, com desafio | Módulo 0, nivelamento e exercícios em três níveis com dicas graduais | Iniciante precisa de um começo guiado; quem já programa precisa de desafio de verdade |
| Deploy por último | Contas, login e LGPD antes de abrir | Dados de outras pessoas não podem ficar num app sem login nem num banco que some a cada deploy |
| Next.js depois da v1.0 | O painel atual atende; trocar o front não impede ninguém de usar | Primeiro o que é obrigatório para abrir com segurança |

## Versões

### v0.2 · Fundação (antes de 01/11) ✅
- Camadas: `routes/` (HTTP) → `services/` (regras) → `repositories/` (SQL).
- Migrações versionadas (`db/migrations/NNN_nome.sql` + `PRAGMA user_version`).
- Datas no fuso de São Paulo (hoje uma sessão após as 21h cai no dia seguinte).
- CI: GitHub Actions rodando `npm test` em cada PR.

### v0.3 · Trilha (antes de 01/11) ✅
- `trilha.json` com os 13 módulos detalhados: tópicos, recursos, mini-projeto, critério de pronto.
- Tabelas `modulos`, `topicos`, `recursos`; `modulos.skill_id` liga à habilidade da planilha.
- `GET /modulos`, `GET /modulos/:id`, `PATCH /topicos/:id` (status do tópico).
- Sessões ligadas a um tópico (`topico_id`).
- `/proximo` passa a mostrar o módulo do mês, os próximos tópicos e as habilidades prioritárias.
- `npm run plano` gera o `PLANO.md`.
- `courses` reduzida a cursos externos (migração 003).

### v0.4 · Exercícios (antes de 01/11) ✅
- 18 exercícios: `exercicios/js/` (módulo 2), `exercicios/node/` (módulo 4) e `exercicios/sql/` (módulo 5, banco de uma loja), cada um com `README.md`, esqueleto e testes.
- `exercicios/catalogo.json` é a lista oficial; migração 004 e sincronização como na trilha.
- `npm run exercicio js/01` roda os testes daquele exercício e, se passarem, marca como `Resolvido`.
- `GET /exercicios?modulo=5&status=Pendente`, `GET /exercicios/:id` (com enunciado); `/proximo` sugere os próximos.
- Testes dos exercícios ficam fora do `npm test` (senão o CI falharia até você resolver).

### v0.5 · Painel web ✅ (adiantado: sem ele, não dava para estudar)
- HTML, CSS e módulos JS puros em `public/`, servidos pela própria API (sem build, sem dependência nova).
- Páginas Agora, Trilha, Progresso e Habilidades; Pomodoro que registra a sessão no tópico.
- `iniciar.cmd`: dois cliques sobem a API e abrem o painel.
- Pendente: no celular, o Pomodoro ocupa a primeira tela inteira.
- **Conteúdo de estudo por tópico** (`conteudo/`), escrito a partir da documentação oficial, com a página do tópico no painel e `npm run links`.
  Meses 1 e 2 completos (módulos 1–4, 37 tópicos). Os outros 77 tópicos entram antes do mês em que cada módulo começa.

### v0.5.x · Base para crescer (antes de 01/11)
- **Prévia pública somente leitura** (`PREVIA=1`): trilha, conteúdo e enunciados no Render, sem login e sem gravação
  (banco em memória, `405` para escrita, rotas pessoais escondidas, falha fechada em produção). É o deploy possível antes das
  contas; o deploy completo continua na v0.10.
- **Ids estáveis** (migração 006): módulos e tópicos ganham `slug` no `trilha.json`. O progresso, as sessões, os exercícios e os arquivos de conteúdo seguem o slug, então dá para reordenar ou mover tópicos sem trocar o progresso de lugar.
- **Uma fonte por dado** (migração 007): o `seed.json` vira `habilidades.json` e `cursos.json`, com `slug` e sincronizados
  como a trilha (a definição vem do arquivo; autoavaliação, status e prioridade ficam no banco). A data de início vai para o `trilha.json`.
- **API → planilha** (`npm run planilha`): a API é dona dos estudos e atualiza só as células de estudo da planilha,
  que continua sendo o plano mestre (visto, orçamento, candidaturas, riscos). Simula por padrão; `--gravar` com backup e conferência.
- **Proteção das branches**: rulesets versionados em `.github/rulesets/` (`main` e `develop` só por PR com CI verde,
  sem apagar nem force push; a `main` só recebe a `develop`, conferido pelo job `origem` do CI).
- **Exercícios de Git** (6): cada um prepara um repositório de treino em `..\treino-git\` e o teste confere o estado
  dele (staging, merge, conflito, remotos, revert/reflog, segredos).
- **Exercícios de HTML/CSS** (5): semântica, formulário e acessibilidade (estrutura lida sem navegador); cascata/box model
  e flexbox/grid/media queries como previsão, com gabarito conferido num navegador e guardado como hash.

### v0.6 · TypeScript ✅
- API convertida, `strict` ligado, `tsc --noEmit` no CI (`npm run typecheck`). Exercícios, painel e testes continuam em JavaScript.
- Sem build: o Node 22.18+ roda o `.ts` direto (type stripping); o `tsc` só confere os tipos.
- Tipos das tabelas em `src/tipos.ts` e consultas tipadas em `src/db/sql.ts`.

### v0.7 · PostgreSQL + Docker
- `docker-compose.yml` com PostgreSQL; migrações reescritas para PostgreSQL.
- Exercícios de SQL rodam em PostgreSQL.
- Por que antes das contas: banco gerenciado, com backup e acesso simultâneo. Um arquivo SQLite no disco de um servidor
  é frágil para guardar dados de outras pessoas (em muitas plataformas, o disco é apagado a cada deploy).

### v0.8 · Contas e progresso por usuário
- Hoje o progresso fica dentro das tabelas da trilha (`topicos.status`, `exercicios.status`, autoavaliação em `skills`).
  Com vários usuários, isso se separa: as **definições** continuam vindo dos JSON, iguais para todos, e o **progresso**
  vai para tabelas com `usuario_id` (tópicos, exercícios, sessões).
- Usuário 1 = Vini: a migração leva o progresso do `estudos.db` sem perder nada.
- O que é só do Vini fica fora da plataforma: habilidades da planilha, cursos externos, `plano_inicio` e `npm run planilha`.
- Ritmo próprio: cada usuário tem a própria data de início, e a trilha pública é contada em módulos e horas estimadas,
  não nos meses do plano do Vini.
- Testes provam o isolamento: um usuário nunca lê nem altera o progresso de outro.

### v0.9 · Login e segurança
- Login (método em "Decisões adiadas"; recomendação: Entrar com GitHub). Sessão em cookie `HttpOnly`, `Secure` e `SameSite`,
  proteção contra CSRF, limite de tentativas, rotas protegidas exceto `/status` e as páginas públicas.
- Exercícios continuam rodando na máquina de quem estuda (Git, Node e SQL precisam de ambiente local); como o resultado
  chega à plataforma também está em "Decisões adiadas".

### v0.10 · Deploy e LGPD
- Deploy automático a cada merge na `main`, com HTTPS. Plataforma escolhida com o preço pesquisado na hora (precisa de conta do Vini).
- Domínio: confirmar se está pago antes de ligar; até lá, o subdomínio da plataforma basta.
- LGPD: guardar o mínimo, política de privacidade, exportar e apagar a própria conta e os dados.
- Licença definida antes de abrir (hoje o repositório é público e sem licença, o que significa "todos os direitos reservados").
- **Beta fechado** com 2 ou 3 iniciantes reais antes de abrir ao público: é a única forma fiel de calibrar a dificuldade.

### v1.0 · Observabilidade e release público
- Logs estruturados com id de requisição e tempo de resposta.
- PR de `develop` para `main`: primeiro release, aberto ao público.

### Depois da v1.0 · Front em Next.js
- Substitui o painel da v0.5: Next.js em `web/` (API vai para `api/`, com npm workspaces).

## Trilha do zero (conteúdo, em paralelo às versões)

Não depende de login nem de banco, então pode começar já. Cada item é um PR `mod/` para `develop`, com as mesmas regras do
conteúdo atual (documentação oficial lida antes de escrever, texto próprio, links conferidos) e sem solução commitada.

- **C1 · Módulo 0 · Primeiros passos.** Ambiente (terminal, Node, Git e VS Code), como a web funciona (navegador, servidor, HTTP)
  e lógica de programação em JavaScript (variáveis, condicionais, laços, funções, arrays básicos), com exercícios automáticos
  desde o primeiro dia. Entra no `trilha.json` com slugs novos, sem mexer nos slugs que já têm progresso.
- **C2 · Nivelamento.** Um teste curto sugere por onde começar; quem já programa pula o módulo 0.
- **C3 · Três níveis por exercício.** *Aquecimento* (guiado, passo a passo), *prática* (só o objetivo e o critério de pronto)
  e *desafio* (problema aberto, que junta o que foi aprendido). Os exercícios atuais ganham os níveis que faltam.
- **C4 · Dicas graduais.** Escondidas e em ordem: a 1ª aponta a direção, a 2ª o conceito, a 3ª chega perto. Nenhuma entrega a solução,
  e as mensagens dos testes explicam o erro sem dar a resposta.
- **C5 · Três sistemas.** Comandos para Windows, macOS e Linux (hoje o conteúdo é só PowerShell).

## Decisões adiadas
- **v0.7:** PostgreSQL também nos testes (container no CI) ou só em dev e produção.
- **v0.9:** método de login. Entrar com GitHub (sem guardar senha nem precisar de e-mail para recuperar; o público estuda
  programação e tem GitHub) ou e-mail e senha (mais treino, mais coisa para deixar segura).
- **v0.9:** como um exercício resolvido localmente chega à plataforma: `npm run exercicio` envia o resultado com um token pessoal,
  ou a pessoa marca no site (autodeclarado). Os de CSS e HTML poderiam ser corrigidos no próprio navegador.
- **v0.10:** plataforma de deploy (Render, Fly.io, Railway…) e licença do código e do conteúdo (ex.: MIT e CC BY).
- **Sem versão:** pré-requisitos entre módulos (`modulos.depende_de`), com o `/proximo` respeitando dependências e não só prazos. Hoje a ordem dos meses já segue as dependências, e um teste garante que cada módulo cabe na janela da sua habilidade.
