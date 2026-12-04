# language: pt
@sessao-teste @HU-FIN-002
Funcionalidade: Registrar e desfazer pagamento

  Cenário: Desfazer pagamento de uma despesa sem vencimento
    Dado uma sessão autenticada da aplicação em um ambiente de testes
    Quando cadastro uma casa com nome e somente logradouro
    Então o cadastro retorna a versão inicial da casa
    Quando registro uma despesa de energia e removo o vencimento
    E registro o pagamento e desfaço a marcação
    Então a despesa volta a pendente sem data de pagamento
    Quando confirmo a exclusão da casa de teste
    Então a casa é removida da minha lista e seu acesso é encerrado
