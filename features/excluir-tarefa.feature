# language: pt
@sessao-teste @HU-ATV-005
Funcionalidade: Excluir tarefas da casa ativa

  Cenário: Excluir tarefa concluída e preservar as demais tarefas
    Dado uma sessão autenticada da aplicação em um ambiente de testes
    Quando cadastro uma casa com nome e somente logradouro
    Então o cadastro retorna a versão inicial da casa
    Quando cadastro uma tarefa eventual e outra recorrente atribuída a mim
    E concluo a tarefa eventual e excluo sua versão atual
    Então somente a tarefa recorrente permanece na lista
    Quando confirmo a exclusão da casa de teste
    Então a casa é removida da minha lista e seu acesso é encerrado
