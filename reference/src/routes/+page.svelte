<script>
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { session } from '$lib/client/session.svelte.ts';

  let nameInput = $state(session.nickname ?? '');
  let err = $state('');

  onMount(() => {
    // In Vite dev mode, skip the lobby flow entirely.
    if (import.meta.env.DEV) goto('/game');
  });

  function proceed() {
    const trimmed = (nameInput ?? '').trim().slice(0, 16);
    if (!trimmed) {
      err = 'Pick a nickname first';
      return;
    }
    session.setName(trimmed);
    goto('/lobby');
  }
</script>

<main class="hero">
  <div class="bg-glow"></div>
  <section class="hero-content panel">
    <header class="logo">
      <div class="brand">
        <span class="brand-mark glow-text">llmao</span>
        <span class="brand-sep">/</span>
        <span class="brand-sub">Low-Latency Massive Arena Online</span>
      </div>
      <div class="meta-row">
        <span class="hud-tag">SvelteKit shell</span>
        <span class="hud-tag">PixiJS renderer</span>
        <span class="hud-tag">5v5</span>
        <span class="hud-tag">Season 3 tempo</span>
      </div>
    </header>

    <h1>Five-on-five. Slow &amp; sharp.</h1>
    <p class="lede">
      The classic lane-and-jungle MOBA — rethemed from scratch. Five handcrafted
      champions, seven classic item archetypes, three-lane map with camps and
      pits. Bring a friend, share a room code, and own the Rift Colossus.
    </p>

    <div class="enter">
      <label class="nick">
        <span class="text-dim">Pick a nickname</span>
        <input
          type="text"
          placeholder="Anon"
          bind:value={nameInput}
          maxlength="16"
          onkeydown={(e) => e.key === 'Enter' && proceed()}
        />
      </label>
      <button class="btn proceed" onclick={proceed}>Enter the lobby →</button>
      {#if err}
        <p class="err">{err}</p>
      {/if}
    </div>

    <footer>
      <p class="text-dim">
        No login. No tracking. Pick a nickname and you're in. The nickname lives
        only in your browser's localStorage so reloading keeps your seat.
      </p>
    </footer>
  </section>
</main>

<style>
  .hero {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 2rem;
    position: relative;
    overflow: hidden;
  }
  .bg-glow {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(circle at 25% 20%, rgba(74, 217, 255, 0.18), transparent 40%),
      radial-gradient(circle at 80% 70%, rgba(163, 107, 255, 0.18), transparent 40%);
    animation: pulse 8s ease-in-out infinite alternate;
    z-index: 0;
  }
  @keyframes pulse {
    from { transform: scale(1); }
    to { transform: scale(1.05); }
  }
  .hero-content {
    position: relative;
    z-index: 1;
    max-width: 720px;
    width: 100%;
    padding: 2.4rem 2.8rem;
    display: grid;
    gap: 1.4rem;
  }
  .logo { display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; }
  .brand { display: flex; align-items: baseline; gap: 0.5rem; }
  .brand-mark {
    font-family: 'Inter', sans-serif;
    font-weight: 900;
    font-size: 2.2rem;
    letter-spacing: -0.02em;
  }
  .brand-sep { font-weight: 300; color: rgba(255,255,255,0.2); font-size: 1.2rem; }
  .brand-sub { color: var(--fg-dim); font-size: 0.95rem; }
  .meta-row { display: flex; gap: 0.4rem; flex-wrap: wrap; }
  h1 {
    font-size: clamp(2rem, 5vw, 3.4rem);
    line-height: 1.05;
    margin: 0;
    font-weight: 800;
    letter-spacing: -0.02em;
  }
  .lede { color: var(--fg-dim); max-width: 60ch; line-height: 1.55; font-size: 1.05rem; }
  .enter { display: grid; gap: 0.8rem; margin-top: 0.5rem; }
  .nick { display: grid; gap: 0.4rem; }
  .nick input {
    background: rgba(0,0,0,0.4);
    border: 1px solid rgba(255,255,255,0.18);
    border-radius: 8px;
    padding: 0.7rem 0.9rem;
    color: var(--fg);
    font-size: 1.05rem;
    transition: border-color 0.12s ease;
  }
  .nick input:focus { border-color: var(--accent); outline: 0; }
  .proceed { justify-self: start; padding: 0.7rem 1.2rem; font-size: 1rem; }
  .err { color: var(--bad); margin: 0; font-size: 0.9rem; }
  footer { border-top: 1px solid rgba(255,255,255,0.08); padding-top: 0.8rem; font-size: 0.85rem; }
</style>
