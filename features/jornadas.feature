# language: pt
@pendente
Funcionalidade: Regressão das jornadas compartilhadas

  @HU-CASA-003 @HU-MOR-001
  Cenário: A pessoa convidada entra na casa após aceitar o convite
    Dado uma casa criada por um morador
    E um convite válido para outra pessoa
    Quando a pessoa aceita o convite na sua sessão
    Então ela passa a ver a casa com o papel concedido
    E repetir o aceite não duplica o vínculo

  @HU-MOR-004
  Cenário: Um vínculo removido deixa de ter acesso
    Dado dois moradores conectados à mesma casa
    Quando um morador autorizado remove o vínculo do outro
    Então o participante removido não consegue reler os dados dessa casa
    E sua sessão deixa de receber os eventos dessa casa

  @HU-COM-003
  Cenário: A marcação de compra aparece para outro morador
    Dado duas sessões autorizadas na mesma casa com um item a comprar
    Quando uma delas marca o item como comprado
    Então a outra sessão vê o estado Comprado após atualizar os dados
    E o item deixa de aparecer no filtro A comprar

  @HU-ATV-003
  Cenário: Concluir uma tarefa semanal calcula a próxima data uma vez
    Dado uma tarefa semanal aberta em uma casa
    Quando um morador registra sua conclusão em 2026-12-01
    Então a próxima data é 2026-12-08
    E repetir a solicitação com a mesma chave preserva uma única realização
