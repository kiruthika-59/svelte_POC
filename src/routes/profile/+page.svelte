<script lang="ts">
    import { goto } from "$app/navigation";
    import { onMount } from "svelte";
    import Button from "$lib/components/Button.svelte";
    import {browser} from "$app/environment";
    
    let user = $state({
        id: "",
        name: "",
        email: "",
        role: ""
    });

    let reviewCount = $state(0) ;
    let wishlistCount = $state(0);
    let cartCount = $state(0);

    let orders = $state<any[]>([]);
    let loadingOrders = $state(true);

    const getUser = () =>
    JSON.parse(localStorage.getItem("user") || "{}");

    const loadUser = () => {
    const stored = getUser();

    if (!stored.id) {
      goto("/login");
      return;
    }

    user = stored;
  };

    const loadStats = async () => {
    if (!user.id) return;

    const [reviewRes, wishRes, cartRes] =
      await Promise.all([
        fetch("/api/review"),
        fetch(`/api/wishlist?userId=${user.id}`),
        fetch(`/api/cart?userId=${user.id}`),
      ]);

    const reviews = await reviewRes.json();
    const wishlist = await wishRes.json();
    const cart = await cartRes.json();

    reviewCount = reviews.filter(
      (r: any) => r.userId === user.id,
    ).length;

    wishlistCount = wishlist.length;
    cartCount = cart.length;
  };

   const loadOrders = async () => {
    if (!user.id) {
      loadingOrders = false;
      return;
    }

    const res = await fetch(
      `/api/order?userId=${user.id}`,
    );
    orders = await res.json();
    loadingOrders = false;
  };

  const logout = () => {
    localStorage.removeItem("user");
    goto("/home");
  };

  onMount(() => {
    if (!browser) return;

    loadUser();
    loadStats();
    loadOrders();
  });

</script>

<div class="profile-container">

    <div class="profile-header">
        <div class="avatar">
            {user.name?.charAt(0).toUpperCase()}
        </div>

        <div class="user-info">
            <h2>{user.name}</h2>
            <p>{user.email}</p>
        </div>
    </div>

    <div class="stats">
        <button class="stat-card" onclick={() => goto("/cart")}>
            <div class="icon">🛒</div>
            <h3>{cartCount}</h3>
            <p>Cart</p>
        </button>

        <button class="stat-card" onclick={() => goto("/wishlist")}>
            <div class="icon">❤️</div>
            <h3>{wishlistCount}</h3>
            <p>Wishlist</p>
        </button>

        <button class="stat-card" onclick={() => goto("/review")}>
            <div class="icon">⭐</div>
            <h3>{reviewCount}</h3>
            <p>Reviews</p>
        </button>
    </div>

<div class="orders-section">
  <h2>My Orders</h2>

  {#if loadingOrders}
    <p>Loading orders...</p>

  {:else if orders.length === 0}
    <p>No orders yet 🛒</p>

  {:else}
      <div class="order-list">
        {#each orders as order}
          <button
            class="order-card"
            onclick={() =>
              goto(
                `/products/${order.category}/${order.productId}`,
              )}
          >
            <img src={order.image} alt={order.name} />

            <div>
              <h3>{order.name}</h3>
              <p>₹{order.price}</p>
              <p>
                {new Date(order.date).toDateString()}
              </p>
            </div>
          </button>
        {/each}
      </div>
    {/if}
  </div>

    <div class="actions">
        <Button variant="primary" size="lg" className="home" onclick={() => goto("/home")}>
            🏠 Go to Home
        </Button>

        <Button variant="danger" size="lg" className="logout" onclick={logout}>
            Logout
        </Button>
    </div>

</div>


<style>
.profile-container {
    max-width: 900px;
    margin: 40px auto;
    padding: 20px;
    background: #f1f3f6;
}
.profile-header {
    display: flex;
    align-items: center;
    gap: 20px;
    background: white;
    padding: 20px;
    border-radius: 12px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.05);
}
.order-card {
  all: unset; 
  display: flex;
  cursor: pointer;
}
.avatar {
    width: 70px;
    height: 70px;
    border-radius: 50%;
    background: #2874f0;
    color: white;
    font-size: 28px;
    font-weight: bold;
    display: flex;
    align-items: center;
    justify-content: center;
}

.user-info h2 {
    margin: 0;
    font-size: 22px;
}

.user-info p {
    margin: 5px 0 0;
    color: gray;
}

.stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
    margin-top: 25px;
}

.stat-card {
    background: white;
    border: none;
    border-radius: 12px;
    padding: 20px;
    cursor: pointer;
    text-align: center;
    transition: 0.3s;
    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.stat-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 6px 15px rgba(0,0,0,0.15);
}

.stat-card .icon {
    font-size: 28px;
    margin-bottom: 10px;
}

.stat-card h3 {
    margin: 5px 0;
    font-size: 22px;
}

.stat-card p {
    color: gray;
    font-size: 14px;
}

.actions {
    margin-top: 30px;
    display: flex;
    gap: 15px;
}

.orders-section {
  margin-top: 40px;
}

.order-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.order-card {
  display: flex;
  gap: 20px;
  background: white;
  padding: 15px;
  border-radius: 12px;
  border: 1px solid #eee;
  align-items: center;
}

.order-card img {
  width: 70px;
  height: 70px;
  object-fit: contain;
}
@media (max-width: 768px) {
    .stats {
        grid-template-columns: 1fr;
    }

    .actions {
        flex-direction: column;
    }
}
:global(.home, .logout){
    width: 50%;
}


@media (max-width: 768px) {
  :global(.home),
  :global(.logout) {
    width: 100%;
  }
}
</style>