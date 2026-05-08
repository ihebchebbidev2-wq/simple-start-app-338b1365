# HamaElectroSat — PHP API

Drop the entire `api/` folder onto your shared hosting (e.g. `public_html/api/`).
It connects to the MySQL database configured in `config.php`.

## 1. Install the database

Visit once in your browser:

```
https://YOUR-DOMAIN/api/install.php?confirm=Hama2026
```

This creates all tables (`categories`, `products`, `product_images`, `product_specs`,
`orders`, `order_items`, `contact_messages`, `settings`) and seeds default
categories + shipping settings. Also creates the `uploads/` directory.

## 2. Login (admin)

```
POST /api/auth.php?action=login
{ "password": "Hama2026" }
```

Response: `{ success: true, token: "hama-admin-..." }`

Send the token on every admin request as either header:

```
Authorization: Bearer <token>
X-Auth-Token: <token>
```

## 3. Endpoints

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET    | `/products.php`               | public | list products (filters: `category`, `search`, `limit`, `offset`) |
| GET    | `/products.php?id=` / `?slug=` | public | single product (with images + specs) |
| POST   | `/products.php`               | admin  | create product |
| PUT    | `/products.php?id=`           | admin  | update product |
| DELETE | `/products.php?id=`           | admin  | delete product |
| GET    | `/orders.php`                 | admin  | list orders (filters: `status`, `search`, `from`, `to`) |
| POST   | `/orders.php`                 | public | create order from checkout |
| PUT    | `/orders.php?id=`             | admin  | update status / payment |
| DELETE | `/orders.php?id=`             | admin  | delete order |
| GET    | `/categories.php`             | public | list categories |
| POST/PUT/DELETE | `/categories.php`    | admin  | manage categories |
| GET    | `/settings.php`               | public | read settings |
| PUT    | `/settings.php?key=`          | admin  | update a setting |
| POST   | `/contact.php`                | public | submit message |
| GET/PUT/DELETE | `/contact.php`        | admin  | manage messages |
| POST   | `/upload.php`                 | admin  | upload image — `multipart files[]` OR JSON `{ data: "data:image/...;base64,..." }` |
| GET    | `/dashboard.php`              | admin  | KPIs + recent orders + 30-day revenue |

All money is in TND with 3-decimal precision (millimes).

## 4. Product payload (POST/PUT)

```json
{
  "slug": "iptv-pro-12m",
  "category": "iptv",
  "name":        { "fr": "...", "ar": "...", "en": "..." },
  "shortDesc":   { "fr": "...", "ar": "...", "en": "..." },
  "description": { "fr": "...", "ar": "...", "en": "..." },
  "price": 89.000,
  "oldPrice": 120.000,
  "inStock": true,
  "badge": "bestseller",
  "rating": 4.8,
  "isPublished": true,
  "image": "https://.../main.jpg",
  "gallery": ["https://.../2.jpg", "https://.../3.jpg"],
  "specs": [
    { "key": {"fr":"Durée","ar":"المدة","en":"Duration"},
      "value": {"fr":"12 mois","ar":"12 شهر","en":"12 months"} }
  ]
}
```

The first image (or `image` field) is the main product image; the rest go to the gallery.

## 5. Order payload (POST)

```json
{
  "customer": { "fullName": "...", "email": "...", "phone": "..." },
  "shipping": { "address": "...", "city": "...", "governorate": "...", "postal": "...", "notes": "" },
  "payment": "cod",
  "shippingCost": 8,
  "items": [
    { "productId": "uuid", "productName": "...", "productImage": "https://...",
      "unitPrice": 89.000, "quantity": 1 }
  ]
}
```

Server computes `subtotal` and `total` from items if not provided.

## 6. Image upload

Recommended: send base64 from the React admin (no multipart needed):

```js
await fetch('/api/upload.php', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Auth-Token': token },
  body: JSON.stringify({ data: 'data:image/png;base64,iVBORw0...' }),
});
// → { success: true, files: [{ url, filename, storage_path, ... }] }
```

Saved files live in `api/uploads/` and are served as `https://YOUR-DOMAIN/api/uploads/<filename>`.

## 7. Security notes

- The admin password is hardcoded as `Hama2026` in `config.php`. Change both
  `ADMIN_PASSWORD` and the `ADMIN_TOKEN` salt for production.
- CORS is open (`*`). Restrict `Access-Control-Allow-Origin` to your domain in
  production.
- The `uploads/` folder has PHP execution disabled via `.htaccess`.