# Arianna Enterprises Backend

Backend API for the Arianna Enterprises application, built using Node.js, Express.js, and MongoDB with Mongoose.

## 1. Getting Started

### Requirements

- Node.js (version 24 or higher)
- npm
- MongoDB Atlas account or a local MongoDB instance

### Installation

From the project root, install backend dependencies:

```bash
npm install --prefix server
```

### Environment Configuration

Create a `.env` file inside the `server` directory.

Add the following variables:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
```

Never commit your `.env` file or expose database credentials.

### Run the Backend

Development mode:

```bash
npm run dev --prefix server
```

Production mode:

```bash
npm start --prefix server
```

The API runs at:

`http://localhost:5000`

## 2. API Health Check

Endpoint:

`GET /api/v1/health`

This endpoint checks whether the API is running.

Example successful response:

```json
{
  "success": true,
  "message": "Arianna Enterprises API is running",
  "data": null,
  "pagination": null
}
```

## 3. Database Models

Database models are available inside `src/models/`.

### User

File: `src/models/User.js`

Fields:

- `name` - Required user name.
- `email` - Required, unique email address.
- `password` - Required password hash, minimum 8 characters.
- `phone` - Optional contact number.
- `role` - `customer` or `admin`. Defaults to `customer`.
- `createdAt` and `updatedAt` - Automatically managed timestamps.

Passwords must be hashed before saving. Plain-text passwords must never be stored.

### Product

File: `src/models/Product.js`

Fields:

- `name` - Required product name.
- `description` - Required product description.
- `category` - Required product category.
- `price` - Required, non-negative price.
- `sizes` - Required array of available sizes.
- `colours` - Required array of available colours.
- `stock` - Available quantity, non-negative.
- `imageUrl` - Required product image URL.
- `isActive` - Defaults to `true`.
- `createdAt` and `updatedAt` - Automatically managed timestamps.

### Cart

File: `src/models/Cart.js`

Fields:

- `user` - Required reference to User. One cart per user.
- `items` - Array of cart items containing:
  - `product` - Reference to Product.
  - `quantity` - Required, minimum 1.
  - `size` - Required selected size.
  - `colour` - Required selected colour.
- `createdAt` and `updatedAt` - Automatically managed timestamps.

### Order

File: `src/models/Order.js`

Fields:

- `user` - Required reference to User.
- `products` - Required array of purchased products containing:
  - `product` - Reference to Product.
  - `quantity` - Required, minimum 1.
  - `size` - Required selected size.
  - `colour` - Required selected colour.
  - `price` - Price recorded at purchase time.
- `totalAmount` - Required, non-negative order amount.
- `deliveryAddress` - Required delivery address.
- `status` - Defaults to `Pending`.

Allowed order statuses:

- `Pending`
- `Confirmed`
- `Processing`
- `Shipped`
- `Delivered`
- `Cancelled`

- `createdAt` and `updatedAt` - Automatically managed timestamps.

### BulkOrderRequest

File: `src/models/BulkOrderRequest.js`

Fields:

- `name` - Required customer name.
- `email` - Required contact email.
- `phone` - Required contact number.
- `companyName` - Optional company name.
- `productDetails` - Required bulk product details.
- `quantity` - Required, minimum 1.
- `status` - Defaults to `Pending`.

Allowed bulk request statuses:

- `Pending`
- `Reviewed`
- `Approved`
- `Rejected`

- `createdAt` and `updatedAt` - Automatically managed timestamps.

## 4. Model Relationships

The models use MongoDB ObjectId references.

```text
User
 ├── Cart (one cart per user)
 │    └── Cart Items
 │         └── Product
 │
 └── Orders (one user can have multiple orders)
      └── Order Products
           └── Product

BulkOrderRequest
 └── Independent customer inquiry
```

Cart and Order reference Product documents instead of duplicating complete product records.

Order items preserve the product price at purchase time.

## 5. Standard API Request and Response Contracts

All API endpoints should follow consistent request and response structures.

### Example Request

`POST /api/v1/example`

Content-Type:

`application/json`

```json
{
  "name": "Test Product",
  "price": 500
}
```

### Successful Response

Use the `ApiResponse` utility.

```json
{
  "success": true,
  "message": "Resource fetched successfully",
  "data": {},
  "pagination": null
}
```

### Error Response

Errors should be handled using the global error handler.

Example validation error response:

````json
{
  "success": false,
  "message": "Validation failed",
  "code": "VALIDATION_ERROR",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}```

### Pagination

When an endpoint supports pagination, the response should include pagination information in the `pagination` field.

Example:

```json
{
  "success": true,
  "message": "Products fetched successfully",
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25
  }
}
````

## 6. Standard API Utilities

Reusable utilities are available inside `src/utils/`.

### ApiError

File: `src/utils/apiError.js`

Creates standardized application errors.

Example:

```js
throw new ApiError({
  message: 'User not found',
  statusCode: 404,
  code: 'USER_NOT_FOUND',
})
```

Optional `errors` can contain additional validation details.

### ApiResponse

File: `src/utils/apiResponse.js`

Creates a standardized successful API response.

Example:

```js
const response = new ApiResponse(200, 'User fetched successfully', user)

res.status(200).json(response)
```

The response contains:

- `success`
- `message`
- `data`
- `pagination`

### asyncHandler

File: `src/utils/asyncHandler.js`

Wraps asynchronous route handlers and forwards rejected promises to the global error handler.

### validateObjectId

File: `src/utils/validateObjectId.js`

Checks whether a value is a valid MongoDB ObjectId.

### Constants

File: `src/utils/constants.js`

Contains shared HTTP status codes and API messages.

## 7. Middleware

Reusable middleware is available inside `src/middleware/`.

- `notFound.js` handles requests to unknown routes.
- `errorHandler.js` handles application errors and unexpected errors centrally.
- `validation.js` provides reusable request-validation middleware.

## 8. Global Error Handling

The global error handler handles:

- Application errors created using `ApiError`.
- Invalid JSON request bodies.
- Mongoose validation errors.
- Mongoose CastErrors.
- Unexpected server errors.

Stack traces are included only in development mode.

## 9. Middleware Order

The Express application uses middleware in this order:

1. CORS
2. JSON body parser
3. API routes
4. 404 handler
5. Global error handler

Keep the 404 handler before the global error handler.

## 10. Testing

Run backend tests:

```bash
npm test --prefix server
```

Run the complete project quality check from the root directory:

```bash
npm run quality:check
```

Tests use Node.js built-in test runner.

## 11. Development Guidelines

- Reuse shared API utilities in feature modules.
- Avoid duplicating error-handling or response logic.
- Use appropriate HTTP status codes.
- Never expose sensitive configuration or stack traces in production.
- Keep business-specific logic inside feature modules.
- Validate incoming request data before database operations.
- Never store plain-text passwords.
