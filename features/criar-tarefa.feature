# language: pt
@sessao-teste @HU-ATV-001
Funcionalidade: Cadastrar e atribuir tarefas

  Cenário: Cadastrar tarefa eventual sem responsáveis e recorrente atribuída
    Dado uma sessão autenticada da aplicação em um ambiente de testes
    Quando cadastro uma casa com nome e somente logradouro
    Então o cadastro retorna a versão inicial da casa
    Quando cadastro uma tarefa eventual e outra recorrente atribuída a mim
    Então cada tarefa aparece na visão de tarefas correspondente
    Quando confirmo a exclusão da casa de teste
    Então a casa é removida da minha lista e seu acesso é encerrado
