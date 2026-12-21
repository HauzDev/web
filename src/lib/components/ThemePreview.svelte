<!-- Miniatura decorativa do /app, pintada com as variáveis do tema. -->
<script lang="ts">
	import { asset } from '$app/paths';
	import type { Theme } from '#lib/themes.ts';

	let { theme }: { theme: Theme } = $props();
</script>

<span class="preview" data-theme={theme} aria-hidden="true">
	<span class="sidebar">
		<span class="brand"><img src={asset('logo.svg')} alt="" /><i></i></span>
		<span class="account"><b></b><i></i></span>
		<span class="item on"><i></i></span>
		<span class="item"><i></i></span>
		<span class="item"><i></i></span>
		<span class="item community"><b style:--h="210"></b><i></i></span>
		<span class="item community"><b style:--h="140"></b><i></i></span>
	</span>
	<span class="channels">
		<span class="item on"><b></b><i></i></span>
		<span class="item"><b></b><i></i></span>
		<span class="item"><b></b><i></i></span>
		<span class="item"><b></b><i></i></span>
	</span>
	<span class="feed">
		<i class="title"></i>
		<span class="composer"><i></i><em></em></span>
		{#each [20, 320] as hue (hue)}
			<span class="post">
				<span class="author"><b style:--h={hue}></b><i></i></span>
				<i></i>
				<i class="short"></i>
				<span class="actions"><em></em><i></i><i></i></span>
			</span>
		{/each}
	</span>
</span>

<style>
	/* Tudo em `em`: a miniatura acompanha a largura do cartão. */
	.preview {
		container-type: inline-size;
		display: flex;
		flex-direction: row;
		aspect-ratio: 16 / 10;
		overflow: hidden;
		background: linear-gradient(
			135deg,
			color-mix(in srgb, var(--grad-a) 30%, var(--bg)),
			var(--bg) 50%,
			color-mix(in srgb, var(--grad-b) 30%, var(--bg))
		);
	}
	span {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.sidebar,
	.channels,
	.feed {
		font-size: 2.5cqi;
		gap: 0.7em;
		padding: 1.2em 0.8em;
	}
	.sidebar {
		width: 26%;
		background: color-mix(in srgb, var(--side) 70%, transparent);
		border-right: 1px solid var(--line);
	}
	.channels {
		width: 21%;
		border-right: 1px solid var(--line);
	}
	.feed {
		flex: 1;
		padding-inline: 1.6em;
	}
	i {
		display: block;
		flex: none;
		width: 70%;
		height: 0.9em;
		border-radius: 1em;
		background: var(--muted);
		opacity: 0.7;
	}
	b {
		flex: none;
		width: 1.8em;
		height: 1.8em;
		border-radius: 0.5em;
		background: light-dark(hsl(var(--h) 65% 75%), hsl(var(--h) 55% 35%));
	}
	em {
		display: block;
		flex: none;
		width: 4.5em;
		height: 1.8em;
		border-radius: 0.6em;
		background: var(--accent);
	}
	.brand,
	.account,
	.item,
	.author,
	.actions,
	.composer {
		flex-direction: row;
		align-items: center;
		gap: 0.6em;
	}
	img {
		width: 2.4em;
		height: 2.4em;
		border-radius: 0.5em;
	}
	.brand i,
	.title {
		width: 40%;
		height: 1.2em;
		background: var(--text);
		opacity: 1;
	}
	.account {
		padding: 0.5em;
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: 0.8em;
	}
	.account b {
		--h: 24;
		border-radius: 50%;
	}
	.item {
		min-height: 2.4em;
		padding: 0 0.6em;
		border-radius: 0.6em;
	}
	.item.on {
		background: var(--hover);
	}
	.on i {
		background: var(--text);
		opacity: 1;
	}
	.community {
		padding: 0 0.3em;
	}
	.channels b {
		width: 1.2em;
		height: 1.2em;
		border-radius: 50%;
		background: var(--faint);
	}
	.channels .on b {
		background: var(--accent);
	}
	.composer,
	.post {
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: 1em;
		padding: 0.9em 1em;
	}
	.composer {
		justify-content: space-between;
	}
	.post {
		gap: 0.7em;
	}
	.post > i {
		width: 90%;
	}
	.post > .short {
		width: 55%;
	}
	.author b {
		border-radius: 50%;
	}
	.author i {
		width: 30%;
		background: var(--text);
		opacity: 1;
	}
	.actions em {
		width: 3em;
		height: 1.3em;
	}
	.actions i {
		width: 2.5em;
		background: var(--faint);
	}
</style>
