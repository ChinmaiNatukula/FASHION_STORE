
# Fashion Store

A single-page e-commerce web app for women’s fashion, built with React and Vite. It has two roles: customer and admin.

## Features
**Customer**
- Register and log in
- Browse by category, search and voice search
- Product details with sizes, colour change and sharing
- Favourites, cart and Buy Now
- Checkout with coupons `FASHION20` (20% off) and `FIRST500` (₹500 off)
- Simulated payment: UPI, card, net banking or cash on delivery
- Track and cancel orders, edit profile
- Delivery location by GPS or PIN code
- “Stella”, a rule-based chat assistant
- Dark mode and style token plans (demo)

**Admin**
- Sales and stock analytics
- Add, edit and delete products
- Update order status

## Tech stack
- React 18 and Vite 6
- Axios (location and PIN code API calls)
- MediaPipe Tasks Vision (garment recolouring)
- Lucide React (icons)
- CSS

## Run locally
Requires Node.js 18, 20 or 22+.

```bash
npm install
npm run dev
```
Open http://localhost:5173

## Demo logins
| Role | Email | Password |
|---|---|---|
| Customer | priya@fashionstore.com | user123 |
| Admin | admin@fashionstore.com | admin123 |

## Folder structure
```
src/
  App.jsx        main state and screen selection
  main.jsx       entry point
  components/    screens and UI parts
  data/          sample data
  hooks/         delivery location
  utils/         garment recolouring
  styles.css     styling
```

## Limitations
- No backend or database: data resets on refresh (delivery location is saved in the browser).
- Login and payment are for demonstration only and are not secure.

## Future improvements
Backend with a database, secure authentication, a real payment gateway and React Router.
