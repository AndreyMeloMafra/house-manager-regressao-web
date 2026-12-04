# language: pt
@api
Funcionalidade: Proteção das rotas privadas

  Cenário: Uma pessoa sem sessão não pode listar casas
    Dado a aplicação House Manager em um ambiente de testes
    Quando consulto a lista de casas sem enviar uma sessão
    Então a API retorna 401 com um erro de autenticação
