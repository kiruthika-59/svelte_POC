<script lang="ts">
    import { goto } from "$app/navigation";
    import { page } from "$app/stores";
    import { handleProtectedAction } from "$lib/auth";
    import Button from "$lib/components/Button.svelte";
    import LoginPopup from "$lib/components/LoginPop.svelte";
    import { onDestroy } from "svelte";

    type Product = {
        id: number;
        name: string;
        price: number;
        category: string;
        brand: string;
        image?: string;
        description?: string;
        discount?: number;
        specs?: Record<string, string>;
    };

    type Review = {
        productId: number;
        username: string;
        comment: string;
        date: string;
        userId?: number;
        rating?: number;
    };

    let expanded = $state(false);
    let added = $state(false);
    let toastMessage = $state("");
    let showToast = $state(false);
    let wishlisted = $state(false);
    let activeTab = $state("description");

    let rating = $state(0);
    let showLoginPopup = $state(false);

    let alreadyReviewed = $state(false);
    let imageEl = $state<HTMLImageElement | null>(null);
    let relatedProducts = $state<Product[]>([]);

    let username = $state("");
    let comment = $state("");
    let productReviews = $state<Review[]>([]);

    let product: Product | null = $state(null);
    let loading = $state(true);

    let hoverRating = $state(0);

    const averageRating = $derived(
        productReviews.length > 0
            ? productReviews.reduce((sum, r) => sum + (r.rating || 0), 0) /
                  productReviews.length
            : 0,
    );

    function getRatingPercent(star: number) {
        const count = productReviews.filter((r) => r.rating === star).length;
        return productReviews.length
            ? (count / productReviews.length) * 100
            : 0;
    }

    function triggerToast(message: string) {
        toastMessage = message;
        showToast = true;

        setTimeout(() => {
            showToast = false;
        }, 2000);
    }

    const unsubscribe = page.subscribe(async ($page) => {
        const { category, product: productParam } = $page.params;

        if (!category || !productParam) return;

        const productName = decodeURIComponent(productParam);

        try {
            const res = await fetch(
                `/api/products?category=${category}&name=${productName}`,
            );
            product = await res.json();

            if (product) {
                await checkIfInCart(product.id);
                await checkWishlist(product.id);
                await loadRelatedProducts(product!.category, product!.id);

                loadUser();
                await loadReviews();
            }
        } catch (err) {
            console.error(err);
        } finally {
            loading = false;
        }
    });

    onDestroy(unsubscribe);

    async function addToCart(productId: number) {
        if (!product) return;

        const user = JSON.parse(localStorage.getItem("user") || "{}");

        try {
            await fetch("/api/cart", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: productId,
                    userId: user.id,
                    name: product.name,
                    price: product.price,
                    image: product.image,
                    quantity: 1,
                }),
            });

            triggerToast(`${product.name} added to cart ✅`);
            added = true;

            window.dispatchEvent(new Event("cartUpdated"));
        } catch {
            triggerToast("Error adding to cart ❌");
        }
    }

    async function checkWishlist(productId: number) {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        if (!user.id) return;

        const res = await fetch(`/api/wishlist?userId=${user.id}`);
        const data = await res.json();

        wishlisted = data.some((item: any) => item.id === productId);
    }

    async function checkUserReview() {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        if (!user.id || !product) return;

        alreadyReviewed = productReviews.some((r) => r.userId === user.id);
    }

    function handleMouseMove(e: MouseEvent) {
        if (!imageEl) return;

        const rect = imageEl.getBoundingClientRect();

        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;

        imageEl.style.transformOrigin = `${x}% ${y}%`;
        imageEl.style.transform = "scale(2)";
    }

    function resetZoom() {
        if (!imageEl) return;

        imageEl.style.transform = "scale(1)";
        imageEl.style.transformOrigin = "center";
    }

    async function toggleWishlist(e: MouseEvent) {
        e.stopPropagation();
        if (!product) return;

        const user = JSON.parse(localStorage.getItem("user") || "{}");

        if (!user.id) {
            showLoginPopup = true;
            return;
        }

        const res = await fetch("/api/wishlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                id: product.id,
                userId: user.id,
                name: product.name,
                price: product.price,
                image: product.image,
            }),
        });

        const data = await res.json();
        const productId = product.id;

        wishlisted = data.some(
            (item: any) => item.id === productId && item.userId === user.id,
        );

        triggerToast(
            wishlisted ? "Added to wishlist ❤️" : "Removed from wishlist ❌",
        );

        window.dispatchEvent(new Event("wishlistUpdated"));
    }

    async function loadRelatedProducts(category: string, currentId: number) {
        const res = await fetch(`/api/products?category=${category}`);
        const data = await res.json();

        relatedProducts = data
            .filter((p: Product) => p.id !== currentId)
            .slice(0, 6);
    }

    function getFinalPrice(price: number, discount: number) {
        return Math.round(price - (price * discount) / 100);
    }

    async function checkIfInCart(productId: number) {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        if (!user.id) return;

        const res = await fetch(
            `/api/cart?userId=${user.id}&productId=${productId}`,
        );

        const data = await res.json();
        added = data.exists;
    }

    function loadUser() {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        if (user.name) {
            username = user.name;
        }
    }

    async function loadReviews() {
        if (!product) return;

        const currentProductId = product.id;

        const res = await fetch("/api/review");
        const data: Review[] = await res.json();

        productReviews = data.filter((r) => r.productId === currentProductId);
    }

    async function submitReview() {
        const user = JSON.parse(localStorage.getItem("user") || "{}");

        if (!user.id) {
            triggerToast("Please login to add review ❗");
            return;
        }

        if (!comment || !product || rating === 0) {
            triggerToast("Please provide comment and rating ❗");
            return;
        }

        const res = await fetch("/api/review", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                productId: product.id,
                userId: user.id,
                username: user.name,
                comment,
                rating,
            }),
        });

        comment = "";
        const data = await res.json();

        if (!res.ok) {
            triggerToast(data.error || "Error adding review ❌");
            return;
        }

        triggerToast("Review added ✅");

        await loadReviews();
        checkUserReview();
    }
</script>

{#if loading}
    <p>Loading...</p>
{:else if !product}
    <p>Product not found</p>
{:else}
    <div class="container">
        <div class="top-section">
            <div class="image-section">
                <Button
                    variant="icon"
                    className="wishlist"
                    onclick={toggleWishlist}
                >
                    {wishlisted ? "❤️" : "🤍"}
                </Button>

                <div
                    class="zoom-container"
                    role="presentation"
                    onmousemove={handleMouseMove}
                    onmouseleave={resetZoom}
                >
                    <img
                        bind:this={imageEl}
                        src={product!.image}
                        alt={product!.name}
                        class="zoom-image"
                    />
                </div>
            </div>

            <div class="details">
                <h1>{product!.name}</h1>
                <p class="brand">Brand: {product!.brand}</p>

                <div class="price-box">
                    <span class="price">
                        ₹{getFinalPrice(product!.price, product!.discount || 0)}
                    </span>
                    <span class="old-price">₹{product!.price}</span>
                    {#if product!.discount}
                        <span class="discount">{product!.discount}% OFF</span>
                    {/if}
                </div>

                <p class="delivery">🚀 Delivery by Tomorrow</p>

                <div class="btn-group actions">
                    {#if product && !added}
                        <Button
                            variant="secondary"
                            size="lg"
                            fullWidth
                            onclick={() => {
                                const p = product;
                                if (!p) return;

                                handleProtectedAction(() => addToCart(p.id));
                            }}
                        >
                            Add to Cart
                        </Button>
                    {:else}
                        <Button
                            variant="secondary"
                            size="lg"
                            fullWidth
                            onclick={() => goto("/cart")}
                        >
                            Go to Cart
                        </Button>
                    {/if}
                    <Button
                        variant="primary"
                        size="lg"
                        onclick={() => {
                            const p = product;
                            if (!p) return;

                            handleProtectedAction(() =>
                                goto(`/cart-summary?productId=${p.id}`),
                            );
                        }}
                    >
                        Buy Now
                    </Button>
                </div>
            </div>
        </div>

        <div class="tabs full-width-tabs">
            <div class="tab-header">
                <button
                    class:active={activeTab === "description"}
                    onclick={() => (activeTab = "description")}
                >
                    Description
                </button>

                <button
                    class:active={activeTab === "specs"}
                    onclick={() => (activeTab = "specs")}
                >
                    Specifications
                </button>
            </div>

            <div class="tab-content">
                {#if activeTab === "description"}
                    <div class="desc">
                        {#if product?.description}
                            <p>
                                {expanded
                                    ? product.description
                                    : product.description.slice(0, 150)}
                                {#if !expanded && product.description.length > 150}
                                    ...
                                {/if}
                            </p>

                            {#if product.description.length > 150}
                                <button onclick={() => (expanded = !expanded)}>
                                    {expanded ? "Show Less" : "Read More"}
                                </button>
                            {/if}
                        {:else}
                            <p>No description available</p>
                        {/if}
                    </div>
                {/if}

                {#if activeTab === "specs"}
                    <div class="specs">
                        {#if product?.specs && Object.keys(product.specs).length > 0}
                            {#each Object.entries(product.specs) as [key, value]}
                                <div class="spec-row">
                                    <span>{key}</span>
                                    <span>{value}</span>
                                </div>
                            {/each}
                        {:else}
                            <p>No specifications available</p>
                        {/if}
                    </div>
                {/if}
            </div>
        </div>

        <div class="review-section">
            <h2>Customer Reviews</h2>

            <div class="review-summary">
                <div class="avg-rating">
                    <h1>{averageRating.toFixed(1) || "0.0"}</h1>
                    <p>Overall Rating</p>
                </div>

                <div class="rating-bars">
                    {#each [5, 4, 3, 2, 1] as star}
                        <div class="bar-row">
                            <span>{star}★</span>
                            <div class="bar">
                                <div
                                    class="fill"
                                    style="width: {getRatingPercent(star)}%"
                                ></div>
                            </div>
                        </div>
                    {/each}
                </div>
            </div>

            <div class="review-form-card">
                <h3>Write a Review</h3>

                <input value={username} readonly />

                <textarea
                    placeholder="Share your experience..."
                    bind:value={comment}
                ></textarea>

                <div class="star-input">
                    {#each [1, 2, 3, 4, 5] as star}
                        <button
                            type="button"
                            class="star-btn"
                            class:active={star <= rating}
                            onmouseover={() => (hoverRating = star)}
                            onfocus={() => (hoverRating = star)}
                            onmouseleave={() => (hoverRating = 0)}
                            onblur={() => (hoverRating = 0)}
                            onclick={() => (rating = star)}
                        >
                            {star <= (hoverRating || rating) ? "★" : "☆"}
                        </button>
                    {/each}
                </div>

                <Button
                    variant="primary"
                    size="lg"
                    className="submit"
                    onclick={submitReview}
                >
                    Submit Review
                </Button>
            </div>

            {#if productReviews.length === 0}
                <p class="no-review">No reviews yet</p>
            {:else}
                <div class="review-list">
                    {#each productReviews as review}
                        <div class="review-card">
                            <div class="review-top">
                                <div class="user-info">
                                    <span class="avatar">
                                        {review.username.charAt(0)}
                                    </span>
                                    <span class="user">{review.username}</span>
                                </div>
                                <span class="date">{review.date}</span>
                            </div>

                            <div class="stars">
                                {"★".repeat(review.rating || 0)}
                                {"☆".repeat(5 - (review.rating || 0))}
                            </div>

                            <p class="comment">{review.comment}</p>
                        </div>
                    {/each}
                </div>
            {/if}
        </div>
    </div>
{/if}
{#if relatedProducts.length > 0}
    <div class="related-section">
        <h2>Similar Products</h2>

        <div class="related-list">
            {#each relatedProducts as item}
                <button
                    class="related-card"
                    onclick={() =>
                        goto(
                            `/products/${item.category}/${encodeURIComponent(item.name)}`,
                        )}
                >
                    <img src={item.image} alt={item.name} />
                    <p class="name">{item.name}</p>
                    <p class="price">₹{item.price}</p>
                </button>
            {/each}
        </div>
    </div>
{/if}

{#if showToast}
    <div class="toast">
        {toastMessage}
    </div>
{/if}

{#if showLoginPopup}
    <LoginPopup
        show={showLoginPopup}
        onClose={() => (showLoginPopup = false)}
        on:success={() => {
            showLoginPopup = false;
            triggerToast("Login successful ✅");
        }}
    />
{/if}

<style>
    .container {
        padding: 24px;
        background: #f3f4f6;
        min-height: 100vh;
    }

    :global(.submit) {
        margin-top: 20px;
        width: 15%;
    }

    @media (max-width: 768px) {
        .container {
            padding: 10px;
        }

        .actions {
            flex-direction: column;
        }

        .actions {
            position: sticky;
            bottom: 0;

            background: white;
            padding: 12px;
            margin: 20px -10px -10px;

            border-top: 1px solid #e5e7eb;

            z-index: 20;
        }
    }

    .toast {
        position: fixed;
        bottom: 30px;
        right: 30px;
        background: #323232;
        color: white;
        padding: 12px 18px;
        border-radius: 8px;
        font-size: 14px;
        z-index: 9999;
        animation: fadeInOut 2s ease;
    }

    @media (max-width: 600px) {
        .toast {
            left: 50%;
            right: auto;
            transform: translateX(-50%);
        }

        :global(.submit) {
            margin-top: 10px;
            width: 70%;
        }
    }

    @keyframes fadeInOut {
        0% {
            opacity: 0;
            transform: translateY(20px);
        }
        10% {
            opacity: 1;
            transform: translateY(0);
        }
        90% {
            opacity: 1;
        }
        100% {
            opacity: 0;
            transform: translateY(20px);
        }
    }

    .top-section {
        display: grid;
        grid-template-columns: 420px 1fr;
        gap: 40px;

        background: #fff;
        padding: 24px;
        border-radius: 18px;

        box-shadow: 0 4px 18px rgba(0, 0, 0, 0.05);
    }

    .btn-group {
        display: flex;
        gap: 10px;
    }

    .btn-group :global(button) {
        flex: 1;
    }

    @media (max-width: 900px) {
        .top-section {
            grid-template-columns: 1fr;
            gap: 20px;
            padding: 16px;
        }
    }

    @media (max-width: 600px) {
        .top-section {
            padding: 15px;
        }
    }

    .image-section {
        position: relative;

        width: 100%;
        max-width: 420px;
        aspect-ratio: 1/1;

        margin: auto;

        background: #fff;
        border-radius: 18px;

        display: flex;
        align-items: center;
        justify-content: center;

        overflow: hidden;

        border: 1px solid #f1f5f9;
    }

    @media (max-width: 768px) {
        .image-section {
            max-width: 100%;
        }
    }

    .zoom-image {
        width: 100%;
        height: 100%;

        object-fit: contain;
        padding: 20px;

        transition: transform 0.25s ease;
    }

    :global(.wishlist) {
        position: absolute;
        top: 12px;
        right: 12px;
        font-size: 20px;
        background: white;
        border-radius: 50%;
        padding: 10px;
        border: none;
        cursor: pointer;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);

        z-index: 10;
    }

    .details {
        width: 100%;
        max-width: 100%;
    }
    .details h1 {
        font-size: 30px;
        line-height: 1.3;
        margin-bottom: 12px;
        color: #111827;
    }

    @media (max-width: 768px) {
        .details h1 {
            font-size: 22px;
        }
    }

    .brand {
        color: #6b7280;
        margin-bottom: 18px;
        font-size: 15px;
    }

    .price-box {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px;

        margin-top: 10px;
    }

    .price {
        font-size: 32px;
        font-weight: 700;
        color: #059669;
    }

    .old-price {
        text-decoration: line-through;
        color: #9ca3af;
        font-size: 16px;
    }

    .discount {
        background: #dc2626;
        color: white;

        padding: 4px 8px;
        border-radius: 999px;

        font-size: 12px;
        font-weight: 600;
    }

    .delivery {
        margin: 15px 0;
        color: #007bff;
    }

    .actions {
        display: flex;
        gap: 14px;
        margin-top: 28px;
    }

    @media (max-width: 600px) {
        .actions {
            flex-direction: column;
        }
    }

    .tabs {
        margin-top: 30px;
        background: white;
        border-radius: 12px;
        padding: 20px;
    }

    .tab-header button {
        background: none;
        border: none;
        padding: 10px 5px;
        font-weight: 600;
        cursor: pointer;
        color: #555;
        position: relative;
        white-space: nowrap;
    }

    .tab-header button.active {
        color: #2874f0;
    }

    .tab-header button.active::after {
        content: "";
        position: absolute;
        bottom: -2px;
        left: 0;
        width: 100%;
        height: 3px;
        background: #2874f0;
    }

    .tab-content {
        margin-top: 15px;
    }

    .specs {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .spec-row {
        display: flex;
        justify-content: space-between;
        padding: 10px;
        background: #f9fafb;
        border-radius: 6px;
    }

    @media (max-width: 600px) {
        .spec-row {
            flex-direction: column;
            gap: 5px;
        }
    }

    .spec-row span:first-child {
        color: #666;
    }

    .spec-row span:last-child {
        font-weight: 500;
    }

    .desc button {
        margin-top: 6px;
        background: none;
        border: none;
        color: #007bff;
        cursor: pointer;
    }

    .review-section {
        margin-top: 40px;
        padding: 25px;
        background: #fff;
        border-radius: 14px;
    }

    .review-summary {
        display: flex;
        gap: 40px;
        margin-bottom: 25px;
        flex-wrap: wrap;
    }

    @media (max-width: 600px) {
        .review-summary {
            flex-direction: column;
            align-items: center;
            text-align: center;
        }
    }

    .avg-rating h1 {
        font-size: 40px;
        color: #facc15;
    }

    .bar-row {
        display: flex;
        align-items: center;
        gap: 10px;
    }

    .bar {
        width: 160px;
        height: 8px;
        background: #eee;
        border-radius: 10px;
    }

    @media (max-width: 600px) {
        .bar {
            width: 100px;
        }
    }

    .fill {
        height: 100%;
        background: #facc15;
    }

    .review-form-card {
        background: #f9fafb;
        padding: 20px;
        border-radius: 12px;
        display: flex;
        flex-direction: column;
        gap: 12px;
    }

    .review-form-card input,
    .review-form-card textarea {
        padding: 10px;
        border-radius: 8px;
        border: 1px solid #ddd;
    }

    .star-input {
        display: flex;
        gap: 8px;
    }

    .star-btn {
        background: none;
        border: none;
        font-size: 26px;
        cursor: pointer;
        color: #ccc;
        transition: 0.2s;
    }

    .star-btn.active {
        color: #facc15;
    }

    .star-btn:hover {
        transform: scale(1.2);
    }

    .review-list {
        display: flex;
        flex-direction: column;
        gap: 15px;
    }

    .review-card {
        background: #fff;
        border: 1px solid #eee;
        padding: 15px;
        border-radius: 12px;
    }

    .review-top {
        display: flex;
        justify-content: space-between;
    }

    .avatar {
        background: #2874f0;
        color: white;
        border-radius: 50%;
        padding: 6px 10px;
        font-size: 12px;
    }

    .user-info {
        display: flex;
        align-items: center;
        gap: 8px;
    }

    .stars {
        color: #facc15;
        margin: 5px 0;
    }

    .comment {
        font-size: 14px;
    }

    .related-section {
        padding: 30px 40px;
        background: #fff;
    }

    .related-list {
        display: flex;
        gap: 20px;
        overflow-x: auto;
    }

    .related-card {
        min-width: 180px;
        background: #f9f9f9;
        padding: 12px;
        border-radius: 12px;
        border: none;
        cursor: pointer;
        text-align: center;
        transition: 0.3s;
    }

    .related-card:hover {
        transform: translateY(-5px);
    }

    .related-card img {
        width: 100%;
        height: 120px;
        object-fit: contain;
    }

    .related-card .price {
        color: green;
        font-weight: bold;
    }
</style>
