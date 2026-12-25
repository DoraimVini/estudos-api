# estudos-api

[![CI](https://github.com/DoraimVini/estudos-api/actions/workflows/ci.yml/badge.svg)](https://github.com/DoraimVini/estudos-api/actions/workflows/ci.yml)

API REST com painel web que responde **o que estudar agora**. Ela organiza uma trilha de estudos de dev full stack
(13 módulos, 28 habilidades de júnior a sênior), registra o progresso e as sessões de estudo, e prioriza
os próximos tópicos com uma regra explicável: o motivo de cada sugestão vem junto na resposta.

![Painel: página Agora, com os módulos do mês e o Pomodoro](docs/img/painel-agora.png)

## Destaques

- **API REST** em Node.js 22 e Express 5, com camadas separadas: `routes/` (HTTP e validação) → `services/` (regras puras) → `repositories/` (SQL).
- **SQLite nativo do Node** (`node:sqlite`) com **migrações versionadas** (`PRAGMA user_version`).
- **Testes automatizados** com Vitest e Supertest (banco em memória e data congelada) rodando no **GitHub Actions** a cada PR.
- **Fluxo de Git profissional**: `main` ← `develop` ← branches por tarefa, protegido por rulesets (só entra por PR com CI verde).
- **Painel web** em HTML, CSS e JavaScript puros, sem build, servido pela própria API.
- **Exercícios com correção automática** de JavaScript, Node, SQL e Git, e conteúdo de estudo escrito a partir da documentação oficial.

| Trilha | Progresso |
|---|---|
| ![Página Trilha](docs/img/painel-trilha.png) | ![Página Progresso](docs/img/painel-progresso.png) |

## Requisitos

- Node.js **22.18 ou mais novo**: usa o SQLite que já vem no Node (`node:sqlite`) e roda o TypeScript direto,
  apagando os tipos ao carregar (type stripping). Não há etapa de build.

## Como estudar com ela

Dê dois cliques em **`iniciar.cmd`**: ele sobe a API e abre o painel em http://localhost:3000.

| Página | Para quê |
|---|---|
| **Agora** | Módulos do mês com os próximos tópicos, exercícios e habilidades prioritárias. **Estudar** escolhe o tópico do Pomodoro |
| **Trilha** | Os 13 módulos; cada um com tópicos, recursos, mini-projeto e exercícios (com o enunciado) |
| **Progresso** | Tópicos, exercícios e horas; sessões dos últimos 14 dias (dá para apagar) |
| **Habilidades** | Autoavaliação (1–5), meta e status; salva a cada mudança |

O **Pomodoro** fica ao lado de todas as páginas: escolha o tópico, inicie e, no fim, registre a sessão. O tópico passa para "Em andamento" sozinho.

O botão **Tema** no topo alterna entre automático (segue o tema do Windows), escuro e claro; a escolha fica salva no navegador.

No PowerShell, se `npm` der erro de "execução de scripts", use `npm.cmd` (ex.: `npm.cmd run dev`) ou libere com `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

## Como rodar

```bash
npm install
npm run dev        # painel em http://localhost:3000, API em /api/v1; reinicia ao salvar arquivos
npm test           # roda os testes da API (Vitest + Supertest)
npm run typecheck  # confere os tipos do TypeScript (tsc, modo strict)
npm run db:reset   # apaga o banco local e recria a partir dos arquivos JSON
npm run plano      # gera o PLANO.md a partir de src/db/trilha.json
npm run exercicio  # lista os exercícios; npm run exercicio js/01 roda um deles
npm run links      # confere se os links da trilha e do conteúdo continuam no ar (precisa de internet)
npm run planilha   # mostra o que mudaria na planilha do plano; npm run planilha -- --gravar aplica
```

O banco fica no arquivo `estudos.db` (fora do Git). Para outro caminho: `DB_PATH=meu.db npm start`.

### Integração opcional com planilha (`npm run planilha`)

Uso pessoal: a API funciona sem isso. Quem clonar o projeto pode ignorar esta seção.

A planilha pessoal do plano (fora do repositório; caminho em `PLANILHA_PATH`) continua sendo o plano mestre (visto, orçamento, candidaturas, riscos).
A API é dona dos estudos e escreve só nestas células:

| Aba | Células | De onde vem |
|---|---|---|
| Cronograma | "Estudos" (D) dos meses da trilha | Curso.dev + módulos do mês |
| Habilidades | A–H, J e o id em K (a fórmula "Falta" fica) | `habilidades.json` + autoavaliação do painel |
| Cursos | meses, prioridade e status (E, F, G, M) e o id em O | `cursos.json` e o painel; temas que viraram módulo usam meses e status do módulo |

- Simula por padrão; `-- --gravar` grava. Outro arquivo: `PLANILHA_PATH=...`.
- Recusa gravar com a planilha aberta no Excel, com outra data de início (Premissas!B3), com cabeçalho mudado
  ou com linha que não existe na API. Nunca sobrescreve fórmula.
- Antes de gravar, faz backup em `..\backups-planilha\` (guarda os 10 últimos) e confere que só as células pedidas mudaram.
- A autoavaliação passa a ser feita no painel (página Habilidades): o que for digitado nessas colunas da planilha é
  sobrescrito, e a simulação avisa antes.

### Prévia pública (`PREVIA=1`)

Uma versão **somente leitura** para quem quiser conhecer o projeto: trilha, conteúdo dos tópicos e enunciados dos exercícios.
Ela existe porque ainda não há login (v0.9 do `ROADMAP.md`): sem contas, qualquer gravação mudaria o mesmo progresso para todo mundo.

- O banco é **só memória**, montado dos JSON a cada início. O `estudos.db` nunca é lido nem gravado, mesmo com `DB_PATH` definido.
- `POST`, `PUT`, `PATCH` e `DELETE` recebem `405`. As rotas com dados pessoais (`/skills`, `/courses`, `/sessions`, `/proximo`, `/progresso`) recebem `404`.
- O painel pergunta ao `/status` se é a prévia e esconde o que é pessoal: as abas Agora, Progresso e Habilidades, o Pomodoro, o status dos tópicos e os prazos do calendário.
- **Falha fechada:** com `NODE_ENV=production` e sem `PREVIA=1`, a API se recusa a subir. Esquecer a variável no servidor derruba o deploy, em vez de publicar uma API em que qualquer pessoa grava.

Para ver a prévia no seu computador (PowerShell):

```powershell
$env:PREVIA = "1"; npm.cmd start
```

A variável vale até você fechar o terminal; para voltar ao modo normal no mesmo terminal, rode `Remove-Item Env:PREVIA`.

#### Deploy no Render

O `render.yaml` descreve o serviço ([Blueprint](https://render.com/docs/blueprint-spec)): plano gratuito, região `virginia` (a mais perto do Brasil),
build com `npm ci --omit=dev` e checagem de saúde em `/api/v1/status`. O deploy é **automático a cada commit na `main`, só depois que o CI
daquele commit passa** (`autoDeployTrigger: checksPass`). A versão do Node vem do `.node-version` (a mesma major do CI).

Criar o serviço (uma vez só, com a sua conta):
1. Entre no [Render Dashboard](https://dashboard.render.com) com o GitHub e clique em **New > Blueprint**.
2. Clique em **Connect** ao lado do `estudos-api` e escolha a branch `main`.
3. Confira a lista do que vai ser criado e clique em **Deploy Blueprint**.

O endereço fica em `https://<nome-do-serviço>.onrender.com`. Um domínio próprio pode ser ligado depois, no campo `domains` do `render.yaml`.
Limites do plano gratuito ([documentação](https://render.com/docs/free)): o serviço dorme após 15 minutos sem acesso e leva cerca de
1 minuto para acordar; são 750 horas grátis por mês; o disco é apagado a cada reinício, o que aqui não faz diferença porque o banco é em memória.

## Endpoints (`/api/v1`)

| Método | Rota | O que faz |
|---|---|---|
| GET | `/status` | Saúde da API |
| GET | `/proximo?limite=3&mes=4` | **O que estudar agora**: módulos do mês (atrasados primeiro) com os próximos tópicos, exercícios pendentes, habilidades por prioridade e cursos do mês |
| GET | `/progresso` | Tópicos concluídos, exercícios resolvidos, resumo por nível e horas dos últimos 7 dias |
| GET | `/modulos?fase=1` | Módulos da trilha com status e progresso calculados |
| GET | `/modulos/:id` | Um módulo com tópicos, recursos, exercícios e a habilidade ligada |
| GET | `/exercicios?modulo=5&status=Pendente` | Exercícios (`Pendente` ou `Resolvido`) |
| GET | `/exercicios/:id` | Um exercício com o enunciado e o comando para rodar os testes |
| GET | `/topicos/:id` | Um tópico |
| PATCH | `/topicos/:id` | Atualiza `status` (`Não iniciado`, `Em andamento`, `Concluído`) |
| GET | `/skills?nivel=Júnior&status=Em andamento&area=Backend` | Lista habilidades |
| GET | `/skills/:id` | Uma habilidade |
| PATCH | `/skills/:id` | Atualiza `hoje` (1–5 ou null), `meta` (1–5), `status` |
| GET | `/courses?prioridade=Alta&status=Não iniciado` | Lista cursos |
| PATCH | `/courses/:id` | Atualiza `status`, `prioridade` |
| GET | `/sessions?de=2026-11-01&ate=2026-11-30` | Sessões de estudo no período |
| POST | `/sessions` | Registra uma sessão: `{ topico_id?, skill_id?, course_id?, minutos, data?, notas? }` |
| DELETE | `/sessions/:id` | Apaga uma sessão |

Status válidos: `Não iniciado`, `Em andamento`, `Concluído`, `Atrasado`, `N/A`.

### Exemplos com curl

```bash
# 1. Faça sua autoavaliação (1 = nunca usei · 5 = ensino outras pessoas)
curl -X PATCH localhost:3000/api/v1/skills/3 -H "Content-Type: application/json" \
  -d '{"hoje": 2, "status": "Em andamento"}'

# 2. Pergunte o que estudar (cada tópico sugerido vem com o id)
curl localhost:3000/api/v1/proximo

# 3. Registre o que estudou (a sessão conta para a habilidade do módulo)
curl -X POST localhost:3000/api/v1/sessions -H "Content-Type: application/json" \
  -d '{"topico_id": 12, "minutos": 50, "notas": "Closures com exemplos"}'

# 4. Marque o tópico como concluído
curl -X PATCH localhost:3000/api/v1/topicos/12 -H "Content-Type: application/json" \
  -d '{"status": "Concluído"}'

# 5. Veja o progresso
curl localhost:3000/api/v1/progresso
```

## Como a prioridade é calculada

Fica em `src/services/plano.ts` (função `pontuarSkill`), de propósito num lugar só para você mexer:

- `(meta − hoje) × 2`: quanto mais longe da meta, mais prioridade (autoavaliação vazia conta como 1);
- nível: júnior +6, pleno +4, sênior +2;
- atrasada (o mês de fim no plano já passou): +1 por mês, até +6;
- "Em andamento": +2, para você terminar o que começou;
- só entram habilidades cujo mês de início já chegou; concluídas e com meta atingida saem da lista;
- empate: vence a que termina antes no plano.

O mês do plano é calculado a partir de 01/11/2026 (mês 1). Para simular outro mês: `?mes=10`.

## Estrutura

```
src/
  app.ts              monta o Express (sem abrir porta; usado pelos testes)
  server.ts           abre a porta
  routes/             HTTP: lê a requisição, valida e responde
  services/           regras puras: prioridade (plano.ts), trilha (trilha.ts), PLANO.md (markdown.ts)
  repositories/       SQL: o único lugar que fala com o banco
  db/database.ts      abre o banco, migra e sincroniza habilidades, cursos, trilha e exercícios
  db/migrate.ts       aplica db/migrations/NNN_nome.sql em ordem (PRAGMA user_version)
  db/habilidades.json habilidades do plano (definição; a autoavaliação fica no banco)
  db/cursos.json      cursos externos (definição; status e prioridade ficam no banco)
  db/habilidades-cursos.ts  sincroniza os dois com o banco pelo slug
  db/trilha.json      fonte da trilha: data de início, módulos, tópicos e recursos
  db/trilha.ts        sincroniza o trilha.json com o banco sem perder o progresso
  db/exercicios.ts    sincroniza exercicios/catalogo.json com o banco e lê os enunciados
  planilha/           API -> planilha: xlsx.ts (edição cirúrgica do .xlsx), alteracoes.ts (regra), atualizar.ts (backup e gravação)
  scripts/            npm run plano (gera o PLANO.md), npm run exercicio (roda e registra) e npm run planilha
  datas.ts            datas no fuso de São Paulo
  constantes.ts       níveis, status e prioridades válidos
  errors.ts           formato único de erro { erro, detalhes }
  validators.ts       validação de entrada
test/                 testes de integração e unidade (Vitest + Supertest)
conteudo/             conteúdo de estudo de cada tópico (<módulo>/<tópico>.md, pelos slugs da trilha)
exercicios/           exercícios de JS, Node e SQL com testes próprios (fora do npm test)
public/               painel web: HTML, CSS e módulos JS puros, servidos pela própria API
  js/app.js           roteamento por hash (#/agora, #/trilha/5) e despacho das ações (data-acao)
  js/paginas/         uma página por arquivo: agora, trilha, progresso, habilidades
iniciar.cmd           dois cliques: sobe a API e abre o painel
.github/workflows/    CI: npm test em cada PR (job testes) e a origem dos PRs para a main (job origem)
.github/rulesets/     regras de proteção da main e da develop, aplicadas no GitHub (ver Fluxo de branches)
```

Mudou o schema? Crie `src/db/migrations/NNN_descricao.sql` com o próximo número. Nunca edite uma migração que já foi para a `develop`.

Mudou a trilha? Edite `src/db/trilha.json` e rode `npm run plano`. O banco se atualiza sozinho ao abrir, mantendo o status dos tópicos (identificados pelo slug). Habilidades e cursos funcionam igual: edite `habilidades.json` ou `cursos.json`, nunca o slug. Um teste falha se o `PLANO.md` ficar desatualizado.

## Fluxo de branches

```
main ← develop ← feat/<nome>   (funcionalidade nova, ex.: feat/post-skills)
               ← mod/<nome>    (modificação no que já existe, ex.: mod/readme-fluxo-branches)
```

- `main`: só recebe o que já foi testado em `develop`.
- `develop`: integração. Cada tarefa ganha uma branch curta que sai dela e volta por PR.
- Começar uma tarefa: `git switch develop`, `git pull` e `git switch -c feat/<nome>`.
- Depois do merge, apague a branch (`git branch -d feat/<nome>`); a próxima tarefa ganha outra.
- Rode `npm test` antes de cada commit; o PR só é aceito com os testes passando.

### Proteção (rulesets do GitHub)

O GitHub obriga o fluxo acima; não depende de lembrar. Os arquivos ficam em `.github/rulesets/`:

- `branches-principais.json` (`main` e `develop`): só entra por PR, com o check `testes` verde, conversas
  resolvidas e merge commit; não dá para apagar a branch nem fazer force push; ninguém tem exceção.
  O PR exige 0 aprovações porque o GitHub não deixa o autor aprovar o próprio PR (o repositório tem uma pessoa).
- `main-so-de-develop.json` (`main`): exige o check `origem`, que só passa quando o PR vem da `develop`.

O arquivo não se aplica sozinho. Depois de mudar um deles e fazer o merge, atualize no GitHub:

```bash
gh api repos/DoraimVini/estudos-api/rulesets
```
```bash
gh api --method PUT repos/DoraimVini/estudos-api/rulesets/<id> --input .github/rulesets/<arquivo>.json
```

O primeiro comando lista os rulesets com o `id`; para criar um novo, use `--method POST` em `.../rulesets`.
Emergência: desative o ruleset em Settings → Rules → Rulesets (fica registrado) em vez de apagar.

## Trilha, roadmap e exercícios

- [`PLANO.md`](PLANO.md): o que estudar em cada mês (13 módulos).
- [`ROADMAP.md`](ROADMAP.md): como a API evolui até a v1.0.
- [`exercicios/`](exercicios/README.md): 18 exercícios de JavaScript, Node e SQL com correção automática.

Dica: não peça para a IA resolver o exercício. Use-a para tirar dúvidas e revisar, e garanta que você consegue explicar cada linha.
