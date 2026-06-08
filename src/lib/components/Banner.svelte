<script>
  let images = ['Sale 1', 'Sale 2', 'Sale 3'];
  let index = $state(0);

  setInterval(() => {
    index = (index + 1) % images.length;
  }, 2000);
</script>

<h3>{images[index]}</h3>