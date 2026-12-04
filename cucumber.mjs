const common = {
  paths: ['features/**/*.feature'],
  import: ['src/steps/*.mjs'],
  format: ['progress'],
};

export default {
  ...common,
  tags: '@contrato and not @pendente',
};

export const infra = { ...common, tags: '@infra and not @pendente' };
export const api = { ...common, tags: '@api and not @pendente' };

export const sessao = { ...common, tags: '@sessao-teste and not @pendente' };

export const convite = { ...common, tags: '@convite-teste and not @pendente' };
