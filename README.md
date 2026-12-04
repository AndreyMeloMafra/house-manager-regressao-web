# Regressão web do House Manager

Projeto independente de regressão em Gherkin (português) com Cucumber.js e Node.js. Os cenários de negócio apontam para histórias do vault por tags HU. Use Node.js 22, 24 ou 26+, npm e, para infraestrutura, Docker com Compose.

## Executar da raiz deste projeto

```powershell
npm ci
npm test
```

O perfil padrão verifica o OpenAPI local. Se o vault estiver em outro caminho, defina `OPENAPI_PATH` com o caminho do JSON.

```powershell
docker compose build
docker compose up -d --wait
npm run test:infra
docker compose down
```

O perfil de infraestrutura faz uma consulta real ao PostgreSQL e verifica respostas 200 e 503 da API simulada. Se alterar as portas usando `HM_DB_PORT` ou `HM_MOCK_PORT`, ajuste também `DATABASE_URL` ou `MOCK_BASE_URL` para os testes. O volume do PostgreSQL é persistido por padrão. Para recarregar os dados iniciais, remova apenas o volume descartável deste projeto com `docker compose down --volumes`, sabendo que isso apaga os dados locais de teste.

```powershell
$env:APP_BASE_URL = 'http://127.0.0.1:8080'
npm run test:api
```

Esse perfil precisa de uma instância de testes do House Manager e verifica que a API rejeita a leitura sem sessão. Os cenários `@pendente` aguardam a aplicação e a preparação de dados, sessão e navegação de dois moradores. Eles ficam fora dos perfis executáveis. Quando forem automatizados, vincule-os ao perfil apropriado e verifique o fluxo completo no navegador, incluindo viewport móvel.

## Incorporar uma jornada

- Crie ou atualize o cenário em `features/` na mesma entrega da mudança de comportamento e vincule a história com `@HU-...`. Reaproveite passos em `src/steps/` e fixtures sintéticas.
- Separe o estado de preparação, a ação e o resultado observável. Escolha o perfil pelo que está sendo verificado e execute o cenário antes de considerar a automação concluída.
- Quando o cenário depender de uma parte indisponível da aplicação ou do ambiente, marque `@pendente` e registre na demanda técnica o que falta para executá-lo.
- Mantenha os testes unitários, de integração e de componentes no repositório onde a mudança foi implementada. Este projeto executa a regressão compartilhada de contratos, infraestrutura, API e jornadas.

Nos passos web, verifique a ação e seus efeitos na tela. Inclua campos obrigatórios ou inválidos, disponibilidade dos botões, submissão, mensagens e mudança de tela conforme o critério da história. Execute a jornada em viewport móvel e verifique em desktop os comportamentos que dependem do layout. Os testes detalhados de componentes ficam junto ao frontend.

## Estrutura

- `features/` contém as especificações Gherkin.
- `src/steps/` contém os passos executáveis.
- `containers/` contém os Dockerfiles e fixtures sintéticas.
- `compose.yaml` conecta as imagens e publica as portas apenas no endereço de loopback.

O perfil `sessao` verifica a criação de casa com endereço parcial em uma instância de testes. Execute `npx cucumber-js --profile sessao` com `APP_BASE_URL` e `APP_TEST_SESSION_COOKIE` (no formato `JSESSIONID=…`) apontando para uma conta fictícia. O cenário cria um registro de teste com nome único.
# house-manager-regressao-web

O perfil `convite` precisa de uma instância de testes com SMTP configurado, `APP_BASE_URL`, `APP_TEST_SESSION_COOKIE` da conta criadora e `APP_TEST_INVITEE_EMAIL` e `APP_TEST_INVITEE_COOKIE` de uma segunda conta fictícia com e-mail verificado. O cenário envia um convite à conta informada.
