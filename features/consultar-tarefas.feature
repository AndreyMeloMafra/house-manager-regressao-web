# language: pt
@sessao-teste @HU-ATV-002
Funcionalidade: Consultar tarefas da casa ativa

  Cenário: Consultar tarefas por responsável e isolar a casa ativa
    Dado uma sessão autenticada da aplicação em um ambiente de testes
    Quando cadastro uma casa com nome e somente logradouro
    Então o cadastro retorna a versão inicial da casa
    Quando cadastro uma tarefa eventual e outra recorrente atribuída a mim
    Então cada tarefa aparece na visão de tarefas correspondente
    Quando cadastro uma casa com nome e somente logradouro
    Então o cadastro retorna a versão inicial da casa
    E a nova casa não exibe tarefas da casa anterior
    Quando confirmo a exclusão da casa de teste
    Então a casa é removida da minha lista e seu acesso é encerrado
