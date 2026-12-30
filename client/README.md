# Arianna Enterprises storefront

Use Node.js 24 and npm. From the repository root, run `npm ci`, `npm ci --prefix client` and `npm ci --prefix server`. Copy `client/.env.example` to `client/.env`. Set `VITE_API_BASE_URL` to the API base, including `/api/v1` (default `http://localhost:5000/api/v1`). Start the backend using the [server setup](../server/README.md).

Run `npm run dev --prefix client` and open the local URL printed by Vite. Run `npm run build --prefix client` for production. Configure the web host to serve `index.html` for client-side routes.

## Application layout

`src/features` contains auth, products, cart, profile, orders, bulk orders and dashboard modules. Shared UI and layouts live in `src/components`. Route definitions in `src/routes` feed the application router in `src/app`. Feature services use the shared HTTP client in `src/lib`.

Guests can browse the catalogue. Customers manage addresses, review their cart, place retail orders and submit bulk enquiries. Administrators manage the catalogue and process orders and enquiries through `/admin`.

## Verification

Run `npm run lint:client`, `npm run test:client` and `npm run build:client` from the repository root. The full-stack gate is `npm run quality:check`. Configure the isolated test database described in the server guide to include checkout integration tests.
