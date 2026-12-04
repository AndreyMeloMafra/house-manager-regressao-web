# language: pt
@sessao-teste @HU-FIN-003
Funcionalidade: Consultar resumo e rateio do mês

  Cenário: Distinguir renda ausente e despesa sem vencimento no resumo
    Dado uma sessão autenticada da aplicação em um ambiente de testes
    Quando cadastro uma casa com nome e somente logradouro
    Então o cadastro retorna a versão inicial da casa
    Quando registro uma despesa de energia e removo o vencimento
    Então o resumo do mês apresenta rateio pendente e exclui a despesa sem vencimento
    Quando confirmo a exclusão da casa de teste
    Então a casa é removida da minha lista e seu acesso é encerrado
