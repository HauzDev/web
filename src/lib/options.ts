import { label } from './text.ts';

export const options = (values: readonly string[]) =>
	values.map((value) => ({ value, label: label('enum', value) }));

export const flags = (permissions: Record<string, number>) =>
	Object.entries(permissions).map(([name, bit]) => ({ bit, label: label('perm', name) }));

export const reportReasons = [
	'SPAM',
	'HARASSMENT',
	'HATE',
	'SEXUAL',
	'VIOLENCE',
	'ILLEGAL',
	'IMPERSONATION',
	'OTHER'
] as const;
