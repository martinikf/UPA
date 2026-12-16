<script lang="ts">
	import '../app.css';
	import { DarkMode, Navbar, NavBrand, NavHamburger, NavLi, NavUl } from 'flowbite-svelte';
	import { page } from '$app/state';

	const { children } = $props();
	let activeUrl = $derived(page.url.pathname);
	const pages: Record<string, { title: string; description: string }> = {
		'/': {
			title: 'PUPA – Praktický učitel prstové abecedy',
			description: 'Naučte se českou jednoruční prstovou abecedu pomocí 3D animací, cvičení a rozpoznávání gest z kamery v prohlížeči.'
		},
		'/sign-alphabet': {
			title: 'Česká jednoruční prstová abeceda | PUPA',
			description: 'Prohlédněte si jednotlivá písmena české prstové abecedy a zjistěte, jak při znakování správně nastavit ruku a prsty.'
		},
		'/learn': {
			title: 'Výuka prstové abecedy | PUPA',
			description: 'Učte se písmena české prstové abecedy krok za krokem. Procvičujte nové znaky a opakujte si ty, které už znáte.'
		},
		'/playground': {
			title: 'Cvičiště prstové abecedy | PUPA',
			description: 'Převádějte text na 3D animace, trénujte čtení znaků a vyzkoušejte si přepis prstové abecedy pomocí kamery.'
		},
		'/conversation': {
			title: 'Konverzace v prstové abecedě | PUPA',
			description: 'Znakujte zprávy před kamerou a sledujte odpovědi jazykového modelu v podobě 3D animace prstové abecedy.'
		}
	};
	let metadata = $derived(page.status === 200 ? pages[activeUrl] : undefined);
	let activeClass = 'text-orange-600 dark:text-orange-400 font-semibold border-b-2 border-orange-600 dark:border-orange-400';
	let nonActiveClass = 'text-gray-700 hover:text-orange-600 dark:text-gray-300 dark:hover:text-orange-400 transition-colors duration-200';
</script>

<svelte:head>
	<title>{metadata?.title ?? 'PUPA'}</title>
	{#if metadata}
		<meta name="description" content={metadata.description} />
		<link rel="canonical" href={'https://pupa.martinikf.com' + activeUrl} />
	{:else}
		<meta name="robots" content="noindex" />
	{/if}
</svelte:head>

<header class="top-0 z-50">
	<Navbar
		fluid={true}
		class="backdrop-blur-sm border-b border-gray-200 dark:border-gray-700">
		<NavBrand class="flex items-center rtl:space-x-reverse" href="/">
			<img src="/favicon.png" class="me-1 h-6 sm:h-9" alt="" />
			<span class="self-center text-3xl font-bold whitespace-nowrap dark:text-white gradient-text">
				PUPA
			</span>
		</NavBrand>

		<div class="flex md:order-2 gap-2">
			<DarkMode class="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg" />
			<NavHamburger class="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg" />
		</div>

		<NavUl
			{activeUrl}
			{activeClass}
			{nonActiveClass}
			class="md:bg-transparent p-4 md:p-0 mt-4 md:flex-row md:space-x-8 rtl:space-x-reverse md:mt-0"
		>
			<NavLi href="/" class="py-2 px-3 md:p-0 text-lg">Úvod</NavLi>
			<NavLi href="/sign-alphabet" class="py-2 px-3 md:p-0 text-lg">Prstová abeceda</NavLi>
			<NavLi href="/learn" class="py-2 px-3 md:p-0 text-lg">Učitel</NavLi>
			<NavLi href="/conversation" class="py-2 px-3 md:p-0 text-lg">Konverzace</NavLi>
			<NavLi href="/playground" class="py-2 px-3 md:p-0 text-lg">Cvičiště</NavLi>
		</NavUl>
	</Navbar>
</header>

{@render children?.()}

<style>
  .gradient-text {
    background: linear-gradient(to bottom, #0057b7 50%, orange 50%);
    background-clip: text;
    color: transparent;
  }
</style>