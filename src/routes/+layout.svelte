<script>
	import '$lib/main.css';
	import '$lib/main.rue';
    import LeftBar from '$lib/components/LeftBar.svelte';
    import TopBar from '$lib/components/TopBar.svelte';
	let { children } = $props();

</script>

<svelte:head>
	<!-- <link rel="icon" href={favicon} /> -->
	<title>Aaron's App</title>
	<script src="https://kit.fontawesome.com/5cf062dc93.js" crossorigin="anonymous"></script>
</svelte:head>

<div class="page">
	<div class="top-bar">
		<TopBar />
	</div>
	<div class="bottom-content">
		<div class="left-bar">
			<LeftBar />
		</div>
		<div class="main-content">
			{@render children()}
		</div>
	</div>

	</div>

<style>
	.page{
		height: 100vh;
		width: 100vw;
		display: grid;
		grid-template-rows: min-content auto;
	}

	.bottom-content{
		display: grid;
		grid-template-columns: min-content auto;
		overflow: hidden;
	}

</style>