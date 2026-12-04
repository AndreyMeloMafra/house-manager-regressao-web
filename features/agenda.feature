# language: pt
@pendente @agenda
Funcionalidade: Agenda semanal e importação de compromissos

  @HU-AGE-001
  Cenário: Distinguir compromissos pessoais e compartilhados
    Dado um compromisso pessoal e um compartilhado na mesma casa
    Quando outro participante consulta a semana
    Então ele vê somente o compromisso compartilhado
    E não pode editar o compromisso de outra pessoa

  @HU-AGE-002
  Esquema do Cenário: Salvar somente compromissos selecionados da origem externa
    Dado dois compromissos na semana consultada na origem "<origem>"
    Quando um morador seleciona apenas um compromisso e confirma
    Então a agenda semanal mostra uma cópia pessoal apenas do compromisso selecionado

    Exemplos:
      | origem                            |
      | Google Agenda                     |
      | Microsoft Outlook ou Microsoft 365 |
      | Calendário da Apple em arquivo ICS |

  @HU-AGE-002
  Cenário: Repetir a importação sem sobrescrever a cópia local
    Dado um compromisso externo importado e editado na agenda da casa
    Quando o mesmo morador tenta importar outra vez a mesma ocorrência
    Então a agenda mantém uma única cópia com a edição local

  @HU-AGE-002
  Cenário: Compartilhar explicitamente um compromisso importado
    Dado que um morador selecionou um compromisso externo na prévia
    Quando ele escolhe Compartilhado e confirma a importação
    Então os outros participantes vinculados podem consultar a cópia na agenda da casa
    E o compromisso externo permanece inalterado
