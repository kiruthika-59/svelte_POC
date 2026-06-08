<script lang="ts">
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';
  import LoginPopup from '$lib/components/LoginPop.svelte';

  let search = $state('');
  let cartCount = $state(0);
  let showLoginPopup = $state(false);

  let redirectPath = $state('/home'); 
  let user: any = {};

  function isLoggedIn() {
    return !!localStorage.getItem("user");
  }

  function handleProtectedRoute(path: string) {
    if (!isLoggedIn()) {
      redirectPath = path;   
      showLoginPopup = true;   
      return;
    }
    goto(path);
  }

  function handleLoginSuccess() {
    showLoginPopup = false;
    goto(redirectPath);
  }

  async function loadCartCount() {
    try {
      user = JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      user = {};
    }

    if (!user.id) {
      cartCount = 0;
      return;
    }

    const res = await fetch(`/api/cart?userId=${user.id}`);
    const data = await res.json();

    cartCount = data.reduce(
      (sum: number, item: any) => sum + item.quantity,
      0
    );
  }

  onMount(() => {
    loadCartCount();

    window.addEventListener('cartUpdated', loadCartCount);
    window.addEventListener('storage', loadCartCount);

    return () => {
      window.removeEventListener('cartUpdated', loadCartCount);
      window.removeEventListener('storage', loadCartCount);
    };
  });

  function handleSearch(e: KeyboardEvent) {
    if (e.key === 'Enter') {
      const query = search.trim();
      if (!query) return;

      goto(`/search?q=${encodeURIComponent(query)}`);
    }
  }
</script>

<div class="topbar">
  <span>🔥 Free Delivery on Orders Above ₹999</span>
</div>

<header class="header">

  <button class="logo" onclick={() => goto('/home')}>
    🛍️ ShopEase
  </button>

  <div class="search">
    <input
      placeholder="Search for products..."
      bind:value={search}
      onkeydown={handleSearch}
    />
  </div>

  <div class="actions">

    <button class="action" onclick={() => handleProtectedRoute('/wishlist')}>
      <span>❤️</span>
      <span class="label">Wishlist</span>
    </button>

    <button class="action cart" onclick={() => handleProtectedRoute('/cart')}>
      <span>🛒</span>
      <span class="label">Cart</span>

      {#if cartCount > 0}
        <span class="badge">{cartCount}</span>
      {/if}
    </button>

    <button class="action" onclick={() => handleProtectedRoute('/profile')}>
      <span>👤</span>
      <span class="label">Account</span>
    </button>

  </div>
</header>

<LoginPopup
  show={showLoginPopup}
  onClose={() => (showLoginPopup = false)}
  on:success={handleLoginSuccess}
/>

<style>
.topbar {
  background: #4f46e5;
  color: white;
  text-align: center;
  padding: 6px;
  font-size: 13px;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 30px;
  background: white;
  border-bottom: 1px solid #e5e7eb;
}

.logo {
  font-size: 22px;
  font-weight: bold;
  color: #4f46e5;
  background: none;
  border: none;
  cursor: pointer;
}

.search {
  flex: 1;
  margin: 0 40px;
}

.search input {
  width: 100%;
  padding: 10px 15px;
  border-radius: 25px;
  border: 1px solid #d1d5db;
  outline: none;
}

.actions {
  display: flex;
  gap: 20px;
  align-items: center;
}

.action {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  color: #111827;
}

.action span:first-child {
  font-size: 18px;
}

.label {
  font-size: 12px;
}

.cart {
  position: relative;
}

.badge {
  position: absolute;
  top: -5px;
  right: 8px;
  background: red;
  color: white;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 50%;
}

@media (max-width: 768px) {
  .header {
    flex-wrap: wrap;
    gap: 10px;
  }

  .search {
    order: 3;
    width: 100%;
    margin-top: 10px;
  }

  .label {
    display: none;
  }
}
</style>