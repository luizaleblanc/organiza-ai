# Guia de Deploy — Organiza IA (backend Kof)

Este guia cobre o deploy do **backend Kof** (`backend/*.kf`, monólito KofLith) no **Render** via Docker.
O backend Spring Boot foi removido do repositório (o código está na tag `legacy/java-spring-boot`) e não é mais publicado; o guia antigo dele está no histórico do Git.

> **Configuração de 29/12/2026:** o banco de produção é TiDB Cloud, compatível com o protocolo MySQL, na porta 4000.
> O teste desta rodada foi em TiDB 8.5.2 local; não há validação declarada no TiDB Cloud.

---

## Variáveis de ambiente

| Variável | Obrigatória | Padrão | Uso |
|---|---|---|---|
| `KOF_JWT_SECRET` | **sim** | — | Chave HS256 dos tokens, **mínimo 32 caracteres**. Sem ela, ou curta, o servidor **não sobe**, e a mensagem cita só o nome da variável. É a mesma variável que o runtime do Kof usa no pipeline `auth.*` do `kof.web`. Gere com `openssl rand -hex 32`. |
| `KOF_JWT_ISSUER` | não | `organiza-ai` | `iss` gravado e exigido nos tokens. Trocar invalida os tokens já emitidos. |
| `KOF_JWT_AUDIENCE` | não | `organiza-ai-api` | `aud` gravado e exigido nos tokens. |
| `KOF_DB_URL` | **sim em produção** | H2 em `./data/organiza;WRITE_DELAY=0` (fora de produção) | URL **sem** usuário e senha: `mysql://<host TiDB>:4000/<database>?sslMode=verify-full`. TLS é obrigatório; configure o certificado CA conforme a instância. O backend acrescenta `ANSI_QUOTES` para o `kof.orm`. |
| `KOF_DB_USER` / `KOF_DB_PASSWORD` | conforme o banco | vazio | Credenciais separadas da URL. O usuário do TiDB Cloud inclui o prefixo da instância fornecido pelo painel. |
| `KOF_WEB_OUT` | não | `/app/web` na imagem | Pasta do frontend compilado (`kof build frontend --target js`), servida em `/` sem token. Já vem definida no `Dockerfile`: não precisa ser criada no Render. Sem ela, o backend serve só a API e o `/health`. |
| `KOF_ENV` | não | — | `production` torna `KOF_DB_URL` obrigatória. A imagem Docker já define `KOF_ENV=production`. |
| `PORT` | não | `3000` | Porta HTTP. O Render injeta a variável sozinho. A imagem Docker define `PORT=8080`. Um valor não numérico derruba o boot. |
| `KOF_QA` / `KOF_QA_PASSWORD` | só em QA | desligado / sem senha | Habilita rotas de QA fora de produção; a senha de demonstração vem de `KOF_QA_PASSWORD`. |
| `OPENAI_API_KEY` / `OPENAI_BASE_URL` / `OPENAI_MODEL` / `OPENAI_TIMEOUT_MS` | não | sem provedor / URL e modelo padrão do backend | Configuram o coach com OpenAI ou provedor compatível. `OPENAI_API_KEY` **é lida** pelo backend Kof; sem ela o chat usa a resposta determinística. |
| `KOF_SMTP_HOST` / `KOF_SMTP_PORT` / `KOF_SMTP_USER` / `KOF_SMTP_PASSWORD` | não | host e porta padrão; sem credenciais | Envio de e-mail por SMTP com TLS. |
| `KOF_EMAIL_API_URL` / `KOF_EMAIL_API_KEY` / `KOF_EMAIL_FROM` | não | sem provedor | Provedor HTTP de e-mail e endereço do remetente. |
| `KOF_APP_BASE_URL` / `KOF_DIGEST_AT` | não | padrão do backend | URL dos links enviados e horário do resumo diário. |
| `KOF_OUTBOUND_ALLOW_LOCAL_HTTP` | só em teste local | `false` | Permite HTTP de saída apenas para `localhost`/`127.0.0.1` no mock local. |

Em URLs `mysql://` e `mariadb://`, o backend acrescenta `connectTimeout=5000&socketTimeout=8000` se não definidos.

Os nomes `KOF_JWT_*` vêm do `kof.config`: a chave `jwt.secret` é lida da variável `KOF_JWT_SECRET`.
Nenhum segredo entra na imagem nem no repositório (`.env` está no `.gitignore` e no `.dockerignore`).

---

## Rodar e testar localmente (sem Docker)

```powershell
# kof da versão em KOF_VERSION
kof check backend
kof build backend --target jvm --output <pasta-fora-do-repo>\classes

# mesma execução do `kof run` (kof-cli CmdRun): java -cp <classes> Default.Main
$env:KOF_JWT_SECRET = "<64 caracteres hex>"
$h2 = kof deps resolve . | Select-Object -Last 1            # driver H2 do kofdeps (cache em ~/.kof/deps)
java -cp "<pasta-fora-do-repo>\classes;$h2" Default.Main   # sobe na porta 3000 (ou em $env:PORT); banco H2 em .\data

# suíte E2E: sobe o servidor sozinha; sem KOF_JWT_SECRET, gera uma aleatória para a execução
powershell -ExecutionPolicy Bypass -File scripts\test_e2e_flow.ps1 -ClassesDir <pasta-fora-do-repo>\classes -ExtraClasspath $h2
```

**Java:** é preciso o **JDK/JRE 25 ou mais novo**. As classes do projeto são V21, mas o runtime do Kof que o
`kof build` copia junto (`dev/kof/runtime/*`) é compilado pelo JDK 25 do pacote. Num Java 21, o boot morre com
`UnsupportedClassVersionError ... class file version 69.0`.

---

## Docker

```bash
docker build -t organiza-ai-backend .                                              # Kof fixado em KOF_VERSION
docker build --build-arg KOF_TAG=latest -t organiza-ai-backend .  # estável mais recente (só para avaliar troca)
docker run --rm -p 8080:8080 -e KOF_JWT_SECRET=<64 hex> -e KOF_DB_URL=<url sem credenciais> -e KOF_DB_USER=... -e KOF_DB_PASSWORD=... organiza-ai-backend
curl -fsS http://localhost:8080/health                                             # → OK
```

- **Build stage** (`debian:bookworm-slim`): resolve o release Linux mais recente do Kof (ou o `KOF_TAG` fixo),
  baixa o `.tar.gz`, confere o SHA256 contra o `SHA256SUMS` do próprio release e roda `kof check` + `kof build`.
  O tag usado sai sempre no log (`Kof release: ...`).
- O `kof build` não copia o driver JDBC: o build stage roda `kof deps resolve` (H2 e MariaDB Connector/J fixados em `kofdeps`) e gera um fat jar com `--fat --classpath`.
- O `--fat` do Kof (medido no 0.6.3, 0.6.5 e 0.6.6) mantém só o primeiro `META-INF/services/java.sql.Driver` (o do H2), e aí `mysql://` falha com "driver ausente". O build stage refaz esse arquivo com os drivers de todos os jars e falha se faltar `org.mariadb.jdbc.Driver` ou `org.h2.Driver`.
- **Run stage** (`eclipse-temurin:25-jre`): usuário sem privilégios, `java -Dkof.root=/app -jar /app/kof-app.jar`, com `KOF_ENV=production` (sem `KOF_DB_URL` o container não sobe). `/app/data` pertence ao usuário `kof`, para o H2 funcionar quando `KOF_ENV` vier vazio (teste local).

**Validado em 12/10/2026** (Docker 29.3.1, Kof 0.6.3 linux): `docker build` ok. Com `KOF_ENV` vazio (H2) e com
`KOF_ENV=production` contra a Aiven (`sslMode=trust`), o E2E deu 37/38 contra o container (só a #44 falha). Uma conta
criada no container passou intacta por `docker restart` e por `docker kill` + `docker start` (login, salário,
pulso, envelope com gasto e transação), sem a senha nos logs.

**Revalidado em 16/10/2026** com Kof 0.6.5 linux: `docker build` ok (log `Kof release: kof-0.6.5-linux-x86_64`, `java.sql.Driver no jar: org.h2.Driver org.mariadb.jdbc.Driver`) e `docker run` com H2 respondendo `/health` 200.

**Revalidado em 19/10/2026** com Kof 0.6.6 linux: `docker build --build-arg KOF_TAG=kof-0.6.6-linux-x86_64` ok (drivers H2 e MariaDB no jar) e `docker run` com H2 respondendo `/health` 200, `/index.html` 200, `/Default.mjs` 200 e `/api/users/me` 401 sem token.

Teste local com H2, sem banco externo: `docker run --rm -p 8080:8080 -e KOF_ENV= -e KOF_JWT_SECRET=<64 hex> organiza-ai-backend`.

---

## Render

1. No Web Service, use **Runtime: Docker** (o Render builda o `Dockerfile` da raiz; não há Build/Start Command).
2. Em **Environment**, cadastre:

   | Variável | Valor |
   |---|---|
   | `KOF_DB_URL` | `mysql://<host TiDB Cloud>:4000/<database>?sslMode=verify-full` (sem usuário e senha; configure o CA da instância) |
   | `KOF_DB_USER` | usuário do TiDB Cloud com o prefixo da instância |
   | `KOF_DB_PASSWORD` | senha desse usuário (marque como secreta) |
   | `KOF_JWT_SECRET` | valor novo, gerado na hora (`openssl rand -hex 32`), com 32 caracteres ou mais |
   | `KOF_JWT_ISSUER` | `organiza-ai` (opcional; trocar invalida tokens) |
   | `KOF_JWT_AUDIENCE` | `organiza-ai-api` (opcional) |
   | `KOF_ENV` | `production` (a imagem já define; cadastrar deixa explícito) |

   **Não** cadastre `PORT`: o Render injeta sozinho e o backend lê.
3. **Health Check Path:** `/health`, sem autenticação. A rota faz `SELECT 1` no banco e, se a conexão tiver caído, tenta reabri-la. Responde `OK` com 200 quando o banco responde e **503** (`{"error":"Banco de dados indisponível."}`) quando não responde. Com o banco fora, o 503 sai na hora se a porta recusa a conexão, e em até ~21 s se o banco fica mudo (medido com `docker pause`). **Consequência:** se o banco ficar fora, o Render vê o health check falhar e **reinicia o serviço**. Nesse caso, o boot sai com código 1 em menos de 10 s, com a mensagem `nao foi possivel conectar ao banco (esquema mysql)`, até o banco voltar. Quando o banco volta, o processo que está no ar reabre a conexão sozinho, sem precisar de reinício. O keep-alive (`.github/workflows/keep-alive.yml`, `curl -f`) também passa a ficar vermelho quando o banco cai.
4. No TiDB Cloud, ajuste a lista de IPs permitidos para a saída do serviço de aplicação.
5. Depois do deploy: `curl -fsS https://<serviço>.onrender.com/health` → `OK`. O log de boot mostra `banco aberto: esquema mysql`.
6. As variáveis do Spring (`SPRING_DATASOURCE_*`, `API_SECURITY_TOKEN_SECRET`) não são lidas pelo backend Kof.
   `OPENAI_API_KEY` é lida pelo coach Kof e deve ser mantida se o provedor estiver habilitado.

> **TLS:** o TiDB Cloud exige TLS. Use verificação do certificado e do host (`verify-full`) com o CA da instância.
> O teste em TiDB 8.5.2 desta rodada foi local; a conexão com TiDB Cloud ainda precisa ser validada.

> O serviço que está hoje no Render ainda é o Spring antigo (`/actuator/health`). Trocar para esta imagem é um
> deploy e depende do ok da usuária.

---

## Keep-alive

`.github/workflows/keep-alive.yml` faz `curl -fsS` na URL configurada nele. Com `-f`, uma resposta HTTP de erro
deixa o job **vermelho**; antes, sem `-f`, ele ficava verde até com `HTTP 503`, como no run de 07/10 16:09Z.
Hoje ele ainda aponta para o `/actuator/health` do serviço Spring antigo, então fica vermelho até o serviço ser
trocado. Trocar a URL para `/health`, mudar a frequência ou desativar é decisão da usuária.

---

## Checklist

- [ ] `KOF_JWT_SECRET` gerado na hora (nunca um valor de exemplo), com no mínimo 32 caracteres.
- [x] `docker build` e `docker run` locais + E2E contra o container (12/10/2026, H2 e Aiven).
- [ ] `KOF_DB_URL` do TiDB Cloud na porta 4000 com TLS, e `KOF_DB_USER`/`KOF_DB_PASSWORD` cadastrados separadamente.
- [ ] Health check do Render em `/health`.
- [ ] Keep-alive apontando para a URL nova (decisão da usuária).
