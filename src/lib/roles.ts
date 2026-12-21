import { m } from '#lib/paraglide/messages.js';

/** Posições reservadas pela API (cargo base e cargos do topo): não podem ser trocadas. */
export const RESERVED = [0, 254, 255] as const;
/** Nas organizações só o 0 e o 255 são reservados. */
export const ORGANIZATION_RESERVED = [0, 255] as const;
/** Cargo do dono. */
export const OWNER_POSITION = 0;
export const MEMBER_POSITION = 254;
export const GUEST_POSITION = 255;
/** Nas organizações o cargo de membro é o 255. */
export const ORGANIZATION_MEMBER_POSITION = 255;
export const MIN_POSITION = 1;
export const MAX_POSITION = 253;
export const ORGANIZATION_MAX_POSITION = 254;

export const maxPosition = (organization = false) =>
	organization ? ORGANIZATION_MAX_POSITION : MAX_POSITION;
export const DEFAULT_COLOR = 0x99aab5;

export const isReserved = (position: number, organization = false) =>
	((organization ? ORGANIZATION_RESERVED : RESERVED) as readonly number[]).includes(position);

/** Da menor para a maior posição. */
export const sortRoles = <T extends { position: number }>(roles: T[]) =>
	[...roles].sort((a, b) => a.position - b.position);

/** Primeira posição livre, de 253 descendo até 1; undefined se todas estiverem ocupadas. */
export function freePosition(
	roles: { position: number }[],
	organization = false
): number | undefined {
	const used = new Set(roles.map((role) => role.position));
	for (let position = maxPosition(organization); position >= MIN_POSITION; position--) {
		if (!used.has(position)) return position;
	}
	return undefined;
}

export const hex = (color: number | null | undefined) =>
	`#${(color ?? DEFAULT_COLOR).toString(16).padStart(6, '0')}`;

export const roleColor = (role: { color?: number | null }) => hex(role.color);

/** Nome para quem vê: nos cargos fixos vem da posição, no idioma do usuário. */
export function roleName(role: { name: string; position: number }, organization = false): string {
	if (role.position === OWNER_POSITION) return m.role_name_owner();
	if (role.position === (organization ? ORGANIZATION_MEMBER_POSITION : MEMBER_POSITION))
		return m.role_name_member();
	if (!organization && role.position === GUEST_POSITION) return m.role_name_guest();
	return role.name;
}
