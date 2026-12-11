# Fashion Store — Complete React Application

Everything is packaged into a single ready-to-run React + Vite project folder.

## Features Included
1. **Animated Dual-Role Login & Account Creation (`AuthPage.jsx`)**:
   - Unified login screen with role toggle (**Customer Login** vs **Admin Portal**).
   - New customers register via **Create Account** before signing in (or use the Quick Fill Demo User helper).
2. **Scrollable Navbar (`Navbar.jsx`)**:
   - Profile initial circle, inline **Edit Name**, and **Logout** button.
   - **Dark Mode / Light Mode** switcher.
   - Search bar with **Voice Search** microphone (`SpeechRecognition` / `webkitSpeechRecognition`).
   - **Premium Plans & Tokens** modal showing Daily, Monthly, and Yearly plans, free options, and token balance.
   - Quick badges for **Favorites**, **Cart**, and **My Orders**.
3. **Auto-Advancing Image Slider (`HeroSlider.jsx`)**:
   - Smooth horizontal image slides with photographs for Sarees, Lehengas, Kurtis, Half Sarees, and Western wear.
4. **Category Storefront & Product Details (`CategoryBar.jsx`, `ProductCard.jsx`, `ProductModal.jsx`)**:
   - Categories: All, Sarees, Kurtis, Lehengas, Half Sarees, Jeans, Tops, Nightwear, Shorts.
   - Displays product photo, discount badge, rating & review count, available sizes, stock status, delivery days, **Add to Cart**, **Buy Now**, and **Favorites**.
5. **Checkout & Live Order Tracking (`CartDrawer.jsx`, `CheckoutModal.jsx`, `OrderTrackerModal.jsx`)**:
   - Coupon codes (`FASHION20` for 20% off, `FIRST500` for ₹500 off).
   - Payment modes: UPI (PhonePe / GPay), Credit / Debit Card, Net Banking / Paytm, Cash on Delivery (COD).
   - Shipping address form (Full Name, Phone, Email, Street Line 1, Street Line 2 / Landmark, Hometown / City, State, PIN Code).
   - Order confirmation screen with **Track Order Live** modal.
6. **Admin Dashboard (`AdminDashboard.jsx`)**:
   - Sales & stock analytics (Revenue, Weekly/Monthly units sold, Out-of-stock & low-stock alerts).
   - Customer order management with status updates.
   - Full **CRUD** (Create, Read, Update, Delete) product catalog manager.

## How to Run Locally
```bash
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.
