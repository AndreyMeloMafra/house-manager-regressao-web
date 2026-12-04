# language: pt
@sessao-teste @HU-FIN-004
Funcionalidade: Consultar despesas da casa

  Cenário: Separar listagem geral de despesas com vencimento no mês
    Dado uma sessão autenticada da aplicação em um ambiente de testes
    Quando cadastro uma casa com nome e somente logradouro
    Então o cadastro retorna a versão inicial da casa
    Quando registro uma despesa de energia e removo o vencimento
    Então a despesa corrigida aparece na lista geral e sai do mês anterior
    E a listagem de despesas não expõe renda
    Quando confirmo a exclusão da casa de teste
    Então a casa é removida da minha lista e seu acesso é encerrado
