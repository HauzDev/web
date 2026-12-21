<script lang="ts">
	import Page from '#lib/components/Page.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import Credits from '../settings/Credits.svelte';
</script>

<Page title={m.credits()}>
	<Credits />
</Page>
