<script lang="ts">
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";
  import Button from "$lib/components/Button.svelte";
  type Category = {
    name: string;
    image: string;
    path: string;
  };

  type Product = {
    name: string;
    image: string;
    price: string;
    description: string;
    category?: string;
  };

  const BASE_CATEGORIES: Category[] = [
    { name: "TV", image: "/images/Samsung.jpg", path: "/products/tv" },
    { name: "Laptop", image: "/images/laptop.webp", path: "/products/laptop" },
    { name: "Phone", image: "/images/Iphone.png", path: "/products/phone" },
    { name: "Watch", image: "/images/Watch.webp", path: "/products/watch" },
    {
      name: "Headphone",
      image: "/images/headphone.jpg",
      path: "/products/headphone",
    },
  ];

  const categories = Array(3).fill(BASE_CATEGORIES).flat();

  const products: Product[] = [
    {
      name: "iPhone 14",
      image: "/images/Iphone.png",
      price: "₹70,000",
      category: "Phone",
      description: "Discover the latest iPhone with cutting-edge features.",
    },
    {
      name: "Samsung Neo QLED TV",
      image: "/images/Samsung.jpg",
      price: "₹1,20,000",
      category: "TV",
      description: "Experience stunning visuals with our latest TV collection.",
    },
    {
      name: "HP Spectre x360",
      image: "/images/laptop.webp",
      price: "₹1,50,000",
      category: "Laptop",
      description: "Unleash your productivity with our powerful laptops.",
    },
    {
      name: "Sony Headphone",
      image: "/images/headphone.jpg",
      price: "₹15,000",
      category: "Headphone",
      description:
        "Immerse yourself in high-quality sound with our headphones.",
    },
  ];

  const banners = [
    "/images/Banner/banner1.png",
    "/images/Banner/banner2.png",
    "/images/Banner/banner3.png",
  ];

  let scrollContainer: HTMLElement;
  let isHovered = false;
  let currentBanner = $state(0);

  const SCROLL_SPEED = 1;
  const CAROUSEL_INTERVAL = 3000;
  const navigateTo = (path: string) => goto(path);
  const startAutoScroll = () => {
    let frame: number;

    const scroll = () => {
      if (!scrollContainer) return;

      if (!isHovered) {
        scrollContainer.scrollLeft += SCROLL_SPEED;

        if (
          scrollContainer.scrollLeft >=
          scrollContainer.scrollWidth - scrollContainer.clientWidth
        ) {
          scrollContainer.scrollLeft = 0;
        }
      }

      frame = requestAnimationFrame(scroll);
    };

    scroll();
    return () => cancelAnimationFrame(frame);
  };

  const nextBanner = () => {
    currentBanner = (currentBanner + 1) % banners.length;
  };

  const prevBanner = () => {
    currentBanner = (currentBanner - 1 + banners.length) % banners.length;
  };

  const startCarousel = () => {
    const interval = setInterval(nextBanner, CAROUSEL_INTERVAL);
    return () => clearInterval(interval);
  };

  onMount(() => {
    const stopScroll = startAutoScroll();
    const stopCarousel = startCarousel();

    return () => {
      stopScroll();
      stopCarousel();
    };
  });
</script>

<div class="carousel">
  <img src={banners[currentBanner]} alt="banner" />
<Button
    variant="icon"
    className="nav left"
    onclick={prevBanner}
>
    ❮
</Button>


<Button
    variant="icon"
    className="nav right"
    onclick={nextBanner}
>
    ❯
</Button>

  <div class="dots">
    {#each banners as _, i}
      <span class:active={i === currentBanner}></span>
    {/each}
  </div>
</div>

<div class="header">
  <h1>Explore Categories</h1>
</div>

<section
  class="category-scroll"
  bind:this={scrollContainer}
  aria-label="Product Categories"
  onmouseenter={() => (isHovered = true)}
  onmouseleave={() => (isHovered = false)}
>
  {#each categories as category}
    <button class="category-card" onclick={() => navigateTo(category.path)}>
      <img src={category.image} alt={category.name} />
      <p>{category.name}</p>
    </button>
  {/each}
</section>

<div class="product-section">
  <h2>Explore Products</h2>

  <div class="product-grid">
    {#each products as product}
      <div class="product-card">
        <div class="image-wrapper">
          <img src={product.image} alt={product.name} />
        </div>

        <div class="product-info">
          <h3>{product.name}</h3>
          <span class="price">{product.price}</span>
          <p class="description">{product.description}</p>

          <Button
            variant="primary"
            fullWidth
            onclick={() =>
              navigateTo(`/products/${product.category?.toLowerCase()}`)}
          >
            Explore more...
          </Button>
        </div>
      </div>
    {/each}
  </div>
</div>

<style>
  .header {
    text-align: center;
    margin: 1rem 0;
  }

  button {
    border: none;
    cursor: pointer;
    border-radius: 10px;
  }

  .category-scroll {
    display: flex;
    overflow-x: hidden;
    gap: 2rem;
    padding: 1.5rem;
  }

  .category-card {
    flex: 0 0 auto;
    width: 120px;
    height: 140px;
    background: #fff;
    padding: 10px;
    text-align: center;
    transition: 0.2s;
  }

  .category-card:hover {
    transform: scale(1.08);
  }

  .category-card img {
    width: 75px;
    height: 75px;
    border-radius: 50%;
    object-fit: cover;
    border: 3px solid #f1f1f1;
    transition: 0.3s;
  }

  .category-card:hover img {
    transform: scale(1.1);
    border-color: #4739de;
  }

  .product-section {
    padding: 2rem;
    background: #f7f9fc;
  }

  .product-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 1.8rem;
  }

  .product-card {
    background: #fff;
    border-radius: 16px;
    transition: 0.3s;
  }

  .product-card:hover {
    transform: translateY(-8px) scale(1.02);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
  }

  .image-wrapper {
    padding: 10px;
  }

  .product-card img {
    width: 100%;
    height: 160px;
    object-fit: cover;
    border-radius: 12px;
  }

  .product-info {
    padding: 1rem;
  }

  .price {
    color: #0c6e2b;
    font-weight: bold;
  }

  .description {
    font-size: 0.85rem;
    color: #777;
    height: 36px;
    overflow: hidden;
  }

 .carousel {
    position: relative;
    height: 300px;
    overflow: hidden;
    border-radius: 16px;
}

.carousel img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
}

:global(.nav) {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 100;
}

:global(.left) {
    left: 16px;
}

:global(.right) {
    right: 16px;
}

  .dots {
    position: absolute;
    bottom: 10px;
    width: 100%;
    text-align: center;
  }

  .dots span {
    width: 8px;
    height: 8px;
    background: #ccc;
    border-radius: 50%;
    display: inline-block;
    margin: 0 4px;
  }

  .dots .active {
    background: #ff4d4f;
  }
</style>
