<script lang="ts">
  import { goto } from "$app/navigation";
  import { validatePassword } from "../../utils";

  let name = $state("");
  let email = $state("");
  let phone = $state("");
  let password = $state("");
  let error = $state("");
  let success = $state("");
  let showTooltip = $state(false);

  function validate() {
    if (!name || !email || !phone || !password) {
      error = "All fields are required";
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      error = "Enter a valid email address";
      return false;
    }

    const passwordError = validatePassword(password);

    if (passwordError) {
      error = passwordError;
      return false;
    }

    error = "";
    return true;
  }

  function handlePhoneInput(e: any) {
    phone = e.target.value.replace(/\D/g, "");
    if (phone.length > 10) {
      phone = phone.slice(0, 10);
    }
  }

  async function signup() {
    if (!validate()) return;

    const res = await fetch("/api/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, email, phone, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      error = data.error;
      return;
    }

    success = "Signup successful! Redirecting...";

    setTimeout(() => {
      goto("/home");
    }, 1500);
  }
</script>

<h2>Signup</h2>

<div class="container">
  <input placeholder="Name" bind:value={name} />
  <input placeholder="Email" bind:value={email} />
  <input
    type="tel"
    placeholder="Mobile Number"
    maxlength="10"
    bind:value={phone}
    oninput={handlePhoneInput}
  />
  <div class="password-wrapper">
    <input type="password" placeholder="Password" bind:value={password} />
    <button
      type="button"
      class="info-icon"
      onclick={() => (showTooltip = !showTooltip)}
      onblur={() => (showTooltip = false)}
      aria-label="Password info"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path
          d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 15h-1v-6h2v6h-1zm0-8a1.25 1.25 0 110-2.5A1.25 1.25 0 0112 9z"
        />
      </svg>
    </button>

    {#if showTooltip}
      <div class="tooltip">
        <p><b>Password must contain:</b></p>
        <ul>
          <li>At least 8 characters</li>
          <li>One uppercase letter</li>
          <li>One lowercase letter</li>
          <li>One number</li>
          <li>One special character</li>
        </ul>
      </div>
    {/if}
  </div>

  <button onclick={signup}>Register</button>

  {#if error}
    <p class="error">{error}</p>
  {/if}

  {#if success}
    <p class="success">{success}</p>
  {/if}
</div>

<style>
  h2 {
    text-align: center;
    margin-top: 40px;
    color: #1f2937;
  }

  .container {
    max-width: 360px;
    margin: 40px auto;
    padding: 25px;
    border-radius: 14px;
    background: #ffffff;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.08);
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  input {
    padding: 10px;
    border-radius: 8px;
    border: 1px solid #d1d5db;
  }

  button {
    padding: 10px;
    border: none;
    border-radius: 8px;
    background: #4f46e5;
    color: white;
    cursor: pointer;
  }

  button:hover {
    background: #4338ca;
  }

  .error {
    color: #dc2626;
    background: #fee2e2;
    padding: 8px;
    border-radius: 6px;
    text-align: center;
  }

  .success {
    color: #16a34a;
    background: #dcfce7;
    padding: 8px;
    border-radius: 6px;
    text-align: center;
  }

  .password-wrapper {
    position: relative;
    display: flex;
    align-items: center;
  }

  .password-wrapper input {
    width: 100%;
    padding-right: 35px;
  }

  .password-wrapper {
    position: relative;
    display: flex;
    align-items: center;
  }

  .info-icon {
    position: absolute;
    right: 10px;

    background: transparent;
    border: none;
    padding: 0;

    display: flex;
    align-items: center;
    justify-content: center;

    cursor: pointer;
  }

  .info-icon svg {
    width: 16;
    height: 16;
    color: #6b7280;
  }

  .info-icon:hover svg {
    color: #111827;
  }
  .info-icon:hover {
    background: #d1d5db;
  }

  .info-icon:active {
    transform: scale(0.95);
  }

  .info-icon:focus-visible {
    box-shadow: 0 0 0 2px rgba(11, 90, 162, 0.4);
  }

  .tooltip {
    position: absolute;
    top: 120%;
    right: 0;

    width: 230px;

    background: #ffffff;
    color: #000000;

    padding: 12px;
    border-radius: 10px;

    font-size: 13px;
    line-height: 1.4;

    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);

    z-index: 100;

    animation: fadeIn 0.2s ease;
  }

  .tooltip p {
    margin: 0 0 6px;
    font-weight: 600;
  }

  .tooltip ul {
    margin: 0;
    padding-left: 16px;
  }

  .tooltip li {
    margin-bottom: 4px;
  }
</style>
