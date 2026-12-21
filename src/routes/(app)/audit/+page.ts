import { redirect } from '@sveltejs/kit';

// A auditoria agora é uma aba da moderação; o endereço antigo continua valendo.
export const load = () => redirect(308, '/moderation?tab=audit');
