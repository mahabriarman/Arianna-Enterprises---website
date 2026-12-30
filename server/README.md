# Arianna Enterprises API

## Local setup

Use Node.js 24, npm and MongoDB. From the repository root run `npm ci`, `npm ci --prefix server` and `npm ci --prefix client`. Copy `server/.env.example` to `server/.env`.

| Variable               | Purpose                                                                 |
| ---------------------- | ----------------------------------------------------------------------- |
| PORT                   | API listener, e.g. 5000                                                 |
| MONGODB_URI            | Application database connection string with a database name             |
| JWT_SECRET             | Random signing secret. Use at least 32 characters in production.        |
| NODE_ENV               | development, test or production                                         |
| CLIENT_ORIGINS         | Comma-separated exact frontend origins required in production           |
| ORDER_TEST_MONGODB_URI | Dedicated local test replica set URI used by checkout integration tests |

Checkout and cancellation use transactions. Use Atlas or a replica set. For local development create an empty data directory, then run the following commands in separate terminals. Use an unused port and directory.

```sh
mongod --dbpath ./mongo-data --bind_ip 127.0.0.1 --port 27018 --replSet rs0
mongosh "mongodb://127.0.0.1:27018/?directConnection=true" --eval 'rs.initiate({_id:"rs0",members:[{_id:0,host:"127.0.0.1:27018"}]})'
```

After the member becomes primary, set `MONGODB_URI=mongodb://127.0.0.1:27018/arianna_dev?replicaSet=rs0`. Start with `npm run dev --prefix server` or `npm start --prefix server`. Check `GET /api/v1/health`.

## Modules and API

Models, controllers, routes and feature tests live in `src/modules`. Shared configuration, middleware and response utilities live in `src/config`, `src/middleware` and `src/utils`. Use the following resources under `/api/v1`. Authenticated requests carry an `Authorization: Bearer <token>` header.

| Resource                                | Methods and access                                                                                                                                                                               |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| /auth/register, /auth/login             | POST credentials. Registration creates customers.                                                                                                                                                |
| /auth/me, /auth/logout                  | Authenticated GET current user or POST logout                                                                                                                                                    |
| /products, /products/:id                | GET active catalogue or product. Admins can see inactive products and POST, PUT or DELETE products. Stock updates require the original quantity in X-Expected-Stock. A stale update returns 409. |
| /users/profile, /users/addresses        | Authenticated GET/PUT profile and GET/POST addresses. PUT/DELETE a saved address by ID.                                                                                                          |
| /cart, /cart/items, /cart/items/:itemId | Customers GET/DELETE cart, POST a variant and quantity, PUT quantity or DELETE a line.                                                                                                           |
| /orders                                 | Customers POST addressId and checkoutToken from the reviewed cart with a UUID v4 Idempotency-Key header. Retry the same request with the same key.                                               |
| /orders/my-orders, /orders/:id          | Customers GET their own order history and detail. New orders preserve name, image URL, price and address at purchase.                                                                            |
| /admin/orders, /admin/orders/:id        | Admin GET list and detail. PATCH /admin/orders/:id/status with status and X-Expected-Order-Status from the reviewed order.                                                                       |
| /bulk-orders, /admin/bulk-orders        | Customer POST a named or catalogue product enquiry. Admin GET enquiries.                                                                                                                         |

Successful responses include `success`, `message` and endpoint-specific `data`. Errors carry a message and code. Product stock is shared across variants. A stale checkout requires reviewing the cart again.

## Tests

Set the test shell environment to `NODE_ENV=test`, a test-only `JWT_SECRET`, a valid `PORT`, a local `MONGODB_URI` and an `ORDER_TEST_MONGODB_URI` such as `mongodb://127.0.0.1:27018/?replicaSet=rs0` pointing at a dedicated test instance. The suite creates and drops a uniquely named test database. Run `npm test --prefix server` or `npm run quality:check` from the repository root. Without the test replica URI the transactional tests skip.
