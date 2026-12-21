<script lang="ts">
	import type { CommunityMember, CommunityRole, MemberSidebar, Presence } from '@hauzdev/js';
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import Badges from '#lib/components/Badges.svelte';
	import PresenceDot from '#lib/components/PresenceDot.svelte';
	import MemberCard from '#lib/components/MemberCard.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { MEMBER_POSITION, roleName } from '#lib/roles.ts';
	import { compact, hue } from '#lib/text.ts';

	let {
		sidebar,
		community
	}: { sidebar: MemberSidebar & { hoisted_roles?: CommunityRole[] }; community: string } = $props();

	let viewing = $state.raw<CommunityMember>();

	const presenceOf = (member: CommunityMember): Presence => member.presence ?? 'offline';
	/** Online vai para o grupo do cargo exibido mais alto que tiver; o resto, para "Online". */
	let groups = $derived.by(() => {
		const online = sidebar.members.filter((member) => presenceOf(member) !== 'offline');
		const hoisted = sidebar.hoisted_roles ?? [];
		// Os ids vêm sem o cargo de membro, que todo mundo tem.
		const groupOf = (member: CommunityMember) =>
			hoisted.find((role) => role.position === MEMBER_POSITION || member.roles?.includes(role.id));
		const rest = online.filter((member) => !groupOf(member));
		return [
			...hoisted.map((role) => {
				const members = online.filter((member) => groupOf(member) === role);
				return { id: role.id, label: `${roleName(role)} — ${compact(members.length)}`, members };
			}),
			{
				id: 'online',
				// Sem cargos exibidos, o total vem do servidor: a lista pode estar cortada.
				label: m.online_count({ count: compact(hoisted.length ? rest.length : sidebar.online) }),
				members: rest
			},
			{
				id: 'offline',
				label: m.presence_offline(),
				members: sidebar.members.filter((member) => presenceOf(member) === 'offline')
			}
		].filter((group) => group.members.length);
	});
</script>

{#each groups as group (group.id)}
	<h2>{group.label}</h2>
	<ul>
		{#each group.members as member (member.profile.username)}
			{const profile = $derived(member.profile)}
			<li class={[presenceOf(member) === 'offline' && 'away']}>
				<button
					type="button"
					class="ghost"
					aria-haspopup="dialog"
					onclick={() => (viewing = member)}
				>
					<span class="who">
						<span class="mono" style:--h={hue(profile.username)}>
							<AvatarContent avatar={profile.avatar} name={profile.username} size={64} />
						</span>
						<span class="presence"><PresenceDot presence={presenceOf(member)} /></span>
					</span>
					<span class="name">{profile.name || profile.username}</span>
					<Badges {profile} size={12} />
				</button>
			</li>
		{/each}
	</ul>
{/each}
{#if sidebar.online_only}<p class="muted">{m.online_only()}</p>{/if}

{#if viewing}
	<MemberCard
		profile={viewing.profile}
		member={viewing}
		{community}
		onclose={() => (viewing = undefined)}
	/>
{/if}

<style>
	h2 {
		margin: 0.5rem 0.5rem 0.25rem;
		font-size: 0.7rem;
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--faint);
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	button {
		width: 100%;
		justify-content: flex-start;
		border: 0;
		color: var(--text) !important;
		font-weight: 400;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.3rem 0.5rem;
		border-radius: 8px;
		font-size: 0.9rem;
	}
	button:hover {
		background: var(--hover);
	}
	.away {
		opacity: 0.55;
	}
	.who {
		position: relative;
		display: flex;
		flex: none;
	}
	.mono {
		width: 1.8rem;
		height: 1.8rem;
		border-radius: 50%;
		font-size: 0.7rem;
	}
	.presence {
		position: absolute;
		right: -2px;
		bottom: -2px;
		display: flex;
		border: 2px solid var(--main);
		border-radius: 50%;
	}
	.name {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	p {
		margin: 0.5rem;
		font-size: 0.8rem;
	}
</style>
