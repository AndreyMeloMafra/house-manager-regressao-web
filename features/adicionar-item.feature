# language: pt
@sessao-teste @HU-COM-001
Funcionalidade: Adicionar item de compra

  Cenário: Adicionar itens de tipos diferentes na casa ativa
    Dado uma sessão autenticada da aplicação em um ambiente de testes
    Quando cadastro uma casa com nome e somente logradouro
    Então o cadastro retorna a versão inicial da casa
    Quando adiciono uma compra esporádica e uma recorrente com prazo de 7 dias
    Então ambas aparecem em A comprar na casa ativa
    Quando confirmo a exclusão da casa de teste
    Então a casa é removida da minha lista e seu acesso é encerrado
