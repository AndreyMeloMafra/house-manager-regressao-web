# language: pt
@sessao-teste @HU-FIN-001
Funcionalidade: Registrar e editar despesa da casa

  Cenário: Registrar despesa e corrigir seu vencimento
    Dado uma sessão autenticada da aplicação em um ambiente de testes
    Quando cadastro uma casa com nome e somente logradouro
    Então o cadastro retorna a versão inicial da casa
    Quando registro uma despesa de energia e removo o vencimento
    Então a despesa corrigida aparece na lista geral e sai do mês anterior
    Quando confirmo a exclusão da casa de teste
    Então a casa é removida da minha lista e seu acesso é encerrado
