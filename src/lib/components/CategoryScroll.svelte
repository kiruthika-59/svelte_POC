<script>
  let categories = ['Apple', 'Samsung', 'Dell', 'Sony'];
</script>

<div class="cat">
  {#each categories as c}
    <span>{c}</span>
  {/each}
</div>

<style>
.cat {
  position: sticky;
  top: 0;
  display: flex;
  gap: 10px;
  overflow-x: auto;
  background: white;
}
</style>