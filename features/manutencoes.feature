# language: pt
@pendente @manutencoes
Funcionalidade: Registrar e acompanhar manutenções da casa

  @HU-MAN-001
  Cenário: Registrar com título e deixar campos complementares vazios
    Dado um Morador infantil com vínculo ativo na casa
    Quando ele registra uma manutenção informando apenas o título "Verificar vazamento"
    Então a manutenção aparece na casa com estado Aberta

  @HU-MAN-002 @HU-MAN-003
  Cenário: Concluir uma manutenção após iniciar o serviço
    Dado uma manutenção Aberta na casa
    Quando um Morador autorizado a marca Em andamento e depois Concluída
    Então a manutenção continua consultável com estado Concluída

  @HU-MAN-003
  Cenário: Recusar conclusão direta de uma manutenção aberta
    Dado uma manutenção Aberta na casa
    Quando um Morador autorizado tenta concluir sem iniciar o serviço
    Então o estado Aberta é preservado

  @HU-MAN-003
  Cenário: Impedir edição por Morador infantil e Visitante
    Dado uma manutenção Em andamento na casa
    Quando um Morador infantil ou Visitante tenta concluir a manutenção
    Então a operação é recusada
    E a manutenção continua disponível para consulta
