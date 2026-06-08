<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import Button from "$lib/components/Button.svelte";
    import Banner from "$lib/components/Banner.svelte";

  type CartItem = {
    id: number;
    name: string;
    price: number;
    userId: number;
    quantity: number;
    image?: string;
    brand?: string;
    discount?: number;
  };

  let cartItems = $state<CartItem[]>([]);
  let isLoading = $state(true);

  const CART_API = "/api/cart";

  const getUser = () => JSON.parse(localStorage.getItem("user") || "{}");

  const triggerCartUpdate = () => {
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const fetchCartItems = async () => {
    const user = getUser();
    const res = await fetch(`${CART_API}?userId=${user.id}`);
    return res.json();
  };

  const updateCartAPI = async (payload: any, method = "POST") => {
    await fetch(CART_API, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  };

  const calculateDiscountPrice = (price: number, discount?: number) =>
    discount ? Math.round(price - (price * discount) / 100) : price;

  const calculateTotal = () =>
    cartItems.reduce(
      (sum, item) =>
        sum + calculateDiscountPrice(item.price, item.discount) * item.quantity,
      0,
    );

  onMount(async () => {
    isLoading = true;
    cartItems = await fetchCartItems();
    isLoading = false;
  });

  async function updateItemQuantity(id: number, change: number) {
    const user = getUser();
    const item = cartItems.find((i) => i.id === id);
    if (!item) return;

    const newQuantity = item.quantity + change;
    if (newQuantity < 1) return;

    await updateCartAPI({
      id,
      name: item.name,
      price: item.price,
      userId: user.id,
      quantity: newQuantity,
    });

    item.quantity = newQuantity;
    cartItems = [...cartItems];
    triggerCartUpdate();
  }

  async function removeCartItem(id: number) {
    const user = getUser();

    await updateCartAPI({ id, userId: user.id }, "DELETE");

    cartItems = cartItems.filter((i) => i.id !== id);
    triggerCartUpdate();
  }

  function handleCheckout() {
    localStorage.setItem("checkoutItems", JSON.stringify(cartItems));
    goto("/cart-summary");
  }

  export async function addToCart(productId: number) {
    const user = getUser();
    if (!user) return;

    await updateCartAPI({
      userId: user.id,
      productId,
      quantity: 1,
    });

    triggerCartUpdate();
  }
</script>

<h2>My Cart 🛒</h2>

{#if isLoading}
  <div class="cart-container">
    {#each Array(4) as _}
      <div class="item skeleton">
        <div class="img"></div>
        <div class="text"></div>
        <div class="text small"></div>
        <div class="btn"></div>
      </div>
    {/each}
  </div>
{:else if cartItems.length === 0}
  <p class="empty">Your cart is empty</p>
{:else}
  <div class="cart-container">
    {#each cartItems as item}
      <div class="item">
        <!-- LEFT: IMAGE -->
        <div class="left">
          <img src={item.image} alt={item.name} />
        </div>

        <!-- CENTER: DETAILS -->
        <div class="middle">
          <h3>{item.name}</h3>
          <p class="brand">{item.brand}</p>
          <p class="stock">In stock</p>

          <div class="actions">
            <div class="qty">
              <Button size="sm" onclick={() => updateItemQuantity(item.id, -1)}
                >-</Button
              >
              <span>{item.quantity}</span>
              <Button size="sm" onclick={() => updateItemQuantity(item.id, 1)}
                >+</Button
              >
            </div>

            <span class="divider">|</span>

            <Button variant="danger" onclick={() => removeCartItem(item.id)}>
              Delete
            </Button>
          </div>
        </div>

        <div class="right">
          ₹{calculateDiscountPrice(item.price, item.discount) * item.quantity}
        </div>
      </div>
    {/each}

    <div class="summary">
      <h3 class="total">Total: ₹{calculateTotal()}</h3>

      <Button variant="success" fullWidth onclick={handleCheckout}>
        Proceed to Checkout
      </Button>
    </div>
  </div>
{/if}

<style>
  .cart-container {
    max-width: 900px;
    margin: auto;
    padding: 20px;
  }

  h2 {
    text-align: center;
    margin: 20px 0;
  }
  .item {
    display: grid;
    grid-template-columns: 100px 1fr 120px;
    gap: 20px;

    background: #fff;
    padding: 20px;
    margin-bottom: 16px;

    border-radius: 12px;
    border: 1px solid #e5e7eb;

    align-items: flex-start;
  }

  .left img {
    width: 100px;
    height: 100px;
    object-fit: contain;
  }

  .middle h3 {
    font-size: 16px;
    margin: 0 0 6px;
    font-weight: 500;
  }

  .brand {
    font-size: 13px;
    color: #565959;
  }

  .stock {
    color: #007600;
    font-size: 13px;
    margin: 6px 0;
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 10px;
  }

  .qty {
    display: flex;
    align-items: center;
    gap: 8px;

    border: 1px solid #d5d9d9;
    border-radius: 8px;

    padding: 4px 8px;
    background: #f0f2f2;
  }

  .divider {
    color: #c7c7c7;
  }

  .total{
    font-size: 20px;
    font-weight: 700;
    text-align: right;
  }
  .right {
    font-weight: 700;
    font-size: 18px;
    text-align: right;
  }

  .qty :global(button) {
    min-width: 32px;
    height: 32px;
    padding: 0;
  }

  .item > :global(button) {
    min-width: 32px;
    height: 32px;
    padding: 0;
  }
  .summary {
    margin-top: 24px;

    background: white;

    padding: 20px;
    border-radius: 16px;

    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.05);
  }
  @media (max-width: 600px) {
    .item {
      grid-template-columns: 80px 1fr;
    }

    .right {
      grid-column: span 2;
      text-align: left;
      margin-top: 10px;
    }
  }
  .summary h3 {
    margin-bottom: 16px;
  }

  .empty {
    text-align: center;
    color: gray;
  }

  .skeleton div {
    border-radius: 6px;
    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 37%, #f0f0f0 63%);
    background-size: 400% 100%;
    animation: shimmer 1.4s infinite;
  }

  @keyframes shimmer {
    0% {
      background-position: 100% 0;
    }
    100% {
      background-position: -100% 0;
    }
  }

  .skeleton .img {
    height: 80px;
    width: 80px;
  }
  .skeleton .text {
    height: 14px;
    margin: 5px 0;
  }
  .skeleton .text.small {
    width: 60%;
  }
  .skeleton .btn {
    height: 30px;
    width: 80px;
  }
  @media (max-width: 768px) {
    .cart-container {
      padding: 12px;
    }

    .item {
      display: grid;

      grid-template-columns:
        90px
        minmax(180px, 1fr)
        auto
        auto
        auto;

      align-items: center;

      gap: 20px;

      background: #fff;

      padding: 18px;
      margin-bottom: 16px;

      border-radius: 16px;

      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);

      transition: 0.2s ease;
    }

    .item:hover {
      transform: translateY(-2px);
    }

    .item img {
      width: 90px;
      height: 90px;

      object-fit: contain;
    }

    .brand {
      font-size: 13px;
      color: #64748b;
    }

    .qty {
      display: flex;
      align-items: center;

      gap: 12px;

      background: #f8fafc;

      padding: 8px 12px;
      border-radius: 12px;
    }
    .summary {
      margin-top: 24px;

      background: white;

      padding: 24px;

      border-radius: 18px;

      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.05);

      display: flex;
      align-items: center;
      justify-content: space-between;

      gap: 20px;
    }

    .summary h3 {
      margin: 0;

      font-size: 24px;
    }
    .summary h3 {
      margin-bottom: 14px;
      text-align: center;
    }
  }
  @media (max-width: 480px) {
    .item:hover {
      transform: none;
    }

    .summary {
      flex-direction: column;
    }
  }

  @media (max-width: 600px) {
    .item {
      display: flex;
      flex-direction: column;
      border-radius: 10px;
      padding: 10px;
      gap: 8px;
    }
    .left {
      display: flex;
      gap: 10px;
    }

    .left img {
      width: 65px;
      height: 65px;
    }

    .middle {
      flex: 1;
    }

    .middle h3 {
      font-size: 14px;
      line-height: 1.2;
    }

    .brand,
    .stock {
      font-size: 12px;
      margin: 2px 0;
    }
    .actions {
      display: flex;
      align-items: center;
      justify-content: space-between;

      width: 100%;
    }

    .qty {
      padding: 4px 8px;
    }

    .right {
      font-size: 16px;
      font-weight: 700;

      text-align: left;
      margin-top: 4px;
    }
  }
  .cart-container {
    padding: 8px;
  }
</style>
