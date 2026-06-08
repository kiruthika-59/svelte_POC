<script lang="ts">
    import { goto } from "$app/navigation";

    let { data } = $props();

    function goToProduct(product: any) {
        goto(
            `/products/${product.category}/${encodeURIComponent(product.name)}`,
        );
    }
</script>

<h2 class="title">Results for "{data.q}"</h2>

{#if data.products.length === 0}
    <p class="empty">No products found</p>
{:else}
    <div class="grid">
        {#each data.products as product}
            <div
                class="card"
                role="button"
                tabindex="0"
                onclick={() => goToProduct(product)}
                onkeydown={(e) => e.key === "Enter" && goToProduct(product)}
            >
                <img src={product.image} alt={product.name} />
                <h3>{product.name}</h3>
                <p class="price">
                    Brand: {product.brand} | Price: ₹{product.price}
                </p>
            </div>
        {/each}
    </div>
{/if}

<style>
    .title {
        font-size: 1.8rem;
        font-weight: 600;
        margin: 1.5rem;
        text-align: center;
        color: #333;
    }

    .empty {
        text-align: center;
        font-size: 1.2rem;
        color: #888;
        margin-top: 2rem;
    }

    .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
        gap: 1.5rem;
        padding: 1rem 2rem 2rem;
    }

    .card {
        background: #fff;
        border-radius: 12px;
        padding: 1rem;
        text-align: center;
        border: 1px solid #eee;
        transition: all 0.25s ease;
        cursor: pointer;
    }

    .card:hover {
        transform: translateY(-5px);
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
    }

    .card img {
        width: 100%;
        height: 160px;
        object-fit: contain;
        margin-bottom: 0.8rem;
    }

    .card h3 {
        font-size: 1rem;
        font-weight: 500;
        color: #222;
        margin: 0.5rem 0;
        height: 40px;
        overflow: hidden;
    }

    .price {
        font-size: 1.1rem;
        font-weight: 600;
        color: #2e7d32;
    }

    @media (max-width: 768px) {
        .grid {
            grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
            padding: 1rem;
        }

        .card img {
            height: 130px;
        }
    }
</style>
