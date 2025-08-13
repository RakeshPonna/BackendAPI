## Backend API

Node.js + Express + MongoDB service providing authentication and CRUD for agents, customers, technicians, plus image upload/storage utilities.

### Tech stack

- Express, TypeScript
- MongoDB (Mongoose)
- JWT auth (access + refresh tokens)
- Zod validation
- Multer for file uploads
- Helmet, CORS, rate limiting, cookie parser

### Base URL

- Local: `http://localhost:<PORT>/api`
- Health check: `GET /api/health` → `{ "status": "ok" }`

---

## Getting started

### Prerequisites

- Node 18+
- MongoDB instance/URI

### Install

```bash
cd BackendApi
npm install
```

### Environment

Create a `.env` file in `BackendApi/`:

```bash
PORT=4000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/project
ACCESS_TOKEN_SECRET=dev_access_secret_dev_access_secret_1234567890
REFRESH_TOKEN_SECRET=dev_refresh_secret_dev_refresh_secret_1234567890
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_TTL=7d
# Comma-separated list; credentials=true is enabled
CORS_ORIGIN=http://localhost:3000
# If you serve over HTTPS and want Secure cookies set this true
COOKIE_SECURE=false
```

### Run

```bash
npm run build && npm start
# or during development
npm run dev
```

Server listens on `PORT` and mounts routes at `/api`.

---

## Using the included Postman collection

Import `BackendApi/postman_collection.json` into Postman:

- The collection defines a collection variable `accessToken` used in `Authorization: Bearer {{accessToken}}` headers.
- After a successful Login request, the collection’s test script stores `accessToken` automatically. If the Register test script expects `data.token`, change it to `data.accessToken` to match this API’s response shape.
- Refresh token endpoint can work without a body if your Postman cookie jar contains `refresh_token`. Otherwise, send `{ "refreshToken": "<jwt>" }` in the request body.

Quick start in Postman:

- Run Auth → Register (optional) or Auth → Login
- Run Me to verify the token
- Use Agents/Customers/Technicians folders to exercise CRUD and uploads

---

## Auth model

- Access token: short-lived JWT, must be sent as `Authorization: Bearer <token>`.
- Refresh token: long-lived JWT, set as `HttpOnly` cookie `refresh_token`. Endpoint also accepts it in request body if cookies aren’t available.
- Roles: `admin`, `agent`, `customer`, `technician`.
- Protected routes use `requireAuth` and optional `authorizeRoles("admin")`.

### Errors

All errors are JSON:

- 400 validation: `{ message: "Validation error", errors: <zod flatten> }`
- 401 auth: `{ message: "Missing access token" | "Invalid or expired token" }`
- 403 forbidden: `{ message: "Forbidden" }`
- 404 not found: `{ message: "Not Found" | "<Entity> not found" }`
- 409 duplicates: `{ message: "<field> already exists" }`

---

## API reference

Conventions:

- All request/response bodies are JSON unless noted.
- For file uploads, use `multipart/form-data` with specified field names.

### Health

- GET `/api/health`
  - Response: `{ "status": "ok" }`

### Auth

Routes mounted at `/api/auth`.

- POST `/register`

  - Body:
    ```json
    {
      "name": "Jane Doe",
      "email": "jane@example.com",
      "password": "secret12",
      "role": "customer", // optional: admin | agent | customer | technician
      "phone": "+1-555-0100", // optional
      "address": "123 St, City", // optional
      "avatarUrl": "https://..." // optional (URL)
    }
    ```
  - 201 Response:
    ```json
    {
      "accessToken": "<jwt>",
      "user": {
        "id": "...",
        "email": "...",
        "name": "...",
        "role": "customer",
        "createdAt": "...",
        "updatedAt": "..."
      }
    }
    ```
  - Side effects: sets `refresh_token` cookie (HttpOnly, Secure when `COOKIE_SECURE=true`).

- POST `/login`

  - Body: `{ "email": "jane@example.com", "password": "secret12" }`
  - 200 Response: same shape as `/register`. Also sets `refresh_token` cookie.

- POST `/refresh`

  - Body: `{ "refreshToken": "<jwt>" }` optional if cookie `refresh_token` is present.
  - 200 Response: `{ "accessToken": "<jwt>" }` and rotates the `refresh_token` cookie.

- GET `/me`

  - Headers: `Authorization: Bearer <accessToken>`
  - 200 Response: `{ "user": { ...sanitizedUser } }`

- GET `/validate`

  - Headers: `Authorization: Bearer <accessToken>` (optional)
  - 200 Response: `{ "valid": true, "payload": { userId, role, iat, exp } }` or `{ "valid": false }`

- POST `/logout`
  - Clears `refresh_token` cookie.
  - 200 Response: `{ "message": "Logged out" }`

Example login + authorized request:

```bash
curl -sX POST http://localhost:4000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"jane@example.com","password":"secret12"}'

ACCESS="$(jq -r .accessToken <<<"$(curl -sX POST http://localhost:4000/api/auth/login -H 'Content-Type: application/json' -d '{"email":"jane@example.com","password":"secret12"}')")"
curl -s http://localhost:4000/api/customers -H "Authorization: Bearer $ACCESS"
```

### Agents

Routes mounted at `/api/agents`. All routes require access token; write actions require `admin` role.

- GET `/` — list agents

  - 200: `Agent[]` sorted by `createdAt` desc

- GET `/:id` — get agent by id

  - 200: `Agent`

- POST `/` — create agent (admin)

  - Body: JSON agent fields. Uniqueness enforced on `email`, `phone`.
  - 201: created `Agent`
  - 409: `{ message: "Email already exists" | "Phone already exists" }`

- PUT `/:id` — update agent (admin)

  - Body: partial JSON of fields to update
  - 200: updated `Agent`

- DELETE `/:id` — delete agent (admin)

  - 204 No Content

- POST `/:id/motor-photos` — add identity/motor photos

  - Auth required
  - Content-Type: `multipart/form-data`
  - Field: `images` (array)
  - 201: `{ "identityPhotos": ["/uploads/<file1>", ...] }`

- DELETE `/:id/motor-photos` — remove photos
  - Body: `{ "urls": ["/uploads/<file>" , ...] }`
  - 200: `{ "identityPhotos": [ ...remaining ] }`

Agent shape (model excerpt):

```json
{
  "user": "<UserId>",
  "name": "string",
  "phone": "string",
  "email": "string",
  "role": "agent",
  "isAdmin": false,
  "isActive": true,
  "location": { "latitude": 0, "longitude": 0, "address": "" },
  "identityPhotos": { "front": "", "back": "" },
  "agentId": "string",
  "aadharNumber": "string"
}
```

### Customers

Routes mounted at `/api/customers`. All routes require access token; write actions require `admin` role.

- GET `/` — list customers
- GET `/:id` — get customer by id
- POST `/` — create customer (admin)
  - Unique `phone` constraint
  - 201: created `Customer`
- PUT `/:id` — update customer (admin)
- DELETE `/:id` — delete customer (admin)

- POST `/:id/motor-photos` — add motor photos

  - `multipart/form-data`, field `images` (array)
  - 201: `{ "motorPhotos": ["/uploads/<file>", ...] }`

- DELETE `/:id/motor-photos` — remove specific motor photos
  - Body: `{ "urls": ["/uploads/<file>", ...] }`
  - 200: `{ "motorPhotos": [ ...remaining ] }`

Customer shape (model excerpt):

```json
{
  "user": "<UserId>",
  "name": "string",
  "phone": "string",
  "role": "customer",
  "district": "",
  "mandal": "",
  "village": "",
  "pincode": "",
  "motorType": "Submersible",
  "motorPower": "1 HP",
  "boreUsage": "Home",
  "location": { "latitude": 0, "longitude": 0, "address": "" },
  "motorPhotos": ["/uploads/.."],
  "isActive": true
}
```

### Technicians

Routes mounted at `/api/technicians`. All routes require access token; write actions require `admin` role.

- GET `/` — list technicians
- GET `/:id` — get technician by id
- POST `/` — create technician (admin)
  - Unique `email`, `phone`
- PUT `/:id` — update technician (admin)
- DELETE `/:id` — delete technician (admin)

Technician shape (model excerpt):

```json
{
  "user": "<UserId>",
  "name": "string",
  "email": "string",
  "phone": "string",
  "experience": 0,
  "shopDetails": { "name": "", "address": "" },
  "bankDetails": { "accountNumber": "", "IFSCCode": "", "bankName": "" },
  "skills": ["pump repair"],
  "approved": false,
  "isActive": true
}
```

### Image uploads (disk storage)

- POST `/api/upload` — upload a single image to disk
  - Auth: required
  - `multipart/form-data` with field `image`
  - 201 Response: `{ "url": "/uploads/<file>" }`
  - Files are served statically from `GET /uploads/<file>`

### Image service (Mongo Grid-like via collection)

Mounted at `/api/images`. Uses memory storage and persists file binary to Mongo via `Image` model.

- POST `/api/images/upload` — upload a single image

  - `multipart/form-data` fields:
    - `image`: file (required)
    - `ref_id`: string (required) — arbitrary reference to relate images to an entity
  - 200 Response:
    ```json
    {
      "message": "Image uploaded",
      "id": "<ImageId>",
      "filename": "original.ext"
    }
    ```

- POST `/api/images/bulkupload` — upload multiple images

  - `multipart/form-data` fields:
    - `images`: files[] (required)
    - `ref_id`: string (required)
  - 200 Response:
    ```json
    {
      "message": "Images uploaded",
      "images": [{ "id": "...", "filename": "..." }]
    }
    ```

- GET `/api/images/image/:id` — fetch raw image by id
  - 200: binary, `Content-Type` is set to stored mimetype

Note: These `/api/images/*` endpoints are currently public (no auth middleware). If you need to restrict, wrap with `requireAuth`.

---

## Example flows

### Register, then call a protected route

```bash
# Register
curl -i http://localhost:4000/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Jane","email":"jane@example.com","password":"secret12","role":"customer"}'

# Login to get token
ACCESS="$(jq -r .accessToken <<<"$(curl -sX POST http://localhost:4000/api/auth/login -H 'Content-Type: application/json' -d '{"email":"jane@example.com","password":"secret12"}')")"

# Call protected endpoint
curl -H "Authorization: Bearer $ACCESS" http://localhost:4000/api/customers
```

### Upload customer motor photos to disk

```bash
curl -X POST http://localhost:4000/api/customers/<id>/motor-photos \
  -H "Authorization: Bearer $ACCESS" \
  -F 'images=@/path/photo1.jpg' -F 'images=@/path/photo2.jpg'
```

### Remove specific motor photos

```bash
curl -X DELETE http://localhost:4000/api/customers/<id>/motor-photos \
  -H "Authorization: Bearer $ACCESS" \
  -H "Content-Type: application/json" \
  -d '{"urls":["/uploads/file1.jpg","/uploads/file2.jpg"]}'
```

### List resources (match Postman examples)

```bash
curl -H "Authorization: Bearer $ACCESS" http://localhost:4000/api/agents
curl -H "Authorization: Bearer $ACCESS" http://localhost:4000/api/customers
curl -H "Authorization: Bearer $ACCESS" http://localhost:4000/api/technicians
```

### Store images in DB with a `ref_id`

```bash
curl -X POST http://localhost:4000/api/images/upload \
  -F 'ref_id=customer:<id>' \
  -F 'image=@/path/photo.jpg'
```

---

## Rate limiting & CORS

- Global rate limit: 200 requests / 15 minutes per IP.
- CORS: allowed origins from `CORS_ORIGIN` (comma-separated). `credentials: true` is enabled.

## Directory map

```
src/
  config/ (env, db)
  controllers/ (route handlers)
  middleware/ (auth, validation, error handler)
  models/ (mongoose schemas)
  routes/ (Express routers)
  utils/ (jwt, uploads)
  validation/ (zod schemas)
  server.ts (bootstrap)
```

## Notes

- Send Bearer access tokens for all protected endpoints (`/agents`, `/customers`, `/technicians`, `/upload`).
- Write operations under those resources require `admin` role.
- For duplicate key errors (e.g., email/phone), API returns HTTP 409.
