<script lang="ts">
	import ExternalLink from '@lucide/svelte/icons/external-link';
	import { safeUrl } from '#lib/markdown.ts';

	let { source }: { source: string } = $props();

	/** O último pedaço do texto, se for um link; a prévia não busca nada na rede. */
	let link = $derived.by(() => {
		const last = /(?:^|[\s(])(?:\[[^\]]*\]\()?(https?:\/\/[^\s)<>]+)\)?\s*$/i.exec(
			source.trimEnd()
		);
		const url = last && safeUrl(last[1]!);
		if (!url) return;
		try {
			const parsed = new URL(url);
			return {
				url,
				host: parsed.hostname.replace(/^www\./, ''),
				path: (parsed.pathname + parsed.search).replace(/^\/$/, '')
			};
		} catch {
			return;
		}
	});
</script>

{#if link}
	<a class="embed card" href={link.url} target="_blank" rel="noopener noreferrer nofollow ugc">
		<ExternalLink size={18} />
		<span class="text">
			<strong>{link.host}</strong>
			{#if link.path}<small class="muted">{link.path}</small>{/if}
		</span>
	</a>
{/if}

<style>
	.embed {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.7rem 0.9rem;
		color: inherit;
		text-decoration: none;
	}
	.embed:hover {
		background: var(--hover);
	}
	.text {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	small {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
</style>
