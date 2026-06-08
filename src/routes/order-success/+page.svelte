<script lang="ts">
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";
  import Button from "$lib/components/Button.svelte";
  let isVisible = $state(false);

  const HOME_ROUTE = "/home";
  const PROFILE_ROUTE = "/profile";

  const navigate = (path: string) => goto(path);

  onMount(() => {
    const timer = setTimeout(() => {
      isVisible = true;
    }, 200);

    return () => clearTimeout(timer);
  });
</script>

<div class="container">
  <div class="card" class:show={isVisible}>
    <div class="checkmark">
      <div class="circle"></div>
      <div class="tick"></div>
    </div>

    <h1>Order Placed Successfully 🎉</h1>
    <p>Your order has been confirmed and will be delivered soon.</p>

    <div class="actions">
      <Button variant="success" onclick={() => navigate(HOME_ROUTE)}>
        Continue Shopping
      </Button>

      <Button variant="secondary" onclick={() => navigate(PROFILE_ROUTE)}>
        View Orders
      </Button>
    </div>
  </div>
</div>

<style>
  :global(body) {
    margin: 0;
    overflow: hidden;
  }

  .container {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: linear-gradient(135deg, #e0f7fa, #f0fff4);
  }

  .card {
    width: 100%;
    max-width: 420px;
    background: #fff;
    padding: 30px 25px;
    border-radius: 20px;
    text-align: center;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);

    transform: scale(0.85);
    opacity: 0;
    transition: 0.4s ease;
  }

  .card.show {
    transform: scale(1);
    opacity: 1;
  }

  .checkmark {
    position: relative;
    width: 80px;
    height: 80px;
    margin: 0 auto 20px;
  }

  .circle {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    border: 4px solid #22c55e;
    animation: scaleCircle 0.4s ease forwards;
  }

  .tick {
    position: absolute;
    width: 22px;
    height: 45px;
    border-right: 4px solid #22c55e;
    border-bottom: 4px solid #22c55e;
    transform: rotate(45deg);
    top: 15px;
    left: 26px;
    opacity: 0;
    animation: drawTick 0.5s ease forwards;
    animation-delay: 0.4s;
  }
  h1 {
    font-size: 20px;
    margin-bottom: 10px;
  }

  p {
    color: #555;
    margin-bottom: 20px;
    font-size: 14px;
  }

  .actions {
    display: flex;
    gap: 12px;
    justify-content: center;
    flex-wrap: wrap;
  }

  @keyframes scaleCircle {
    from {
      transform: scale(0);
    }
    to {
      transform: scale(1);
    }
  }

  @keyframes drawTick {
    from {
      opacity: 0;
      transform: scale(0) rotate(45deg);
    }
    to {
      opacity: 1;
      transform: scale(1) rotate(45deg);
    }
  }

  @media (max-width: 480px) {
    .card {
      padding: 25px 18px;
    }

    .checkmark {
      width: 70px;
      height: 70px;
    }

    .tick {
      width: 20px;
      height: 40px;
      left: 23px;
      top: 13px;
    }

    h1 {
      font-size: 18px;
    }

    p {
      font-size: 13px;
    }

    .actions {
      flex-direction: column;
    }

   
  }
</style>
