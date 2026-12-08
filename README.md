# OVRTHNK

A full-stack minimalist fashion storefront for all genders.

## Run locally

```powershell
npm run start
```

Open http://localhost:3000. Product data, subscribers, and orders persist in `data/store.json`.

## Included

- Product catalog API with stock availability
- Newsletter signup storage
- Delivery checkout with pincode validation
- Demo UPI/card and cash-on-delivery options
- Server-side price calculation and inventory protection
- Persistent order references and confirmation state

For a real payment flow, replace the demo UPI/card path with a gateway such as Razorpay or Stripe using server-side API credentials and verified payment webhooks.
