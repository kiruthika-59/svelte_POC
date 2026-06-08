<footer>
  <div class="footer-container">

    <div class="section">
      <h3>ShopEase</h3>
      <p>Your one-stop shop for all electronics.</p>
    </div>

    <div class="section">
      <h4>Quick Links</h4>
      <p><a href="/home">Home</a></p>
      <p><a href="/cart">Cart</a></p>
      <p><a href="/wishlist">Wishlist</a></p>
    </div>

    <div class="section">
      <h4>Support</h4>
      <p>Contact Us</p>
      <p>FAQs</p>
      <p>Privacy Policy</p>
    </div>

    <div class="section">
      <h4>Follow Us</h4>
      <p>Instagram</p>
      <p>Twitter</p>
      <p>LinkedIn</p>
    </div>

  </div>

  <div class="bottom">
    © 2026 ShopEase. All rights reserved.
  </div>
</footer>

<style>

a {
  position: relative;
  color: rgb(66, 113, 214);
}

a::after {
  content: '';
  position: absolute;
  width: 0%;
  height: 2px;
  left: 0;
  bottom: -2px;
  background: rgb(60, 30, 88);
  transition: width 0.3s;
}

a:hover::after {
  width: 100%;
}
footer {
  background: #1f2534;
  color: white;
  margin-top: 40px;
}

.section p {
    color: white;
    margin: 6px 0;
}
.footer-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));

  gap: 20px;
  padding: 30px;
}

.section h3,
.section h4 {
  margin-bottom: 10px;
}

.section p {
  margin: 6px 0;
  font-size: 14px;
  color: #d1d5db;
  cursor: pointer;
}

.section p:hover {
  color: #f59e0b;
}

.bottom {
  text-align: center;
  padding: 15px;
  border-top: 1px solid #374151;
  font-size: 13px;
  color: #9ca3af;
}

@media (max-width: 600px) {
  .footer-container {
    padding: 20px;
  }
}
</style>