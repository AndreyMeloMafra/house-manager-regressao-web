# language: pt
@sessao-teste @HU-COM-002
Funcionalidade: Consultar a lista de compras da casa ativa

  Cenário: Filtrar a lista pelo status e pelo tipo
    Dado uma sessão autenticada da aplicação em um ambiente de testes
    Quando cadastro uma casa com nome e somente logradouro
    Então o cadastro retorna a versão inicial da casa
    Quando adiciono uma compra esporádica e uma recorrente com prazo de 7 dias
    Então ambas aparecem em A comprar na casa ativa
    E o filtro de recorrentes mostra apenas o item com prazo
    E a lista de comprados da casa está vazia
    Quando confirmo a exclusão da casa de teste
    Então a casa é removida da minha lista e seu acesso é encerrado
