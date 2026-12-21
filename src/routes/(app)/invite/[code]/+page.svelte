<!-- Visitantes veem o cadastro (+layout.svelte); quem já tem sessão vai para o início. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { href } from '#lib/nav.ts';

	onMount(() => {
		void goto(href('/app'), { replaceState: true });
	});
</script>
