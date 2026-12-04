# language: pt
@sessao-teste @HU-COM-004
Funcionalidade: Remover item de compra da casa ativa

  Cenário: Rejeitar a remoção desatualizada e cancelar uma reposição ao remover
    Dado uma sessão autenticada da aplicação em um ambiente de testes
    Quando cadastro uma casa com nome e somente logradouro
    Então o cadastro retorna a versão inicial da casa
    Quando adiciono uma compra esporádica e uma recorrente com prazo de 7 dias
    E edito e confirmo a compra recorrente
    Então a compra aparece em Comprados com previsão de reposição
    E a remoção com a versão anterior é recusada
    Quando removo a compra com a versão atual
    Então a compra removida não aparece na lista permanente
    Quando confirmo a exclusão da casa de teste
    Então a casa é removida da minha lista e seu acesso é encerrado
