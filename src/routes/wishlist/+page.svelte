<script lang="ts">
  import Button from "$lib/components/Button.svelte";
import { onMount } from "svelte";

  type WishlistItem = {
    id: number;
    name: string;
    price: number;
    image: string;
    brand?: string;
    rating?: number;
    discount?: number;
    inStock?: boolean;
  };

  let items = $state([] as WishlistItem[]);
  let loading = $state(true);

  async function loadWishlist() {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (!user.id) {
      loading = false;
      return;
    }

    loading = true;

    const res = await fetch(`/api/wishlist?userId=${user.id}`);
    items = await res.json();

    loading = false;
  }

  async function removeItem(id: number) {
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    await fetch("/api/wishlist", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, userId: user.id }),
    });

    await loadWishlist();
  }

  async function moveToCart(item: WishlistItem) {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (!user.id) return;

    await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: item.id,
        name: item.name,
        price: item.price,
        userId: user.id,
        quantity: 1,
        image: item.image,
        brand: item.brand,
        discount: item.discount,
        inStock: item.inStock ?? true,
      }),
    });

    await fetch("/api/wishlist", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: item.id,
        userId: user.id,
      }),
    });

    await loadWishlist();

    window.dispatchEvent(new Event("cartUpdated"));
    window.dispatchEvent(new Event("wishlistUpdated"));
  }

  onMount(() => {
    loadWishlist();
    window.addEventListener("wishlistUpdated", loadWishlist);

    return () => {
      window.removeEventListener("wishlistUpdated", loadWishlist);
    };
  });
</script>

<h2>My Wishlist ❤️</h2>

{#if items.length === 0}
  <p class="empty">Your wishlist is empty</p>
{:else}
  <div class="grid">
    {#each items as item}
      <div class="card">
        <img src={item.image} alt={item.name} />

        <div class="details">
          <h3>{item.name}</h3>
          <p class="brand">{item.brand}</p>

          <div class="price">
            {#if item.discount}
              <span class="original">₹{item.price}</span>

              <span class="current">
                ₹{Math.round(item.price - (item.price * item.discount) / 100)}
              </span>

              <span class="discount">-{item.discount}%</span>
            {:else}
              <span class="current">₹{item.price}</span>
            {/if}
          </div>

          <p class={(item.inStock ?? true) ? "stock" : "out"}>
            {(item.inStock ?? true) ? "In Stock" : "Out of Stock"}
          </p>

          <div class="actions">
            <Button variant="primary" onclick={() => moveToCart(item)}>
              Move to Cart
            </Button>

            <Button variant="danger" onclick={() => removeItem(item.id)}>
              Remove
            </Button>
          </div>
        </div>
      </div>
    {/each}
  </div>
{/if}

<style>
  h2 {
    text-align: center;
    margin: 20px 0;
  }

  .empty {
    text-align: center;
    color: gray;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 20px;
    padding: 20px;
  }

  .card {
    background: white;
    border-radius: 12px;
    padding: 15px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    transition: 0.3s;
  }

  .card:hover {
    transform: translateY(-5px);
  }

  img {
    width: 100%;
    height: 150px;
    object-fit: contain;
  }

  .details h3 {
    font-size: 16px;
    margin: 10px 0 5px;
  }

  .brand {
    color: gray;
    font-size: 13px;
  }

  .price {
    display: flex;
    gap: 10px;
    align-items: center;
  }

  .current {
    font-weight: bold;
    font-size: 18px;
  }

  .discount {
    color: green;
    font-size: 14px;
  }

  .stock {
    color: green;
    font-size: 13px;
  }

  .out {
    color: red;
    font-size: 13px;
  }

  .actions {
    display: flex;
    gap: 10px;
    margin-top: 10px;
  }

  .original {
    text-decoration: line-through;
    color: gray;
    font-size: 14px;
  }

  .current {
    font-weight: bold;
    font-size: 18px;
    color: #111;
  }

  .discount {
    color: green;
    font-size: 14px;
  }
</style>
