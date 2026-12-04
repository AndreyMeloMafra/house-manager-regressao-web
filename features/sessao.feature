# language: pt
@BT-PLAT-001
Funcionalidade: Sessão web da plataforma

  @api
  Esquema do Cenário: Proteger operações de sessão sem autenticação
    Dado a aplicação House Manager em um ambiente de testes
    Quando envio "<metodo>" para "<rota>" sem enviar uma sessão
    Então a API retorna 401 com um erro de autenticação

    Exemplos:
      | metodo | rota                   |
      | GET    | /api/v1/session        |
      | POST   | /api/v1/session/logout |

  @pendente
  Cenário: Autenticar com o provedor e encerrar a sessão
    Dado uma conta de teste no provedor OIDC
    Quando clico em Entrar e concluo o login no navegador
    Então retorno ao frontend e vejo meu nome
    E o logout com token inválido retorna 403
    E ao clicar em Sair volto à tela Entrar
