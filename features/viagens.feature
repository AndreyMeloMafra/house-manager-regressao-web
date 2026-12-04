# language: pt
@pendente @viagens
Funcionalidade: Guardar destinos e possíveis roteiros da casa

  @HU-VIA-001
  Cenário: Registrar com apenas o destino
    Dado um morador autorizado na casa ativa
    Quando ele registra "Chapada Diamantina" sem sugestões de roteiro
    Então o destino aparece na lista da casa

  @HU-VIA-002
  Cenário: Consultar e alterar as sugestões de roteiro
    Dado um destino cadastrado na casa ativa
    Quando um morador autorizado salva duas sugestões em texto livre
    Então outro participante da casa pode consultar as duas sugestões no mesmo registro

  @HU-VIA-002
  Cenário: Proteger os destinos de outra casa
    Dado que outra casa possui um destino registrado
    Quando um participante consulta os destinos de sua casa
    Então os registros da outra casa não são apresentados
