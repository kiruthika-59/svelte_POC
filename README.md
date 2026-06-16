
#  E-Commerce App

A modern and responsive **E-Commerce Web Application** built using **Svelte 5**, **SvelteKit**, and **TypeScript**, designed to simulate a real-world online shopping experience.

The application provides a complete shopping workflow including **product discovery, wishlist management, cart operations, authentication, checkout flow, customer reviews, and order management**, all implemented with reusable components and dynamic routing.

---

##  Project Overview

This project focuses on delivering a scalable and user-friendly shopping experience through:

- Dynamic product browsing
- Authentication-aware user actions
- Wishlist and cart management
- Checkout & order placement
- Customer reviews and ratings
- Responsive UI design
- Reusable component architecture

The application follows a **component-driven architecture**, **dynamic route handling**, and **responsive UI principles** to create a seamless commerce experience.

---

##  Features

###  Home Experience

- Dynamic banner carousel
- Auto-scrolling product categories
- Featured products showcase
- Category-based navigation

###  Product Experience

- Dynamic product detail pages
- Product image zoom interaction
- Specifications & description tabs
- Similar product recommendations
- Category-based product navigation

###  Shopping Workflow

#### Cart Management

- Add to cart functionality
- Dynamic quantity updates
- Real-time total calculation
- Cart summary generation

#### Wishlist Experience

- Save products for later purchase
- Remove wishlist items
- Move products directly to cart
- User-specific wishlist persistence

#### Checkout & Orders

- Buy now functionality
- Delivery address management
- Phone number validation
- Order placement workflow
- Order success handling
- Automatic cart cleanup after purchase

###  Authentication & User Management

- User Signup
- User Login
- Session-aware workflows
- Protected shopping actions-if the user is not logged in they can't wishlist/cart any product.

#### Signup Validation

- Required field validation
- Email,Phone number,Password validation

###  Customer Interaction

- Product reviews
- Star-based ratings
- Average rating calculation
- Rating distribution visualization
- Customer feedback display

###  Search & Navigation

- Product search
- Dynamic route navigation
- Category-based filtering

###  UI/UX Enhancements

- Responsive design
- Reusable UI components
- Toast notifications
- Smooth animations
- Mobile-friendly shopping experience

---

##  Tech Stack

| Technology | Purpose |
|------------|---------|
| Svelte 5 | Frontend Framework |
| SvelteKit | Application Framework & Routing |
| TypeScript | Type Safety |
| CSS | Styling |
| Svelte Runes (`$state`, `$derived`) | State Management |
| REST API | Data Handling |

---

##  Project Structure

```txt
src
├── lib
│   ├── assets
│   │   └── favicon.svg
│   │
│   ├── components
│   │   ├── Button.svelte
│   │   ├── LoginPopup.svelte
│   │   ├── Banner.svelte
│   │   ├── CategoryScroll.svelte
│   │   ├── Footer.svelte
│   │   └── Navbar.svelte
│   ├── auth.ts
│   └── db.ts
│
├── routes
│   ├── api
│   │   ├── cart
│   │   │   └── +server.ts
│   │   ├── login
│   │   │   └── +server.ts
│   │   ├── order
│   │   │   └── +server.ts
│   │   ├── products
│   │   │   └── +server.ts
│   │   ├── review
│   │   │   └── +server.ts
│   │   ├── signup
│   │   │   └── +server.ts
│   │   ├── users
│   │   │   └── +server.ts
│   │   └── wishlist
│   │       └── +server.ts
│   │
│   ├── cart
│   │   ├── +page.svelte
│   │   └── +page.ts
│   ├── cart-summary
│   │   ├── +page.svelte
│   │   └── +page.ts
│   ├── home
│   │   ├── +page.svelte
│   │   └── +page.ts
│   ├── order-success
│   │   ├── +page.svelte
│   │   └── +page.ts
│   ├── products
│   │   └── [category]
│   │       └── [product]
│   │           └── +page.svelte
│   │
│   ├── profile
│   │   ├── +page.svelte
│   │   └── +page.ts
│   ├── review
│   │   ├── +page.svelte
│   ├── search
│   │   ├── +page.svelte
│   │   └── +page.ts
│   ├── signup
│   │   ├── +page.svelte
│   │   └── +page.ts
│   ├── wishlist
│   │   ├── +page.svelte
│   │   └── +page.ts
│   ├── +page.svelte
│   └── +layout.svelte
└── utils
    ├── helperFunc.ts
    └── index.ts


````

---

##  Architecture Highlights

### Component-Based Architecture

The application uses reusable UI components to improve maintainability, scalability, and code reusability.

### Dynamic Routing

Implemented using **SvelteKit file-based routing** to enable category-based and dynamic product navigation.

### Authentication-Aware Actions

Protected workflows ensure authenticated access for:

* Cart operations
* Wishlist management
* Product purchase
* Review submission
* Order placement

### State Management

Used **Svelte 5 runes mode** for reactive and optimized UI updates.

```ts
$state()
$derived()
```

---

##  Wishlist Management

The application includes a dedicated wishlist system that enables users to save products for future purchases.

### Wishlist Features

* Add and remove wishlist items
* User-specific persistence
* Real-time wishlist synchronization
* Discount-aware pricing display

---

##  Checkout & Order Workflow

The application supports a complete purchase experience.

### Workflow

1. Browse products
2. Add to cart or click **Buy Now**
3. Review cart summary
4. Update delivery details
5. Place order
6. Redirect to success page

### Smart Purchase Features

* Single product purchase
* Multi-cart checkout
* Automatic cart cleanup
* Dynamic pricing calculation
* Quantity management

---

##  Screenshots

### Home Page
<img width="1877" height="994" alt="homePage" src="https://github.com/user-attachments/assets/248cf6b0-9ed6-4416-8b8e-52b0ecc1fea4" />

<img width="1846" height="988" alt="ExploreProduct" src="https://github.com/user-attachments/assets/e99cfe79-ff11-4b24-b4a0-e4a9d6f8c236" />

### Signup Page

<img width="1845" height="991" alt="login" src="https://github.com/user-attachments/assets/64f9f4b0-91c3-43be-a2bf-c3809447c263" />

### Dynamic Product Category(Filter | Sorting)

<img width="1879" height="1005" alt="product" src="https://github.com/user-attachments/assets/e2be7251-9e61-4756-a8b9-692923c3e7d3" />

### View Product

<img width="1884" height="1000" alt="product-detail" src="https://github.com/user-attachments/assets/09c5254e-0c8d-4054-9836-827b025dfe30" />

### Review Section

<img width="1852" height="929" alt="review" src="https://github.com/user-attachments/assets/dcc115a7-5523-4de4-be43-52d12e15f1c7" />

### Cart Summary

<img width="1867" height="993" alt="cart" src="https://github.com/user-attachments/assets/b870c893-8691-4bf4-840b-ad9bcd88eb75" />

### Wishlist

<img width="1888" height="998" alt="wishlist" src="https://github.com/user-attachments/assets/6e035f58-16c9-42d5-8644-f9f7d79bccda" />

### Order Summary n Success Page

<img width="1908" height="907" alt="order_summary" src="https://github.com/user-attachments/assets/fbb21dce-e52a-4b9f-8d9d-a51367c4fac8" />

<img width="1901" height="937" alt="success" src="https://github.com/user-attachments/assets/11c6c8db-5433-4d50-bdf6-95fda6ac6290" />

---

##  Future Enhancements

* Payment gateway integration
* Order tracking system
* Admin dashboard
* Dark mode

---
