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

## 3. Standard API Utilities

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

Example:

```js
router.get(
  '/example',
  asyncHandler(async (req, res) => {
    const data = await someAsyncOperation()
    res.json(data)
  }),
)
```

### validateObjectId

File: `src/utils/validateObjectId.js`

Checks whether a value is a valid MongoDB ObjectId.

Example:

```js
if (!validateObjectId(id)) {
  throw new ApiError({
    message: 'Invalid ID',
    statusCode: 400,
    code: 'INVALID_ID',
  })
}
```

### Constants

File: `src/utils/constants.js`

Contains shared HTTP status codes and API messages. Use these constants instead of duplicating common values.

## 4. Middleware

Reusable middleware is available inside `src/middleware/`.

- `notFound.js` handles requests to unknown routes.
- `errorHandler.js` handles application errors and unexpected errors centrally.
- `validation.js` provides reusable request-validation middleware.

### Request Validation Example

```js
const validateUser = validate((req) => {
  const errors = []

  if (!req.body.name) {
    errors.push({
      field: 'name',
      message: 'Name is required',
    })
  }

  return errors
})
```

Use the validation middleware on routes:

```js
router.post('/users', validateUser, userController)
```

## 5. Global Error Handling

The global error handler handles:

- Application errors created using `ApiError`
- Invalid JSON request bodies
- Mongoose validation errors
- Mongoose CastErrors
- Unexpected server errors

Stack traces are included only in development mode. Internal error details are not exposed in production responses.

## 6. Middleware Order

The Express application uses middleware in this order:

1. CORS
2. JSON body parser
3. API routes
4. 404 handler
5. Global error handler

Keep the 404 handler before the global error handler.

## 7. Testing

Run backend tests:

```bash
npm test --prefix server
```

Run the complete project quality check from the root directory:

```bash
npm run quality:check
```

Tests use Node.js built-in test runner.

## 8. Development Guidelines

- Reuse shared API utilities in feature modules.
- Avoid duplicating error-handling or response logic.
- Use appropriate HTTP status codes.
- Never expose sensitive configuration or stack traces in production.
- Keep business-specific logic inside feature modules.
