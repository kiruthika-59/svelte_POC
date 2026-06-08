<script lang="ts">
    import { onMount } from "svelte";
    import { goto } from "$app/navigation";
    import { browser } from "$app/environment";
    import Button from "$lib/components/Button.svelte";

    type Review = {
        productId: number;
        username: string;
        comment: string;
        date: string;
        rating?: number;
        userId?: number;
    };

    type Product = {
        id: number;
        name: string;
        image?: string;
        category?: string;
    };

    let reviews = $state<Review[]>([]);
    let loading = $state(true);

    let toastMessage = $state("");
    let showToast = $state(false);

    let alreadyReviewed = $state(false);

    let productMap = $state<Record<number, Product>>({});

    function getUser() {
        const user = JSON.parse(localStorage.getItem("user") || "{}");

        if (!user.id) {
            goto("/login");
            return null;
        }

        return user;
    }

    function triggerToast(message: string) {
        toastMessage = message;
        showToast = true;

        setTimeout(() => {
            showToast = false;
        }, 2000);
    }

    async function loadReviews() {
        const user = getUser();
        if (!user) return;

        const res = await fetch("/api/review");
        const data: Review[] = await res.json();

        reviews = data.filter((r) => r.userId === user.id);

        loading = false;

        checkUserReview();
    }

    function checkUserReview() {
        const user = JSON.parse(localStorage.getItem("user") || "{}");

        if (!user.id) return;

        alreadyReviewed = reviews.some((r) => r.userId === user.id);
    }

    async function deleteReview(review: Review) {
        const user = JSON.parse(localStorage.getItem("user") || "{}");

        if (!user.id) {
            triggerToast("Please login ❗");
            return;
        }

        const confirmDelete = confirm("Are you sure?");
        if (!confirmDelete) return;

        const res = await fetch("/api/review", {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                productId: review.productId,
                userId: user.id,
            }),
        });

        const data = await res.json();

        if (!res.ok) {
            triggerToast(data.error || "Delete failed ❌");
            return;
        }

        triggerToast("Review deleted 🗑️");

        reviews = reviews.filter(
            (r) => !(r.productId === review.productId && r.userId === user.id),
        );
        await loadReviews();
    }

    async function loadProducts() {
        const res = await fetch("/api/products");
        const data: Product[] = await res.json();

        productMap = {};

        data.forEach((p) => {
            productMap[p.id] = {
                id: p.id,
                name: p.name,
                image: p.image,
                category: p.category,
            };
        });
    }

    onMount(() => {
        if (browser) {
            loadReviews();
            loadProducts();
        }
    });
</script>

<div class="page">
    <h1>My Reviews</h1>

    {#if loading}
        <p>Loading...</p>
    {:else if reviews.length === 0}
        <p class="empty">You haven't added any reviews yet.</p>
    {:else}
        <div class="review-list">
            {#each reviews as review}
                <div class="review-card">
                    <button
                        type="button"
                        class="card-click"
                        onclick={() => {
                            const product = productMap[review.productId];
                            if (!product) return;
                            goto(
                                `/products/${product.category}/${encodeURIComponent(product.name)}`,
                            );
                        }}
                    >
                        <div class="product-img">
                            <img
                                src={productMap[review.productId]?.image}
                                alt="product"
                            />
                        </div>

                        <div class="review-content">
                            <div class="product-name">
                                {productMap[review.productId]?.name ||
                                    "Product"}
                            </div>

                            <div class="stars">
                                {"★".repeat(review.rating || 0)}
                                {"☆".repeat(5 - (review.rating || 0))}
                            </div>

                            <p class="comment">{review.comment}</p>

                            <div class="footer">
                                <!-- <span>{review.username}</span> -->
                                <span>{review.date}</span>
                            </div>
                        </div>
                    </button>

                    <Button
                        variant="secondary"
                        className="delete-btn"
                        onclick={(e) => {
                            e.stopPropagation();
                            deleteReview(review);
                        }}
                    >
                        ✖
                    </Button>
                </div>
            {/each}
        </div>
    {/if}

    <Button variant="primary" className="back" onclick={() => goto("/profile")}>
        ← Back
    </Button>

    {#if showToast}
        <div class="toast">{toastMessage}</div>
    {/if}
</div>

<style>
    .page {
        max-width: 900px;
        margin: 0 auto;
        padding: 30px 20px;
        background: #f5f7fa;
        min-height: 100vh;
        font-family: "Segoe UI", sans-serif;
    }

    .page h1 {
        font-size: 26px;
        font-weight: 600;
        margin-bottom: 25px;
    }

    .review-list {
        display: flex;
        flex-direction: column;
        gap: 20px;
    }

    .review-card {
        background: #fff;
        border-radius: 16px;
        position: relative;
        transition: all 0.25s ease;
        border: 1px solid #eee;
    }

    .review-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.08);
    }

    .card-click {
        display: flex;
        gap: 20px;
        padding: 20px;
        width: 100%;

        border: none;
        background: none;

        cursor: pointer;
        text-align: left;
    }

    .product-img {
        width: 110px;
        height: 110px;
        background: #f9fafb;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .product-img img {
        width: 90px;
        height: 90px;
        object-fit: contain;
    }

    .review-content {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    .product-name {
        font-size: 16px;
        font-weight: 600;
        color: #111;
    }

    .product-name:hover {
        color: #2874f0;
    }

    .stars {
        color: #facc15;
        font-size: 16px;
    }

    .comment {
        font-size: 14px;
        color: #444;
        line-height: 1.5;
        margin-top: 4px;
        margin-bottom: 2px;
    }

    .footer {
        font-size: 12px;
        color: #888;
        display: flex;
        justify-content: start;
        margin-top: 2px;
    }

    .empty {
        color: #777;
    }

    .toast {
        position: fixed;
        bottom: 25px;
        right: 25px;
        background: #111;
        color: white;
        padding: 12px 16px;
        border-radius: 8px;
    }

    :global(.back) {
        margin-top: 30px;
    }

    :global(.delete-btn) {
        position: absolute;
        top: 12px;
        right: 12px;

        min-width: 32px;
        width: 32px;
        height: 32px;

        padding: 0;

        border-radius: 50%;

        display: flex;
        align-items: center;
        justify-content: center;

        font-size: 14px;

        background: #f3f4f6;
        color: #555;

        transition: 0.2s;
    }

    :global(.delete-btn:hover) {
        background: #fee2e2;
        color: #dc2626;
        transform: scale(1.08);
    }
</style>
