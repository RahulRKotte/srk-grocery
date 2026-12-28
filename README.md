# SRK Grocery

Telugu-first wholesale grocery ordering application with a customer catalogue, cart, repeat orders, voice search, admin order management, product management, secure image uploads, and printable PDF bills.

## Architecture

- React and Vinext provide the pages and user interface.
- `frontend/components/**` contains the customer and administrator React interface.
- `app/api/**` contains the thin backend HTTP route adapters.
- `backend/**` contains database access, authentication, and external services.
- Cloudflare Workers runs the server-rendered application and backend APIs.
- Cloudflare D1 stores products, orders, order items, and administrator accounts.
- Cloudinary stores and optimizes product photographs.

The frontend and backend are maintained in one full-stack repository and deployed together. Backend modules import `server-only`, and secrets and database access never enter the browser bundle.

## Backend routes

- `app/api/products` supplies the public product catalogue.
- `app/api/orders` creates orders and provides protected order management.
- `app/api/whatsapp` opens the owner’s WhatsApp chat for a bill.
- `app/api/admin/login` and `app/api/admin/logout` manage owner sessions.
- `app/api/admin/products` provides protected product management.
- `app/api/admin/images/signature` authorizes direct image uploads.
- `app/api/admin/account` stores the owner login in D1 using PBKDF2.

## Local setup

1. Install dependencies with `npm install`.
2. For Cloudflare deployments, Wrangler uses the `srk-grocery` D1 database in the authenticated account. Local development uses a local D1 database.
3. Add a `.dev.vars` file for local-only secrets:

```text
ADMIN_SESSION_SECRET=
ADMIN_USERNAME=
ADMIN_PASSWORD_HASH=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
OWNER_WHATSAPP=
```

The username and SHA-256 password hash are bootstrap credentials only. After the D1 administrator account is created, login validation uses the salted PBKDF2 record in D1.

4. Apply migrations:

```text
npx wrangler d1 migrations apply DB --local
```

5. Start development:

```text
npm run dev
```

## Cloudflare Worker secret

Set `OWNER_WHATSAPP` on the `srk-grocery` Worker with the country code and digits, without spaces. Wrangler prompts for the value.

```text
npx wrangler secret put OWNER_WHATSAPP
```

The Worker reads the secret at runtime. The browser receives the WhatsApp destination when it follows the redirect.

## Validation

```text
npm run build
npx tsc --noEmit
```
