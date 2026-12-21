import {
	ApiError,
	hasPermission,
	type Community,
	type MyFlags,
	type OrganizationSummary,
	type Profile
} from '@hauzdev/js';
import { remember } from './accounts.ts';
import { acting, idOf, setActing } from './acting.ts';
import { api } from './api';
import { syncLanguage } from './language.ts';
import { links, loadTrusted } from './links.svelte.ts';
import { errorText } from './text.ts';

type Status = 'loading' | 'guest' | 'no-profile' | 'ready' | 'terms' | 'error';

export const session = $state<{
	status: Status;
	expired: boolean;
	/** Visitante pediu para entrar a partir de uma página pública. */
	signingIn: boolean;
	unread: number;
	staff: boolean;
	/** Flags de teste da conta (GET /user/me/flags): só as que tem. */
	flags: MyFlags;
	/** Trocando de conta: a tela antiga fica parada até a nova chegar. */
	switching: boolean;
	/** Cresce a cada troca de conta, para a tela ser remontada. */
	epoch: number;
	error: string;
	user: Profile | null;
	/** Organização em nome da qual se está agindo. */
	organization: OrganizationSummary | null;
	communities: Community[];
	/** Organizações em que a pessoa está, carregadas junto com a sessão. */
	organizations: OrganizationSummary[];
	/** Onde foi publicada a postagem aberta, para a navegação destacar o canal. */
	viewing?: { community: string; channel: string | undefined } | undefined;
}>({
	status: 'loading',
	expired: false,
	signingIn: false,
	unread: 0,
	staff: false,
	flags: {},
	switching: false,
	epoch: 0,
	error: '',
	user: null,
	organization: null,
	organizations: [],
	communities: []
});

export async function loadSession({ quiet = false } = {}) {
	// Na troca de conta a tela atual continua à vista, sem a tela de carregamento.
	if (!quiet) session.status = 'loading';
	session.expired = false;
	session.signingIn = false;
	session.unread = 0;
	session.staff = false;
	session.flags = {};
	links.trusted = [];
	try {
		session.user = await api.profile.get();
		await syncLanguage();
		const chosen = acting();
		let organization: OrganizationSummary | null = null;
		// Pré-carrega as organizações; a falha aqui não impede o uso do app.
		session.organizations = await api.organizations.list().catch(() => session.organizations);
		if (chosen) {
			const found = session.organizations.find((item) => idOf(item) === chosen.id);
			if (!found) {
				// Saiu da organização: volta a agir como a pessoa.
				setActing(null);
			}
			organization = found ?? null;
		}
		session.organization = organization;
		await loadCommunities();
		session.expired = false;
		remember(session.user.username, session.user.name, session.user.avatar);
		session.status = 'ready';
		// Sem a lista, os links externos só voltam a perguntar.
		void loadTrusted().catch(() => {});
		// Só para o menu: falhas aqui não impedem o uso do app.
		void api.me
			.notifications({ unread: true, limit: 1 })
			.then((result) => (session.unread = result.unread))
			.catch(() => {});
		void api.me
			.flags()
			.then((flags) => (session.flags = flags))
			.catch(() => {});
		void api.moderation
			.reports({ limit: 1 })
			.then(() => (session.staff = true))
			.catch(() => (session.staff = false));
	} catch (error) {
		if (error instanceof ApiError && error.code === 1) session.status = 'guest';
		else if (error instanceof ApiError && error.code === 7) session.status = 'no-profile';
		else if (error instanceof ApiError && error.code === 22) session.status = 'terms';
		else {
			session.error = errorText(error);
			session.status = 'error';
		}
	}
}

/** Para ações que exigem conta: ao visitante abre o login e devolve false. */
export function requireLogin() {
	if (session.status === 'ready') return true;
	session.signingIn = true;
	return false;
}

/** Perfil que está agindo: a organização escolhida ou a pessoa. */
export const actor = () => session.organization?.profile ?? session.user;

/** Sem a máscara de permissões na resposta, deixa a API decidir. */
export function organizationCan(permission: number) {
	const mask = (session.organization as { permissions?: number } | null)?.permissions;
	return mask === undefined || hasPermission(mask, permission);
}

export async function loadCommunities() {
	session.communities = await api.communities.mine();
}
