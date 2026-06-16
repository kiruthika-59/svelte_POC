````md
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
- Protected shopping actions

#### Signup Validation

- Required field validation
- Email validation
- Phone number validation
- Password strength validation

#### Password Rules

- Minimum 8 characters
- One uppercase letter
- One lowercase letter
- One numeric value
- One special character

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
│   │   └── images
│   │
│   └── components
│       ├── Button.svelte
│       ├── LoginPopup.svelte
│       └── Reusable UI Components
│
├── routes
│   ├── api
│   │   ├── cart
│   │   ├── login
│   │   ├── order
│   │   ├── products
│   │   ├── review
│   │   ├── signup
│   │   ├── users
│   │   └── wishlist
│   │
│   ├── cart
│   ├── cart-summary
│   ├── home
│   ├── order-success
│   ├── products
│   │   └── [category]
│   │       └── [product]
│   │
│   ├── profile
│   ├── review
│   ├── search
│   ├── signup
│   └── wishlist
│
└── utils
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

```md
![Home](./screenshots/home.png)
```

### Product Details

```md
![Product Details](./screenshots/product-details.png)
```

### Cart Summary

```md
![Cart Summary](./screenshots/cart-summary.png)
```

### Wishlist

```md
![Wishlist](./screenshots/wishlist.png)
```

### Signup Page

```md
![Signup](./screenshots/signup.png)
```

---

##  Future Enhancements

* Payment gateway integration
* Order tracking system
* Admin dashboard
* Dark mode

---