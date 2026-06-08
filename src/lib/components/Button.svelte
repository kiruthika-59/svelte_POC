<script lang="ts">
    import type { Snippet } from "svelte";

    let {
        text = "Button",
        type = "button",
        className = "",

        variant = "primary",
        size = "md",

        disabled = false,
        fullWidth = false,

        onclick,
        children,
    }: {
        text?: string;
        className?: string;

        type?: "button" | "submit" | "reset";

        variant?: "primary" | "secondary" | "danger" | "success" | "icon";

        size?: "sm" | "md" | "lg";

        disabled?: boolean;
        fullWidth?: boolean;

        onclick?: (e: MouseEvent) => void;

        children?: Snippet;
    } = $props();
</script>

<button
    {type}
    {disabled}
    {onclick}
    class={`btn ${variant} ${size} ${fullWidth ? "full" : ""} ${className || ""}`}
>
    {#if children}
        {@render children()}
    {:else}
        {text}
    {/if}
</button>

<style>
    .icon {
    background: rgba(255, 255, 255, 0.9);
    border: 1px solid #ddd;

    width: 42px;
    height: 42px;

    border-radius: 50%;

    padding: 0;

    font-size: 22px;
    color: black;

    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}

    .btn {
        border: none;
        border-radius: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
    }

    .btn:hover {
        transform: translateY(-1px);
    }
    .btn:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }

    .sm {
        padding: 6px 10px;
        font-size: 14px;
        border-radius: 9px;
    }

    .md {
        padding: 10px 16px;
        font-size: 14px;
        border-radius: 6px;
    }

    .lg {
        padding: 14px 20px;
        font-size: 16px;
        border-radius: 8px;
    }

    .full {
        width: 100%;
    }

    .primary {
        background: #2563eb;
        color: white;
    }

    .secondary {
        background: #facc15;
        color: #111827;
    }

    .danger {
        background: #dc2626;
        color: white;
    }

    .success {
        background: #059669;
        color: white;
    }
</style>
