# language: pt
@pendente @moradores
Funcionalidade: Convites e participação na casa compartilhada

  @HU-CASA-003 @HU-MOR-001
  Cenário: Impedir o aceite de um convite expirado
    Dado um convite por e-mail emitido há exatamente sete dias
    Quando o destinatário tenta aceitá-lo
    Então o convite está expirado
    E nenhum vínculo é criado

  @HU-CASA-003 @HU-MOR-001
  Cenário: Reenviar e invalidar o convite anterior
    Dado um convite pendente para um endereço de e-mail
    Quando um morador autorizado reenvia o convite
    Então o novo convite tem uma nova validade de sete dias
    E o convite anterior não permite aceite

  @HU-MOR-001
  Cenário: Recusar sem entrar na casa
    Dado um convite vigente para o e-mail verificado da pessoa autenticada
    Quando ela recusa o convite
    Então o convite é encerrado sem criar vínculo

  @HU-MOR-001
  Cenário: Aceitar convite para outra casa no mesmo endereço
    Dado uma pessoa convidada com acesso a uma casa no mesmo endereço
    Quando ela aceita o convite vigente da outra casa
    Então ambas as casas ficam disponíveis e são distinguíveis pelo nome e vínculo

  @HU-MOR-005
  Cenário: Sair da casa sem afetar os demais moradores
    Dado um participante com vínculo ativo que não criou a casa
    Quando ele sai da casa voluntariamente
    Então a casa sai de sua lista e deixa de enviar eventos para ele
    E os dados e os demais vínculos são preservados

  @HU-MOR-005
  Cenário: Impedir saída do criador
    Dado o Morador criador de uma casa existente
    Quando ele solicita sair da casa
    Então seu vínculo permanece ativo
