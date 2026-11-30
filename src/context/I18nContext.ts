// Shim for the kept components/ui (Modal, Select, MultiSelect): the app is pt-BR only, no i18n.
const t = { close: 'Fechar', select: 'Selecionar', search: 'Buscar', noOptionsFound: 'Nenhuma opção encontrada', done: 'Concluir' };
export const useI18n = () => ({ t });
