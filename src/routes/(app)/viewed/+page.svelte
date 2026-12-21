<script lang="ts">
	import Page from '#lib/components/Page.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import History from '../settings/History.svelte';
</script>

<Page title={m.history()}>
	<History heading={false} />
</Page>
