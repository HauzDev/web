import { ApiError } from '@hauzdev/js';
import { api } from '#lib/api.ts';

// Só muda no navegador: a página renderizada no servidor é sempre a de visitante.
export const visitor = $state({ logged: false });

export async function checkVisitor() {
	try {
		await api.profile.get();
		visitor.logged = true;
	} catch (error) {
		// Código 7: entrou, mas ainda não criou o perfil.
		visitor.logged = error instanceof ApiError && error.code === 7;
	}
}
