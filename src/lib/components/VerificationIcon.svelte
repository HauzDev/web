<script lang="ts">
	import BadgeCheck from '@lucide/svelte/icons/badge-check';
	import Bot from '@lucide/svelte/icons/bot';
	import Building from '@lucide/svelte/icons/building-2';
	import Cpu from '@lucide/svelte/icons/cpu';
	import Landmark from '@lucide/svelte/icons/landmark';
	import ShieldCheck from '@lucide/svelte/icons/shield-check';
	import type { VerificationType } from '@hauzdev/js';
	import { m } from '#lib/paraglide/messages.js';
	import { label } from '#lib/text.ts';

	let {
		type,
		size = 16,
		community = false
	}: { type: VerificationType; size?: number; community?: boolean } = $props();

	const styles = {
		USER: { Icon: BadgeCheck, color: 'color-mix(in srgb, #4ea8ff 75%, var(--text))' },
		ORGANIZATION: { Icon: Building, color: 'color-mix(in srgb, #3ecf8e 75%, var(--text))' },
		PLATFORM_OFFICIAL: { Icon: ShieldCheck, color: 'var(--accent)' },
		IMPORTANT_TECH: { Icon: Cpu, color: 'color-mix(in srgb, #b58cff 75%, var(--text))' },
		APP_VERIFIED: { Icon: Bot, color: 'color-mix(in srgb, #2fb8a6 75%, var(--text))' },
		GOVERNMENT: { Icon: Landmark, color: 'color-mix(in srgb, #b8c0cc 75%, var(--text))' }
	};
	const style = $derived(styles[type] ?? styles.USER);
	const name = $derived(
		community ? label('community', type) : type === 'USER' ? m.verified_user() : label('enum', type)
	);
</script>

<span role="img" aria-label={name} title={name} style:color={style.color}>
	<style.Icon {size} />
</span>

<style>
	span {
		display: inline-flex;
		flex: none;
	}
</style>
