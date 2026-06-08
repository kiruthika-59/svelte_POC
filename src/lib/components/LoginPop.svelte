<script lang="ts">
  import { createEventDispatcher, onMount } from "svelte";
  import Banner from "./Banner.svelte";
  import Button from "./Button.svelte";

  let { show = false, onClose } = $props<{
    show: boolean;
    onClose: () => void;
  }>();

  let email = $state("");
  let password = $state("");
  let error = $state("");
  let loading = $state(false);

  const dispatch = createEventDispatcher();

  async function login() {
    error = "";
    loading = true;

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("user", JSON.stringify(data.user));
        dispatch("success");
        dispatch("close");
      } else {
        error = data.error || "Login failed";
      }
    } catch {
      error = "Server error. Try again.";
    } finally {
      loading = false;
    }
  }

  function handleEscape(e: KeyboardEvent) {
    if (e.key === "Escape") onClose();
  }

  onMount(() => {
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  });
</script>

{#if show}
  <div class="overlay">
    <div class="modal" role="dialog" aria-modal="true">
      <Button
        variant="danger"
        size="sm"
        className="close icon"
        onclick={onClose}
      >
        ×
      </Button>
      <h2>Please login to Explore..</h2>

      <input
        type="email"
        placeholder="Enter Email"
        bind:value={email}
        onkeydown={(e) => e.key === "Enter" && login()}
      />

      <input
        type="password"
        placeholder="Enter Password"
        bind:value={password}
        onkeydown={(e) => e.key === "Enter" && login()}
      />

      <Button
        variant="primary"
        size="md"
        fullWidth
        disabled={loading}
        onclick={login}
      >
        {loading ? "Logging in..." : "Login"}
      </Button>

      {#if error}
        <p class="error">{error}</p>
      {/if}

      <p class="link">
        Don’t have an account? <a href="/signup">Sign up</a>
      </p>
    </div>
  </div>
{/if}

<style>
  .overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.45);
    backdrop-filter: blur(6px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 999;
  }

  .modal {
    position: relative;
    width: 320px;
    padding: 28px 24px;
    border-radius: 18px;
    background: white;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.2);
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  :global(.close) {
    position: absolute;
    top: 12px;
    right: 12px;

    width: 32px;
    height: 32px;

    padding: 0;

    border-radius: 50%;

    display: flex;
    align-items: center;
    justify-content: center;

    font-size: 16px;
  }

  :global(.close:hover) {
    background: #ef4444;
    color: white;
  }

  .modal input {
    padding: 12px;
    border-radius: 10px;
    border: 1px solid #ddd;
  }

  .error {
    color: red;
    text-align: center;
  }

  .link {
    text-align: center;
    font-size: 13px;
  }
</style>
