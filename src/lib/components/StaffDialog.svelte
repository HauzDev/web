<script lang="ts">
	import {
		BETA_FLAGS,
		type BetaFlag,
		type CommunityVerificationType,
		type VerificationType
	} from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { options } from '#lib/options.ts';
	import { label } from '#lib/text.ts';
	import { m } from '#lib/paraglide/messages.js';
	import type { StaffRequest } from '#lib/staff.svelte.ts';
	import Form, { type Field, type Values } from './Form.svelte';
	import Modal from './Modal.svelte';

	let { request, onclose }: { request: StaffRequest; onclose: () => unknown } = $props();

	const reason: Field = { name: 'reason', label: m.reason(), required: true };
	const duration: Field = { name: 'duration', label: m.duration(), type: 'number' };
	const minutes = (v: Values) => (v.duration ? { duration_minutes: Number(v.duration) } : {});

	let form = $derived.by<{
		title: string;
		fields: Field[];
		submit: (v: Values) => Promise<unknown>;
	}>(() => {
		if ('community' in request) {
			const name = request.community;
			switch (request.action) {
				case 'verify':
				case 'unverify': {
					const grant = request.action === 'verify';
					return {
						title: grant ? m.grant_verification() : m.revoke_verification(),
						fields: grant
							? [
									{
										name: 'type',
										label: m.type(),
										type: 'select',
										options: [
											'ORGANIZATION',
											'PLATFORM_OFFICIAL',
											'IMPORTANT_TECH',
											'GOVERNMENT'
										].map((value) => ({ value, label: label('community', value) }))
									},
									reason
								]
							: [reason],
						submit: (v) =>
							grant
								? api.moderation.grantCommunityVerification(name, {
										type: v.type as CommunityVerificationType,
										reason: v.reason!
									})
								: api.moderation.revokeCommunityVerification(name, v.reason!)
					};
				}
				case 'suspend':
					return {
						title: m.suspend(),
						fields: [reason, duration],
						submit: (v) =>
							api.moderation.suspendCommunity(name, { reason: v.reason!, ...minutes(v) })
					};
				default:
					return {
						title: m.delete_community(),
						fields: [reason],
						submit: (v) => api.moderation.removeCommunity(name, v.reason!)
					};
			}
		}
		const { username } = request;
		switch (request.action) {
			case 'punish':
				return {
					title: m.punish(),
					fields: [
						{
							name: 'type',
							label: m.type(),
							type: 'select',
							options: options(['WARN', 'SUSPEND', 'BAN'])
						},
						reason,
						duration
					],
					submit: (v) =>
						api.moderation.punish(username, {
							type: v.type as 'WARN' | 'SUSPEND' | 'BAN',
							reason: v.reason!,
							...minutes(v)
						})
				};
			case 'role':
				return {
					title: m.platform_role(),
					fields: [
						{
							name: 'role',
							label: m.role(),
							type: 'select',
							options: options(['MEMBER', 'MODERATOR', 'ADMIN'])
						}
					],
					submit: (v) =>
						api.moderation.setRole(username, v.role as 'MEMBER' | 'MODERATOR' | 'ADMIN')
				};
			case 'verify':
				return {
					title: m.grant_verification(),
					fields: [
						{
							name: 'type',
							label: m.type(),
							type: 'select',
							options: options([
								'USER',
								'ORGANIZATION',
								'PLATFORM_OFFICIAL',
								'IMPORTANT_TECH',
								'GOVERNMENT'
							])
						},
						reason
					],
					submit: (v) =>
						api.moderation.grantVerification(username, {
							type: v.type as VerificationType,
							reason: v.reason!
						})
				};
			case 'unverify':
				return {
					title: m.revoke_verification(),
					fields: [reason],
					submit: (v) => api.moderation.revokeVerification(username, v.reason!)
				};
			case 'beta':
				return {
					title: m.beta_flag_give(),
					fields: [
						{
							name: 'flag',
							label: m.beta_flag(),
							type: 'select',
							options: options(BETA_FLAGS)
						},
						{
							name: 'give',
							label: m.type(),
							type: 'select',
							options: [
								{ value: 'grant', label: m.beta_flag_grant() },
								{ value: 'revoke', label: m.beta_flag_revoke() }
							]
						}
					],
					submit: (v) =>
						v.give === 'revoke'
							? api.moderation.revokeBetaFlag(username, v.flag as BetaFlag)
							: api.moderation.grantBetaFlag(username, v.flag as BetaFlag)
				};
			default:
				return {
					title: m.give_invites(),
					fields: [{ name: 'quantity', label: m.quantity(), type: 'number', value: '1' }],
					submit: (v) => api.moderation.createInvites(username, Number(v.quantity ?? 1))
				};
		}
	});

	let target = $derived('community' in request ? `c/${request.community}` : `@${request.username}`);
</script>

<Modal {onclose} title={`${form.title} · ${target}`}>
	<Form
		button={form.title}
		fields={form.fields}
		submit={async (v) => {
			await form.submit(v);
			await request.onchange?.();
			onclose();
		}}
	/>
</Modal>
