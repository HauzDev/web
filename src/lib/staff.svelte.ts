/** Ação da equipe da plataforma sobre um perfil ou comunidade, aberta de qualquer menu. */
export type StaffRequest = { onchange?: (() => unknown) | undefined } & (
	| { username: string; action: 'punish' | 'verify' | 'unverify' | 'role' | 'invites' | 'beta' }
	| { community: string; action: 'verify' | 'unverify' | 'suspend' | 'delete' }
);

export const staffDialog = $state<{ request: StaffRequest | undefined }>({ request: undefined });
export const openStaff = (request: StaffRequest) => (staffDialog.request = request);
