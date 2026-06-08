<script lang="ts">
  import { page } from "$app/stores";
  import { goto } from "$app/navigation";
  import { onDestroy, onMount } from "svelte";
  import Button from "$lib/components/Button.svelte";
  import {
    SlidersHorizontal,
    ChevronsUpDown,
    ChevronUp,
    ChevronDown,
  } from "lucide-svelte";

  type Product = {
    id: number;
    name: string;
    brand: string;
    price: number;
    specifications: string;
    image: string;
    tags?: string[];
    discount?: number;
  };

  let category = $state("");
  let products: Product[] = $state([]);
  let visibleProducts: Product[] = $state([]);
  let showFilters = $state(false);

  let reviews: any[] = $state([]);
  let ratingsMap: Record<number, number> = $state({});

  let itemsPerLoad = 5;
  let currentIndex = 0;
  let lastSearch = "";

  let selectedBrands: string[] = $state([]);
  let sortOrder = $state("");
  let brands: string[] = $state([]);

  let minPrice = $state(0);
  let maxPrice = $state(200000);

  let minDiscount = $state(0);
  let localSearch = $state("");
  let showDiscount = $state(false);

  const unsubscribe = page.subscribe(($page) => {
    const newCategory = $page.params.category ?? "";
    const search = $page.url.searchParams.get("search") ?? "";

    if (newCategory === category && search === lastSearch) return;

    category = newCategory;
    lastSearch = search;

    (async () => {
      try {
        let url = "/api/products";

        if (search) url = `/api/products?search=${search}`;
        else if (category) url = `/api/products?category=${category}`;

        const res = await fetch(url);
        const data = await res.json();

        products = data;
        brands = [...new Set(products.map((p) => p.brand))];

        const reviewRes = await fetch("/api/review");
        reviews = await reviewRes.json();

        ratingsMap = {};

        products.forEach((p) => {
          const productReviews = reviews.filter((r) => r.productId === p.id);

          const avg =
            productReviews.length > 0
              ? productReviews.reduce((sum, r) => sum + (r.rating || 0), 0) /
                productReviews.length
              : 0;

          ratingsMap[p.id] = avg;
        });

        applyFilters();
      } catch (err) {
        console.error(err);
        products = [];
        visibleProducts = [];
      }
    })();
  });

  onDestroy(unsubscribe);

  function getFinalPrice(price: number, discount: number) {
    return Math.round(price - (price * discount) / 100);
  }

  function getFilteredProducts() {
    let filtered = [...products];

    if (selectedBrands.length > 0) {
      filtered = filtered.filter((p) => selectedBrands.includes(p.brand));
    }

    filtered = filtered.filter((p) => {
      const finalPrice = getFinalPrice(p.price, p.discount || 0);
      return finalPrice >= minPrice && finalPrice <= maxPrice;
    });

    if (minDiscount > 0) {
      filtered = filtered.filter((p) => (p.discount || 0) >= minDiscount);
    }

    if (localSearch) {
      filtered = filtered.filter((p) =>
        p.name.toLowerCase().includes(localSearch.toLowerCase()),
      );
    }

    if (sortOrder === "low-high") {
      filtered.sort(
        (a, b) =>
          getFinalPrice(a.price, a.discount || 0) -
          getFinalPrice(b.price, b.discount || 0),
      );
    } else if (sortOrder === "high-low") {
      filtered.sort(
        (a, b) =>
          getFinalPrice(b.price, b.discount || 0) -
          getFinalPrice(a.price, a.discount || 0),
      );
    }

    return filtered;
  }

  function applyFilters() {
    const filtered = getFilteredProducts();
    visibleProducts = filtered.slice(0, itemsPerLoad);
    currentIndex = itemsPerLoad;
  }

  function loadMore() {
    const filtered = getFilteredProducts();

    if (currentIndex >= filtered.length) return;

    const nextItems = filtered.slice(currentIndex, currentIndex + itemsPerLoad);
    visibleProducts = [...visibleProducts, ...nextItems];
    currentIndex += itemsPerLoad;
  }

  onMount(() => {
    const handleScroll = () => {
      const bottom =
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 50;

      if (bottom) 
      loadMore();
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  });

  function goToProduct(productName: string) {
    goto(`/products/${category}/${encodeURIComponent(productName)}`);
  }

  function toggleBrand(brand: string, checked: boolean) {
    selectedBrands = checked
      ? [...selectedBrands, brand]
      : selectedBrands.filter((b) => b !== brand);

    applyFilters();
  }

  function clearFilters() {
    selectedBrands = [];
    minPrice = 0;
    maxPrice = 100000;
    minDiscount = 0;
    localSearch = "";
    sortOrder = "";
    applyFilters();
  }
</script>

<div class="page-layout">
  <aside class="sidebar {showFilters ? 'open' : ''}">
    <div class="filter-header">
      <h3>Filters</h3>
    </div>

    <div class="filter-section brand-section">
      <p>Brand</p>
      {#each brands as brand}
        <label>
          <input
            type="checkbox"
            onchange={(e) =>
              toggleBrand(brand, (e.target as HTMLInputElement).checked)}
          />
          {brand}
        </label>
      {/each}
    </div>

    <div class="slider-container">
      <div class="slider-track"></div>
      <div
        class="slider-range"
        style="
        left: {(minPrice / 200000) * 100}%;
        right: {100 - (maxPrice / 200000) * 100}%;
      "
      ></div>

      <input
        type="range"
        min="0"
        max="200000"
        step="1000"
        bind:value={minPrice}
        oninput={applyFilters}
      />
      <input
        type="range"
        min="0"
        max="200000"
        step="1000"
        bind:value={maxPrice}
        oninput={applyFilters}
      />
    </div>

    <div class="price-values">
      <span>₹{minPrice}</span>
      <span>₹{maxPrice}</span>
    </div>

    <div class="filter-section">
      <button class="expand-btn" onclick={() => (showDiscount = !showDiscount)}>
        <div class="expand-left">
          <span>Discount</span>
        </div>
        {#if showDiscount}
          <ChevronUp size={18} class="arrow-icon" />
        {:else}
          <ChevronDown size={18} class="arrow-icon" />
        {/if}
      </button>

      {#if showDiscount}
        <div class="discount-options">
          <label>
            <input
              type="radio"
              name="discount"
              value="0"
              checked={minDiscount === 0}
              onchange={() => {
                minDiscount = 0;
                applyFilters();
              }}
            />
            All
          </label>

          <label>
            <input
              type="radio"
              name="discount"
              value="10"
              checked={minDiscount === 10}
              onchange={() => {
                minDiscount = 10;
                applyFilters();
              }}
            />
            10%+
          </label>

          <label>
            <input
              type="radio"
              name="discount"
              value="20"
              checked={minDiscount === 20}
              onchange={() => {
                minDiscount = 20;
                applyFilters();
              }}
            />
            20%+
          </label>
        </div>
      {/if}
    </div>

    <Button variant="primary" className="clear-filters" onclick={clearFilters}
      >Clear Filters</Button
    >
  </aside>

  {#if showFilters}
    <button
      class="overlay"
      aria-label="Close filters"
      onclick={() => (showFilters = false)}
    ></button>
  {/if}

  <main class="content">
    <div class="header">
      <h1>{category.toUpperCase()} PRODUCTS</h1>
    </div>

    <div class="top-controls">
      <button class="filter-btn" onclick={() => (showFilters = true)}>
        <SlidersHorizontal size={16} />
        Filters
      </button>

      <div class="sort-box sort-section">
        <ChevronsUpDown size={16} class="sort-icon" />
        <select bind:value={sortOrder} onchange={applyFilters}>
          <option value="">Sort by</option>
          <option value="low-high">Low → High</option>
          <option value="high-low">High → Low</option>
        </select>
      </div>
    </div>

    {#if visibleProducts.length === 0}
      <p class="no-results">No products found</p>
    {/if}

    <div class="grid">
      {#each visibleProducts as product}
        <div
          class="card"
          role="button"
          tabindex="0"
          onclick={() => goToProduct(product.name)}
          onkeydown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              goToProduct(product.name);
            }
          }}
        >
          <img src={product.image} alt={product.name} />

          {#if product.discount}
            <span class="badge">{product.discount}% OFF</span>
          {/if}

          <h3>{product.name}</h3>
          <p>{product.brand}</p>

          <div class="rating">
            <div class="stars">
              {#each [1, 2, 3, 4, 5] as star}
                <span class="star">
                  <span
                    class="fill"
                    style="width: {Math.min(
                      Math.max((ratingsMap[product.id] || 0) - (star - 1), 0),
                      1,
                    ) * 100}%">★</span
                  >
                  <span class="empty">★</span>
                </span>
              {/each}
            </div>
            <span class="avg">
              {(ratingsMap[product.id] || 0).toFixed(1)}
            </span>
          </div>

          <div class="price-box">
            <div class="price">
              ₹{getFinalPrice(product.price, product.discount || 0)}
            </div>
            <div class="old-price">₹{product.price}</div>
          </div>
        </div>
      {/each}
    </div>
  </main>
</div>

<style>
  .sort-box {
    display: flex;
    align-items: center;
    gap: 4px;

    width: fit-content;
    max-width: 110px;

    padding: 4px 8px;

    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
  }

  .sort-box select {
    border: none;
    outline: none;
    background: transparent;

    font-size: 12px;

    width: auto;
    padding: 2px;

    cursor: pointer;
  }

  .page-layout {
    display: flex;
    gap: 20px;
    padding: 20px;
    background: #f5f7fa;
  }

  .sidebar {
    width: 260px;
    background: #fff;
    padding: 20px;
    border-radius: 10px;
    height: fit-content;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  }

  .sidebar h3 {
    margin-bottom: 15px;
  }
  @media (max-width: 768px) {
    .sidebar {
      position: fixed;
      top: 0;
      left: -100%;
      width: 80%;
      max-width: 320px;
      height: 100%;
      border-radius: 0;
      z-index: 100;

      overflow-y: auto;
      overflow-x: hidden;

      padding: 20px;
      transition: left 0.3s ease;
    }

    .sidebar.open {
      left: 0;
    }
  }
  .filter-section {
    margin-bottom: 20px;
    margin-top: 23px;
  }

  .filter-section p {
    font-weight: 600;
    margin-bottom: 8px;
  }

  .brand-section label {
    display: block;
    margin-bottom: 6px;
    font-size: 14px;
    cursor: pointer;
  }

  .slider-container {
    position: relative;
    height: 40px;
    margin: 20px 0;
  }

  .slider-container input[type="range"] {
    position: absolute;
    width: 100%;
    pointer-events: none;
    appearance: none;
    background: none;
    top: 0;
    height: 40px;
  }

  .slider-container input[type="range"]::-webkit-slider-thumb {
    pointer-events: stroke;
    appearance: none;
    height: 18px;
    width: 12px;
    background: #007bff;
    border-radius: 50%;
    cursor: pointer;
    border: none;
  }

  .slider-track {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    height: 5px;
    width: 100%;
    background: #ddd;
    border-radius: 5px;
  }
  .top-controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;

    width: 100%;
    margin: 16px 0 20px;
  }

  .filter-btn {
    display: none;
    align-items: center;
    justify-content: center;

    padding: 10px 14px;

    border: none;
    border-radius: 12px;

    background: #4f46e5;
    color: #fff;

    font-size: 14px;
    font-weight: 500;

    cursor: pointer;
    flex-shrink: 0;

    transition: 0.2s ease;
  }

  .filter-btn:hover {
    background: #4338ca;
  }

  .sort-box {
    display: flex;
    align-items: center;
    gap: 6px;

    width: fit-content;
    min-width: 110px;
    max-width: 140px;

    padding: 6px 10px;

    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 10px;

    overflow: hidden;
  }

  .sort-box select {
    width: 100%;

    padding: 10px 14px;

    border: none;
    outline: none;

    background: transparent;

    font-size: 14px;
    color: #334155;

    cursor: pointer;

    appearance: none;
    -webkit-appearance: none;
    -moz-appearance: none;
  }

  .sort-box::after {
    position: absolute;
    right: 12px;

    font-size: 14px;
    color: #64748b;

    pointer-events: none;
  }

  @media (max-width: 768px) {
    .top-controls {
      display: flex;
      align-items: center;
      gap: 10px;

      width: 100%;
    }

    .filter-btn {
      display: flex;
    }

    /* .sort-box {
      flex: 1;
      min-width: 0;
      max-width: 100%;
    } */

    .sort-box select {
      width: 100%;
      min-width: 0;

      padding: 10px 12px;

      border: none;
      outline: none;

      background: transparent;

      font-size: 13px;
      cursor: pointer;

      appearance: none;
      -webkit-appearance: none;
      -moz-appearance: none;

      white-space: nowrap;
      text-overflow: ellipsis;
      overflow: hidden;
    }

    .sort-section {
      flex: 1;
      min-width: 0;
      max-width: 110px;

      display: flex;
      align-items: center;

      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 10px;

      overflow: hidden;
    }

    .sort-section select {
      font-size: 11px;
      padding: 8px 10px;
    }
  }

  @media (max-width: 480px) {
    .top-controls {
      gap: 8px;
    }

    .filter-btn {
      padding: 9px 12px;
      font-size: 13px;
    }

    .sort-box select {
      font-size: 12px;
    }
  }

  .slider-range {
    position: absolute;
    height: 5px;
    background: #007bff;
    border-radius: 5px;
    top: 18px;
  }

  .content {
    flex: 1;
  }

  .header h1 {
    margin-bottom: 20px;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 20px;
  }

  .card {
    background: #fff;
    padding: 15px;
    border-radius: 10px;
    cursor: pointer;
    position: relative;
    transition: 0.2s;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  }

  .card:hover {
    transform: translateY(-5px);
  }

  .card img {
    width: 100%;
    height: 160px;
    object-fit: contain;
  }

  .badge {
    position: absolute;
    top: 10px;
    left: 10px;
    background: red;
    color: white;
    font-size: 12px;
    padding: 4px 6px;
    border-radius: 4px;
  }

  .card h3 {
    font-size: 16px;
    margin: 10px 0 5px;
  }

  .card p {
    font-size: 14px;
    color: #666;
  }

  .price-box {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 8px;
  }

  .price {
    font-weight: bold;
    color: #28a745;
  }

  .old-price {
    text-decoration: line-through;
    color: #999;
    font-size: 13px;
  }

  .no-results {
    text-align: center;
    font-size: 18px;
    margin-top: 40px;
  }
  .rating {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 4px;
  }

  .stars {
    display: flex;
    gap: 2px;
  }

  .star {
    position: relative;
    font-size: 16px;
    line-height: 1;
  }

  .star .empty {
    color: #ddd;
  }

  .star .fill {
    position: absolute;
    top: 0;
    left: 0;
    overflow: hidden;
    color: #facc15;
    white-space: nowrap;
  }

  .avg {
    font-size: 12px;
    color: #555;
  }

  .sidebar {
    width: 260px;
    background: #ffffff;
    padding: 20px;
    border-radius: 14px;
    height: fit-content;
    box-shadow: 0 6px 25px rgba(0, 0, 0, 0.06);
    border: 1px solid #f1f5f9;
    transition: all 0.3s ease;
  }

  .sidebar h3 {
    font-size: 18px;
    margin-bottom: 16px;
    color: #004cff;
  }

  .filter-section {
    margin-bottom: 20px;
  }

  .filter-section p {
    font-size: 13px;
    font-weight: 600;
    color: #475569;
    margin-bottom: 10px;
  }

  .brand-section label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    margin-bottom: 8px;
    cursor: pointer;
    color: #334155;
    transition: 0.2s;
  }

  .brand-section label:hover {
    color: #2d07ff;
  }

  .brand-section input[type="checkbox"] {
    accent-color: #5526fe;
    cursor: pointer;
  }

  .slider-container {
    position: relative;
    height: 40px;
    margin: 20px 0;
  }

  .slider-track {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    height: 6px;
    width: 100%;
    background: #e2e8f0;
    border-radius: 999px;
  }

  .slider-range {
    position: absolute;
    height: 6px;
    background: linear-gradient(90deg, #1807ff);
    border-radius: 999px;
    top: 50%;
    transform: translateY(-50%);
  }

  .slider-container input[type="range"] {
    position: absolute;
    width: 100%;
    appearance: none;
    background: none;
    pointer-events: none;
  }

  .slider-container input[type="range"]::-webkit-slider-thumb {
    pointer-events: auto;
    appearance: none;
    height: 16px;
    width: 16px;
    background: white;
    border: 3px solid #0606ff;
    border-radius: 50%;
    cursor: pointer;
  }

  .price-values {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    color: #64748b;
  }

  @media (max-width: 768px) {
    .filter-btn {
      display: block;
      padding: 10px 14px;
      font-size: 15px;
    }

    .sidebar {
      position: fixed;
      top: 0;
      left: -100%;
      width: 80%;
      max-width: 320px;
      height: 100%;
      border-radius: 0;
      z-index: 100;
      overflow-y: auto;
      padding: 20px;
      transition: left 0.3s ease;
    }

    .sidebar.open {
      left: 0;
    }

    .overlay {
      position: fixed;
      inset: 0;
      background: rgba(32, 49, 91, 0.4);
      backdrop-filter: blur(2px);
      z-index: 90;
    }
  }

  .top-controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 18px;
    width: 100%;
  }

  .filter-btn {
    display: none;
    align-items: center;
    justify-content: center;

    gap: 6px;
    padding: 8px 12px;

    border: none;
    border-radius: 10px;

    background: #4f46e5;
    color: white;

    font-size: 13px;
    cursor: pointer;

    flex-shrink: 0;
    white-space: nowrap;
  }

.sort-box {
  display: flex;
  align-items: center;
  gap: 4px;

  width: auto;
  max-width: 90px;

  padding: 2px 6px;

  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;

  flex: unset;
  overflow: hidden;
}

.sort-box select {
  width: auto;

  padding: 10px ;

  border: none;
  outline: none;
  background: transparent;

  font-size: 13px;

  cursor: pointer;

  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
}


  @media (max-width: 768px) {
    .top-controls {
      margin-top: 10px;
    }

    .filter-btn {
      display: flex;
    }

    .sort-box select {
      width: 100%;
      font-size: 13px;
    }
  }
  :global(.clear-filters) {
    width: 100%;
  }

  .expand-btn {
    width: 100%;

    display: flex;
    align-items: center;
    justify-content: space-between;

    padding: 12px 14px;

    border: 1px solid #e2e8f0;
    border-radius: 12px;

    background: #fff;

    cursor: pointer;

    transition: 0.2s ease;
  }

  .expand-btn:hover {
    background: #f8fafc;
  }

  .expand-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .discount-options {
    margin-top: 12px;

    display: flex;
    flex-direction: column;
    gap: 10px;

    padding-left: 6px;
  }

  .discount-options label {
    display: flex;
    align-items: center;
    gap: 8px;

    font-size: 14px;
    cursor: pointer;
  }
</style>
