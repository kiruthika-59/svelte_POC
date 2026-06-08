<script lang="ts">
  import { page } from "$app/stores";
  import { runPendingAction, showLoginPopup } from "$lib/auth";
  import Footer from "$lib/components/Footer.svelte";
  import LoginPop from "$lib/components/LoginPop.svelte";
  import Navbar from "$lib/components/Navbar.svelte";

  const { children } = $props();

  const hideLayoutRoutes = ["/login", "/signup"];

  function handleLoginSuccess() {
    showLoginPopup.set(false);
    runPendingAction();
  }
</script>

<svelte:head>
  <title>{$page.data.title || "MyStore"}</title>
  <meta name="description" content={$page.data.description || "Default"} />
</svelte:head>

{#if !hideLayoutRoutes.includes($page.url.pathname)}
  <Navbar />
{/if}

{@render children()}

<LoginPop
  show={$showLoginPopup}
  onClose={() => showLoginPopup.set(false)}
  on:success={handleLoginSuccess}
/>

{#if !hideLayoutRoutes.includes($page.url.pathname)}
  <Footer />
{/if}
