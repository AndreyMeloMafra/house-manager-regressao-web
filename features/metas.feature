# language: pt
@pendente @metas
Funcionalidade: Registrar metas pessoais e compartilhadas

  @HU-MET-001
  Cenário: Registrar uma meta pessoal apenas com título
    Dado um morador autorizado na casa ativa
    Quando ele cadastra uma meta informando só o título "Organizar os documentos"
    Então a meta aparece para ele como Em aberto
    E outro participante da casa não vê a meta

  @HU-MET-001
  Cenário: Compartilhar e concluir uma meta
    Dado uma meta compartilhada com a casa e um próximo passo informado
    Quando a pessoa que a criou marca a meta como concluída
    Então os participantes da casa podem consultar a meta Concluída
    E a meta continua com o próximo passo cadastrado

  @HU-MET-001
  Cenário: Recusar alteração de meta compartilhada por outro participante
    Dado uma meta compartilhada criada por outro morador
    Quando um participante tenta alterar o próximo passo
    Então a alteração é recusada e o valor anterior permanece
