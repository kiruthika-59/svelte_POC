<script lang="ts">
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";
  import { page } from "$app/stores";
  import Button from "$lib/components/Button.svelte";

  const ORDER_API = "/api/order";
  const PRODUCT_API = "/api/products";
  const CART_API = "/api/cart";

  let items = $state<any[]>([]);
  let user = $state<any>(null);

  let phone = $state("");
  let address = $state("");
  let errorMessage = $state("");

  let isLoading = $state(false);
  let isExiting = $state(false);

  const getUser = () => JSON.parse(localStorage.getItem("user") || "{}");

  const formatPhone = (val: string) => val.replace(/\D/g, "").slice(0, 10);

  const getDeliveryDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toDateString();
  };

  const getTotal = () =>
    items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const validateForm = () => {
    if (!address) {
      errorMessage = "Delivery address is required";
      return false;
    }
    errorMessage = "";
    return true;
  };

  const handlePhoneChange = (e: Event) => {
    const target = e.target as HTMLInputElement;
    phone = formatPhone(target.value);
  };

  const updateQuantity = (index: number, change: number) => {
    const newQty = items[index].quantity + change;
    if (newQty < 1) return;

    items[index].quantity = newQty;
    items = [...items];
  };

  const saveUserDetails = () => {
    localStorage.setItem("user", JSON.stringify({ ...user, phone, address }));
  };

  const fetchProduct = async (id: string) => {
    const res = await fetch(`${PRODUCT_API}?id=${id}`);
    return res.json();
  };

  const buildOrderPayload = () => {
    const primaryItem = items[0];

    return {
      userId: user.id,
      userName: user.name,
      email: user.email,
      phone,
      address,
      productId: primaryItem.id,
      name: primaryItem.name,
      price: primaryItem.price,
      image: primaryItem.image,
      category: primaryItem.category,
      quantity: primaryItem.quantity,
      date: new Date().toISOString(),
      items,
      total: getTotal(),
    };
  };

  const clearCartIfNeeded = async (productId: string | null) => {
    if (productId) return;

    await Promise.all(
      items.map((item) =>
        fetch(CART_API, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: item.id,
            userId: user.id,
          }),
        }),
      ),
    );

    window.dispatchEvent(new Event("cartUpdated"));
  };

  onMount(async () => {
    user = getUser();
    phone = user.phone || "";
    address = user.address || "";

    const productId = $page.url.searchParams.get("productId");

    if (productId) {
      try {
        const product = await fetchProduct(productId);
        items = [{ ...product, quantity: 1 }];
        return;
      } catch (err) {
        console.error(err);
      }
    }

    try {
      const res = await fetch(`${CART_API}?userId=${user.id}`);
      items = await res.json();
    } catch (err) {
      console.error(err);
      items = [];
    }
  });

  const placeOrder = async () => {
    if (!user?.id || items.length === 0) return;
    if (!validateForm()) return;

    isLoading = true;

    try {
      const res = await fetch(ORDER_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildOrderPayload()),
      });

      if (!res.ok) {
        errorMessage = "Order failed ❌";
        return;
      }

      saveUserDetails();

      const productId = new URL(window.location.href).searchParams.get(
        "productId",
      );

      await clearCartIfNeeded(productId);

      isExiting = true;

      setTimeout(() => goto("/order-success"), 400);
    } catch (err) {
      console.error(err);
      errorMessage = "Something went wrong ❌";
    } finally {
      isLoading = false;
    }
  };
</script>

<div class="page" class:fade-out={isExiting}>
  {#if items.length === 0}
    <p class="loading">Loading cart summary...</p>
  {:else}
    <div class="order-container">
      <div class="left">
        <div class="card address-card">
          <h3>Delivery Address</h3>

          <div class="input-group">
            <span class="icon">👤</span>
            <input type="text" bind:value={user.name} placeholder="Name" />
          </div>

          <div class="input-group">
            <span class="icon">📞</span>
            <input
              type="tel"
              maxlength="10"
              bind:value={phone}
              oninput={handlePhoneChange}
              placeholder="Phone Number"
            />
          </div>

          <div class="input-group textarea-group">
            <span class="icon location">📍</span>
            <textarea bind:value={address} placeholder="Delivery Address">
            </textarea>
          </div>

          {#if errorMessage}
            <p class="error">{errorMessage}</p>
          {/if}
        </div>

        {#each items as item, i}
          <div class="card product-card">
            <img src={item.image} alt={item.name} />

            <div class="info">
              <h2>{item.name}</h2>
              <p>Brand: {item.brand}</p>

              <div class="row">
                <span>₹{item.price * item.quantity}</span>
              </div>

              <p class="delivery">Delivery by {getDeliveryDate()}</p>

              <div class="qty-box">
                <Button onclick={() => updateQuantity(i, -1)}> − </Button>
                <span>{item.quantity}</span>
                <Button onclick={() => updateQuantity(i, 1)}> + </Button>
              </div>
            </div>
          </div>
        {/each}
      </div>

      <div class="right">
        <div class="price-box">
          <h3>Price Details</h3>

          {#each items as item}
            <div class="row">
              <span>{item.name}</span>
              <span>₹{item.price * item.quantity}</span>
            </div>
          {/each}

          <div class="row">
             <span>Delivery</span>
             <span class="free">FREE</span>
           </div>


          <div class="row total">
            <span>Total</span>
            <span>₹{getTotal()}</span>
          </div>

          <Button variant="secondary" size="md" 
          fullWidth
          className="confirm-button" onclick={placeOrder}>
            {isLoading ? "Placing..." : "Place Order"}
          </Button>
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  .loading {
    text-align: center;
    margin-top: 60px;
    font-size: 18px;
    color: #6b7280;
  }

  .page {
    transition:
      opacity 0.4s ease,
      transform 0.4s ease;
  }

  .page.fade-out {
    opacity: 0;
    transform: scale(0.98);
  }

  .order-container {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 24px;
    padding: 30px 50px;
    background: #f1f3f6;
  }

  .left {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .right {
    position: sticky;
    top: 20px;
    height: fit-content;
  }

  .card {
    background: #fff;
    padding: 20px;
    border-radius: 14px;
    transition: all 0.25s ease;
  }

  .card:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.06);
  }


  .input-group {
    position: relative;
    margin-bottom: 16px;
  }

  .input-group .icon {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: #9ca3af;
  }

  .input-group input,
  .input-group textarea {
    width: 100%;
    padding: 12px 12px 12px 36px;
    border-radius: 10px;
    border: 1px solid #e5e7eb;
    background: #f9fafb;
    font-size: 14px;
    transition: 0.2s;
  }

  .input-group textarea {
    min-height: 90px;
    resize: none;
  }

  .input-group input:focus,
  .input-group textarea:focus {
    outline: none;
    border-color: #0b5aa2;
    background: #fff;
    box-shadow: 0 0 0 3px rgba(11, 90, 162, 0.08);
  }

  .product-card {
    display: flex;
    gap: 18px;
    align-items: center;
    border-radius: 14px;
  }

  .product-card img {
    width: 110px;
    height: 110px;
    object-fit: contain;
    border-radius: 10px;
    background: #f9fafb;
    padding: 8px;
  }

  .info h2 {
    font-size: 17px;
    margin-bottom: 4px;
  }

 

  .row {
    display: flex;
    justify-content: space-between;
    font-size: 14px;
    margin-bottom: 6px;
  }

  .delivery {
    margin-top: 6px;
    font-size: 13px;
    color: #0b5aa2;
  }

  .qty-box {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 8px;
  }

  .qty-box span {
    font-weight: 600;
  }

  .price-box {
    background: #fff;
    padding: 22px;
    border-radius: 14px;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.05);
  }

  .price-box h3 {
    margin-bottom: 14px;
  }

  .free {
    color: #16a34a;
    font-weight: 500;
  }

  .total {
    font-weight: 600;
    font-size: 16px;
  }
  .error {
    color: #dc2626;
    font-size: 13px;
    margin-top: 6px;
  }

  @media (max-width: 1024px) {
    .order-container {
      grid-template-columns: 1.5fr 1fr;
      padding: 20px 30px;
    }

    .product-card img {
      width: 90px;
      height: 90px;
    }
  }

  @media (max-width: 768px) {
    .order-container {
      grid-template-columns: 1fr;
      padding: 15px;
    }

    .right {
      position: static;
    }

    .product-card {
      flex-direction: column;
      align-items: flex-start;
    }

    .product-card img {
      width: 100%;
      height: 180px;
    }

  }

  @media (max-width: 480px) {
    .order-container {
      padding: 10px;
    }

    .card {
      padding: 15px;
    }

    .input-group input,
    .input-group textarea {
      font-size: 13px;
    }
  }

  .icon.location {
    top: 18px;
  }


</style>
