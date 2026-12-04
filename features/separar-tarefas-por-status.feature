# language: pt
@sessao-teste @HU-ATV-006
Funcionalidade: Separar tarefas por status

  Cenário: Uma eventual muda de seção ao concluir e reabrir
    Dado uma sessão autenticada da aplicação em um ambiente de testes
    Quando cadastro uma casa com nome e somente logradouro
    Então o cadastro retorna a versão inicial da casa
    Quando cadastro uma tarefa eventual e outra recorrente atribuída a mim
    E concluo somente a tarefa eventual
    Então a eventual consta entre as concluídas e a recorrente entre as abertas
    Quando reabro a tarefa eventual
    Então as duas tarefas voltam a constar somente entre as abertas
    Quando confirmo a exclusão da casa de teste
    Então a casa é removida da minha lista e seu acesso é encerrado
