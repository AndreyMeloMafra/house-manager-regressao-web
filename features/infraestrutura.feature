# language: pt
@infra
Funcionalidade: Infraestrutura de regressão

  Cenário: O PostgreSQL carrega o dado sintético inicial
    Dado o PostgreSQL do ambiente de regressão
    Quando consulto o marcador da imagem de testes
    Então encontro o marcador sintético habilitado

  Esquema do Cenário: A API simulada reproduz sucesso e indisponibilidade
    Dado o WireMock do ambiente de regressão
    Quando consulto o fixture de endereço "<fixture>"
    Então o mock responde com status <status> e o campo "<campo>" igual a "<valor>"

    Exemplos:
      | fixture     | status | campo  | valor                         |
      | valid       | 200    | source | synthetic-fixture             |
      | unavailable | 503    | code   | REFERENCE_SERVICE_UNAVAILABLE |
