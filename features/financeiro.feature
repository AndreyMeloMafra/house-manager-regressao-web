# language: pt
@pendente @financeiro
Funcionalidade: Visibilidade das despesas da casa

  @HU-FIN-004
  Cenário: Consultar despesa individual de outro morador
    Dado um morador com vínculo ativo na casa
    E uma despesa individual atribuída a outro morador na mesma casa
    Quando o primeiro morador consulta as despesas da casa
    Então a despesa individual aparece com seu tipo e a pessoa responsável
    E a consulta não devolve a renda dos moradores

  @HU-FIN-004
  Cenário: Proteger despesas de uma casa sem vínculo
    Dado um usuário autenticado sem vínculo ativo com outra casa
    Quando ele tenta consultar as despesas daquela casa
    Então a resposta não inclui nenhuma despesa daquela casa

  @HU-FIN-003
  Cenário: Consultar a renda individual de outro morador no mês
    Dado uma casa com rendas de referência registradas para dois moradores no mesmo mês
    Quando um deles consulta o resumo financeiro do mês
    Então ele vê o valor de referência da renda de ambos, identificado por morador

  @HU-FIN-003
  Cenário: Diferenciar renda não informada de renda zero
    Dado um morador com renda de referência igual a zero no mês
    E outro morador sem renda de referência informada no mês
    Quando um morador autorizado consulta o resumo do mês
    Então a primeira renda aparece como zero e a segunda como Não informada

  @HU-FIN-005
  Cenário: Registrar e corrigir a própria renda
    Dado um morador com vínculo ativo na casa
    Quando ele registra a própria renda de referência e depois corrige o valor no mesmo mês
    Então o resumo mostra uma única renda daquele morador no mês com o valor corrigido

  @HU-FIN-005
  Cenário: Impedir o criador de editar a renda de outro morador
    Dado que o criador da casa pode consultar a renda de outro morador
    Quando ele tenta alterar a renda daquele morador pela API
    Então a operação é recusada
    E o valor anterior da renda é preservado

  @HU-FIN-001 @HU-FIN-002
  Cenário: Editar e marcar como paga uma despesa de outro morador
    Dado uma despesa individual criada por outro morador e atribuída a ele
    Quando um morador vinculado corrige o valor do lançamento
    E registra a despesa como paga
    Então a casa vê o valor corrigido e a situação Paga
    E a responsabilidade pela despesa continua com o morador original

  @HU-FIN-001 @HU-FIN-002
  Cenário: Impedir alterações fora da casa
    Dado uma despesa em uma casa à qual o usuário não tem vínculo ativo
    Quando ele tenta corrigir o lançamento ou marcá-lo como pago
    Então a operação é recusada e os dados anteriores são preservados

  @HU-FIN-002
  Cenário: Corrigir a data sugerida antes de confirmar
    Dado um morador autorizado registrando o pagamento de uma despesa
    Então o formulário apresenta o dia atual da casa
    Quando o morador altera a data e confirma
    Então a despesa é marcada como paga na data informada

  @HU-FIN-002
  Cenário: Desfazer o pagamento de uma conta já vencida
    Dado uma despesa paga cujo vencimento é anterior à data atual da casa
    Quando um morador autorizado desfaz a marcação de pagamento
    Então a despesa retorna a Pendente e Vencida
    E a data de pagamento ativa deixa de ser exibida

  @HU-FIN-003 @HU-FIN-005
  Cenário: Recalcular somente o rateio do mês editado
    Dado uma casa com despesas compartilhadas e rendas lançadas em novembro e dezembro
    Quando um morador corrige sua renda de dezembro
    Então o rateio de dezembro usa a renda corrigida
    E as rendas e o rateio de novembro permanecem inalterados

  @HU-FIN-003
  Esquema do Cenário: Mostrar rateio pendente quando a proporção não pode ser calculada
    Dado uma despesa compartilhada e o conjunto de rendas "<rendas>" no mês
    Quando um morador autorizado consulta o resumo
    Então o rateio aparece como pendente com o motivo "<motivo>"
    E as parcelas compartilhadas ficam sem valor calculado

    Exemplos:
      | rendas                      | motivo                |
      | uma informada e outra vazia | Renda não informada    |
      | todas registradas como zero | Soma das rendas é zero |

  @HU-FIN-003
  Cenário: Calcular com renda registrada como zero
    Dado uma despesa compartilhada de R$ 100,00
    E rendas registradas de R$ 0,00 e R$ 2.000,00
    Quando um morador consulta o rateio
    Então as parcelas compartilhadas são R$ 0,00 e R$ 100,00

  @HU-FIN-003
  Cenário: Distribuir o centavo restante pela maior sobra
    Dado uma despesa compartilhada de R$ 100,00
    E rendas registradas de R$ 1.000,00 e R$ 2.000,00
    Quando um morador consulta o rateio
    Então as parcelas são R$ 33,33 e R$ 66,67
    E a soma das parcelas é R$ 100,00

  @HU-FIN-004
  Esquema do Cenário: Impedir acesso financeiro de outros papéis
    Dado uma pessoa vinculada à casa no papel "<papel>"
    Quando ela consulta despesas, rendas, resumo ou indicadores financeiros
    Então os dados financeiros não são apresentados

    Exemplos:
      | papel            |
      | Morador infantil |
      | Visitante        |

  @HU-FIN-002 @HU-FIN-004
  Cenário: Manter uma despesa sem vencimento na listagem geral
    Dado uma despesa pendente sem vencimento na casa
    Quando um morador consulta a listagem geral e o resumo mensal
    Então a despesa aparece na listagem geral
    E não aparece como vencida nem compõe os totais mensais

  @HU-FIN-001 @HU-FIN-002
  Cenário: Registrar a autoria de edição e reversão
    Dado uma despesa paga e um morador com vínculo ativo
    Quando ele edita a despesa e desfaz a marcação de pagamento
    Então a auditoria registra a autoria e o horário de cada alteração
