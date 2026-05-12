# IP (Intake Portal) - API Documentation

Comprehensive API documentation for the Dengue & Air Quality Intake Portal backend server.

---

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Base URL](#base-url)
4. [Endpoints](#endpoints)
   - [Auth Endpoints](#auth-endpoints)
   - [Locations Endpoints](#locations-endpoints)
   - [Home Endpoints](#home-endpoints)
   - [Profile Endpoints](#profile-endpoints)
   - [Dengue Endpoints](#dengue-endpoints)
   - [Recommendations Endpoints](#recommendations-endpoints)
5. [Data Models](#data-models)
6. [Error Handling](#error-handling)

---

## Overview

The IP backend API provides endpoints for managing user authentication, dengue case tracking, and air quality recommendations. The system integrates with the IQAir API for environmental data and provides AI-generated recommendations based on dengue cases and air quality metrics.

**Key Features:**
- User registration and authentication (email/password and Google OAuth)
- Dengue case tracking per location
- Air quality monitoring and recommendations
- Risk level assessments for dengue outbreaks
- User profile management with location settings

---

## Authentication

### Token-Based Authentication

All protected endpoints require a valid JWT access token passed in the request header:

```
Authorization: Bearer <access_token>
```

### Google OAuth Authentication

For Google Login, the ID token is passed in the header:

```
access_token_google: <google_id_token>
```

### Token Claims

The JWT token contains the following user information:
- `id` - User ID
- `firstName` - User first name
- `lastName` - User last name
- `email` - User email
- `role` - User role (default: "User")
- `LocationId` - User's location ID

---

## Base URL

```
http://localhost:3000
```

---

## Endpoints

### Auth Endpoints

#### POST /login

Login with email and password.

**Request**
- Headers: `Content-Type: application/json`
- Body:
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```

**Response - 200 OK**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses**

| Status | Error | Message |
|--------|-------|---------|
| 400 | BadRequest | Email is required |
| 400 | BadRequest | Password is required |
| 401 | Unauthorized | Invalid Email/Password |

---

#### POST /google-login

Login or register with Google OAuth token.

**Request**
- Headers: 
  - `Content-Type: application/json`
  - `access_token_google: <google_id_token>`

**Response - 201 Created**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "isFirstLogin": true
}
```

**Error Responses**

| Status | Error | Message |
|--------|-------|---------|
| 400 | BadRequest | Invalid Token |
| 400 | BadRequest | Email is not verified |

---

#### POST /register

Register a new user account.

**Request**
- Headers: `Content-Type: application/json`
- Body:
  ```json
  {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "password123",
    "LocationId": 1
  }
  ```

**Response - 201 Created**
```json
{
  "id": 1,
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "role": "User",
  "LocationId": 1
}
```

**Error Responses**

| Status | Error | Message |
|--------|-------|---------|
| 400 | BadRequest | First name required |
| 400 | BadRequest | Email required |
| 400 | BadRequest | Invalid email format |
| 400 | BadRequest | Password required |
| 400 | BadRequest | Minimum length for password is 5 |
| 400 | BadRequest | Location required |
| 400 | Unique Constraint | Email has already been registered |

---

### Locations Endpoints

#### GET /locations

Get all available locations (public endpoint, no authentication required).

**Request**
- No parameters required

**Response - 200 OK**
```json
[
  {
    "id": 1,
    "city": "Jakarta",
    "state": "DKI Jakarta",
    "createdAt": "2026-03-18T16:31:09.000Z",
    "updatedAt": "2026-03-18T16:31:09.000Z"
  },
  {
    "id": 2,
    "city": "Surabaya",
    "state": "East Java",
    "createdAt": "2026-03-18T16:31:09.000Z",
    "updatedAt": "2026-03-18T16:31:09.000Z"
  }
]
```

**Error Responses**

| Status | Error | Message |
|--------|-------|---------|
| 500 | Internal Server Error | Internal server error |

---

### Home Endpoints

#### GET /home

Get dashboard home data including user info, location, environmental data, and AQI recommendations.

**Authentication:** Required ✓

**Request**
- Headers: `Authorization: Bearer <access_token>`

**Response - 200 OK**
```json
{
  "user": {
    "firstName": "John",
    "lastName": "Doe"
  },
  "locations": {
    "id": 1,
    "city": "Jakarta",
    "state": "DKI Jakarta",
    "createdAt": "2026-03-18T16:31:09.000Z",
    "updatedAt": "2026-03-18T16:31:09.000Z"
  },
  "envData": [
    {
      "id": 1,
      "aqi": 85,
      "temperature": 28.5,
      "humidity": 75,
      "windSpeed": 5.2,
      "LocationId": 1,
      "createdAt": "2026-03-24T10:30:00.000Z",
      "updatedAt": "2026-03-24T10:30:00.000Z"
    }
  ],
  "recommendation": {
    "id": 1,
    "actionType": "moderate_action",
    "description": "AQI is moderate. Consider limiting outdoor activities.",
    "riskScore": 0.65,
    "riskLevel": "medium",
    "cached": false
  },
  "meta": {
    "recommendationCached": false
  }
}
```

**Error Responses**

| Status | Error | Message |
|--------|-------|---------|
| 401 | JsonWebTokenError | Invalid token |
| 404 | NotFound | User not found |
| 404 | NotFound | Location not found |

---

### Profile Endpoints

#### GET /profile

Get user profile information including location details.

**Authentication:** Required ✓

**Request**
- Headers: `Authorization: Bearer <access_token>`

**Response - 200 OK**
```json
{
  "id": 1,
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "$2b$10$hashedpassword...",
  "role": "User",
  "LocationId": 1,
  "createdAt": "2026-03-18T16:31:09.000Z",
  "updatedAt": "2026-03-24T10:30:00.000Z",
  "Location": {
    "id": 1,
    "city": "Jakarta",
    "state": "DKI Jakarta",
    "createdAt": "2026-03-18T16:31:09.000Z",
    "updatedAt": "2026-03-18T16:31:09.000Z"
  }
}
```

**Error Responses**

| Status | Error | Message |
|--------|-------|---------|
| 401 | JsonWebTokenError | Invalid token |

---

#### PUT /profile

Update user profile information (firstName, lastName, email, password).

**Authentication:** Required ✓

**Request**
- Headers: 
  - `Authorization: Bearer <access_token>`
  - `Content-Type: application/json`
- Body:
  ```json
  {
    "firstName": "John",
    "lastName": "Doe",
    "email": "newemail@example.com",
    "password": "newpassword123"
  }
  ```

**Response - 200 OK**
```json
{
  "id": 1,
  "firstName": "John",
  "lastName": "Doe",
  "email": "newemail@example.com",
  "password": "$2b$10$hashedpassword...",
  "role": "User",
  "LocationId": 1,
  "createdAt": "2026-03-18T16:31:09.000Z",
  "updatedAt": "2026-03-24T11:00:00.000Z"
}
```

**Error Responses**

| Status | Error | Message |
|--------|-------|---------|
| 401 | JsonWebTokenError | Invalid token |
| 404 | NotFound | User not Found |
| 400 | BadRequest | Email has already been registered |
| 400 | BadRequest | Invalid email format |

---

#### PATCH /profile/set-location

Update user's location setting.

**Authentication:** Required ✓

**Request**
- Headers: 
  - `Authorization: Bearer <access_token>`
  - `Content-Type: application/json`
- Body:
  ```json
  {
    "LocationId": 2
  }
  ```

**Response - 200 OK**
```json
{
  "id": 1,
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "$2b$10$hashedpassword...",
  "role": "User",
  "LocationId": 2,
  "createdAt": "2026-03-18T16:31:09.000Z",
  "updatedAt": "2026-03-24T11:05:00.000Z"
}
```

**Error Responses**

| Status | Error | Message |
|--------|-------|---------|
| 401 | JsonWebTokenError | Invalid token |
| 404 | NotFound | User not Found |

---

### Dengue Endpoints

#### GET /dengue

Get all dengue records for the authenticated user with pagination and sorting.

**Authentication:** Required ✓

**Request**
- Headers: `Authorization: Bearer <access_token>`
- Query Parameters:
  - `page` (integer, default: 1) - Page number for pagination
  - `limit` (integer, default: 10) - Records per page
  - `sort` (string, optional) - Sort field with direction (use `-` prefix for DESC, e.g., `-date`, `cases`)

**Response - 200 OK**
```json
{
  "page": 1,
  "totalData": 25,
  "totalPage": 3,
  "dataPerPage": 10,
  "data": [
    {
      "id": 1,
      "date": "2026-03-20",
      "cases": 15,
      "LocationId": 1,
      "UserId": 1,
      "createdAt": "2026-03-20T08:00:00.000Z",
      "updatedAt": "2026-03-20T08:00:00.000Z"
    },
    {
      "id": 2,
      "date": "2026-03-21",
      "cases": 18,
      "LocationId": 1,
      "UserId": 1,
      "createdAt": "2026-03-21T08:00:00.000Z",
      "updatedAt": "2026-03-21T08:00:00.000Z"
    }
  ]
}
```

**Query Examples**
- `GET /dengue?page=1&limit=5` - Get 5 records per page
- `GET /dengue?sort=-date` - Sort by date descending (newest first)
- `GET /dengue?sort=cases` - Sort by cases ascending

**Error Responses**

| Status | Error | Message |
|--------|-------|---------|
| 401 | JsonWebTokenError | Invalid token |

---

#### POST /dengue

Create a new dengue case record.

**Authentication:** Required ✓

**Request**
- Headers: 
  - `Authorization: Bearer <access_token>`
  - `Content-Type: application/json`
- Body:
  ```json
  {
    "date": "2026-03-24",
    "cases": 12
  }
  ```

**Response - 201 Created**
```json
{
  "id": 3,
  "date": "2026-03-24",
  "cases": 12,
  "LocationId": 1,
  "UserId": 1,
  "createdAt": "2026-03-24T10:30:00.000Z",
  "updatedAt": "2026-03-24T10:30:00.000Z"
}
```

**Error Responses**

| Status | Error | Message |
|--------|-------|---------|
| 400 | BadRequest | Date required |
| 400 | BadRequest | Number of cases required |
| 400 | BadRequest | Dengue case cannot be lower than 0 |
| 400 | Unique Constraint | Dengue data for this date has already been inputted. |
| 401 | JsonWebTokenError | Invalid token |

---

#### PUT /dengue/:id

Update an existing dengue case record.

**Authentication:** Required ✓

**Request**
- Headers: 
  - `Authorization: Bearer <access_token>`
  - `Content-Type: application/json`
- Parameters: `id` (integer) - Dengue record ID
- Body:
  ```json
  {
    "date": "2026-03-24",
    "cases": 20
  }
  ```

**Response - 200 OK**
```json
{
  "id": 1,
  "date": "2026-03-24",
  "cases": 20,
  "LocationId": 1,
  "UserId": 1,
  "createdAt": "2026-03-20T08:00:00.000Z",
  "updatedAt": "2026-03-24T11:00:00.000Z"
}
```

**Error Responses**

| Status | Error | Message |
|--------|-------|---------|
| 400 | BadRequest | Date required |
| 400 | BadRequest | Number of cases required |
| 400 | BadRequest | Dengue case cannot be lower than 0 |
| 401 | JsonWebTokenError | Invalid token |
| 404 | NotFound | Data not found |

---

#### DELETE /dengue/:id

Delete a dengue case record.

**Authentication:** Required ✓

**Request**
- Headers: `Authorization: Bearer <access_token>`
- Parameters: `id` (integer) - Dengue record ID

**Response - 200 OK**
```json
{
  "message": "Dengue data for date 2026-03-20 has been deleted"
}
```

**Error Responses**

| Status | Error | Message |
|--------|-------|---------|
| 401 | JsonWebTokenError | Invalid token |
| 404 | NotFound | Data not found |

---

### Recommendations Endpoints

#### GET /recommendations/dengue

Get all dengue recommendations for the authenticated user with pagination, sorting, and filtering.

**Authentication:** Required ✓

**Request**
- Headers: `Authorization: Bearer <access_token>`
- Query Parameters:
  - `page` (integer, default: 1) - Page number for pagination
  - `limit` (integer, default: 10) - Records per page
  - `sort` (string, optional) - Sort field with direction (e.g., `-createdAt`, `riskLevel`)
  - `filter` (string, optional) - Filter by risk level (low, medium, high)

**Response - 200 OK**
```json
{
  "page": 1,
  "totalData": 5,
  "totalPage": 1,
  "dataPerPage": 10,
  "data": [
    {
      "id": 1,
      "riskScore": 0.72,
      "riskLevel": "high",
      "actionType": "urgent_action",
      "description": "High risk of dengue spread detected. Immediate prevention measures recommended.",
      "UserId": 1,
      "createdAt": "2026-03-22T09:30:00.000Z",
      "updatedAt": "2026-03-22T09:30:00.000Z"
    },
    {
      "id": 2,
      "riskScore": 0.45,
      "riskLevel": "medium",
      "actionType": "moderate_action",
      "description": "Moderate risk detected. Increase preventive measures.",
      "UserId": 1,
      "createdAt": "2026-03-21T10:15:00.000Z",
      "updatedAt": "2026-03-21T10:15:00.000Z"
    }
  ]
}
```

**Query Examples**
- `GET /recommendations/dengue?filter=high` - Get only high-risk recommendations
- `GET /recommendations/dengue?sort=-createdAt` - Sort by creation date (newest first)
- `GET /recommendations/dengue?page=2&limit=5` - Get page 2 with 5 records per page

**Error Responses**

| Status | Error | Message |
|--------|-------|---------|
| 401 | JsonWebTokenError | Invalid token |

---

#### GET /recommendations/latest

Get the most recent dengue recommendation for the authenticated user.

**Authentication:** Required ✓

**Request**
- Headers: `Authorization: Bearer <access_token>`

**Response - 200 OK**
```json
{
  "id": 1,
  "riskScore": 0.72,
  "riskLevel": "high",
  "actionType": "urgent_action",
  "description": "High risk of dengue spread detected. Immediate prevention measures recommended.",
  "UserId": 1,
  "createdAt": "2026-03-22T09:30:00.000Z",
  "updatedAt": "2026-03-22T09:30:00.000Z"
}
```

**Response - 200 OK (No recommendations yet)**
```json
null
```

**Error Responses**

| Status | Error | Message |
|--------|-------|---------|
| 401 | JsonWebTokenError | Invalid token |

---

#### POST /recommendations/generate

Generate a new dengue risk recommendation based on recent dengue cases and climate data.

**Authentication:** Required ✓

**Request**
- Headers: 
  - `Authorization: Bearer <access_token>`
  - `Content-Type: application/json`

**Response - 201 Created** (New recommendation generated)
```json
{
  "id": 3,
  "riskScore": 0.65,
  "riskLevel": "medium",
  "actionType": "moderate_action",
  "description": "Recent cases detected. Maintain preventive measures.",
  "UserId": 1,
  "createdAt": "2026-03-24T11:20:00.000Z",
  "updatedAt": "2026-03-24T11:20:00.000Z"
}
```

**Response - 200 OK** (Cached recommendation returned)
```json
{
  "id": 2,
  "riskScore": 0.65,
  "riskLevel": "medium",
  "actionType": "moderate_action",
  "description": "Recent cases detected. Maintain preventive measures.",
  "UserId": 1,
  "cached": true,
  "createdAt": "2026-03-23T11:20:00.000Z",
  "updatedAt": "2026-03-23T11:20:00.000Z"
}
```

**How it Works:**
1. Fetches latest environmental data from IQAir API for user's location
2. Retrieves user's last 7 dengue case records
3. Filters to only cases within last 30 days
4. Calculates average cases from recent data (rounded up)
5. Generates AI-powered recommendation based on cases, climate data, and location
6. Caches recommendation to avoid excessive API calls (indicated by `cached: true`)

**Error Responses**

| Status | Error | Message |
|--------|-------|---------|
| 400 | BadRequest | No dengue data found |
| 401 | JsonWebTokenError | Invalid token |

---

#### DELETE /recommendations/:id/delete

Delete a dengue recommendation.

**Authentication:** Required ✓

**Request**
- Headers: `Authorization: Bearer <access_token>`
- Parameters: `id` (integer) - Recommendation ID

**Response - 200 OK**
```json
{
  "message": "Recommendation with id 1 has been deleted"
}
```

**Error Responses**

| Status | Error | Message |
|--------|-------|---------|
| 401 | JsonWebTokenError | Invalid token |
| 404 | NotFound | Data not found |

---

## Data Models

### User Model

| Field | Type | Validation | Notes |
|-------|------|-----------|-------|
| id | Integer | Primary Key | Auto-generated |
| firstName | String | Required, not empty | |
| lastName | String | Optional | |
| email | String | Required, unique, valid email format | |
| password | String | Required, min length 5 | Hashed using bcrypt |
| role | String | Default: "User" | |
| LocationId | Integer | Required, foreign key | References Location |
| createdAt | DateTime | Auto-generated | |
| updatedAt | DateTime | Auto-generated | |

---

### Dengue Model

| Field | Type | Validation | Notes |
|-------|------|-----------|-------|
| id | Integer | Primary Key | Auto-generated |
| date | Date | Required | YYYY-MM-DD format |
| cases | Integer | Required, min 0 | Number of dengue cases |
| LocationId | Integer | Required, foreign key | References Location |
| UserId | Integer | Required, foreign key | References User |
| createdAt | DateTime | Auto-generated | |
| updatedAt | DateTime | Auto-generated | |

**Unique Constraint:** A user cannot have multiple records for the same location on the same date.

---

### DengueRecommendation Model

| Field | Type | Validation | Notes |
|-------|------|-----------|-------|
| id | Integer | Primary Key | Auto-generated |
| riskScore | Float | Required, 0-1 range | Calculated risk value |
| riskLevel | String | Required, enum | Values: "low", "medium", "high" |
| actionType | String | Required, not empty | Type of recommended action |
| description | Text | Required, not empty | Detailed recommendation text |
| UserId | Integer | Required, foreign key | References User |
| createdAt | DateTime | Auto-generated | |
| updatedAt | DateTime | Auto-generated | |

---

### Location Model

| Field | Type | Validation | Notes |
|-------|------|-----------|-------|
| id | Integer | Primary Key | Auto-generated |
| city | String | Required, not empty | City name |
| state | String | Required, not empty | State/Province name |
| createdAt | DateTime | Auto-generated | |
| updatedAt | DateTime | Auto-generated | |

**Unique Constraint:** A city-state combination must be unique.

---

### Climate Model

| Field | Type | Notes |
|-------|------|-------|
| id | Integer | Primary Key |
| aqi | Float | Air Quality Index |
| temperature | Float | Temperature in Celsius |
| humidity | Float | Humidity percentage |
| windSpeed | Float | Wind speed in km/h |
| LocationId | Integer | References Location |
| createdAt | DateTime | Auto-generated |
| updatedAt | DateTime | Auto-generated |

---

### AqiRecommendation Model

| Field | Type | Notes |
|-------|------|-------|
| id | Integer | Primary Key |
| riskScore | Float | AQI risk value |
| riskLevel | String | "low", "medium", "high" |
| actionType | String | Type of action |
| description | Text | Detailed recommendation |
| LocationId | Integer | References Location |
| createdAt | DateTime | Auto-generated |
| updatedAt | DateTime | Auto-generated |

---

## Error Handling

### Error Response Format

All error responses follow a consistent format:

```json
{
  "message": "Error message describing what went wrong"
}
```

### Error Types

| Error Type | Status Code | Description |
|------------|-------------|-------------|
| BadRequest | 400 | Validation errors, missing required fields, invalid input format |
| Unauthorized | 401 | Invalid credentials or expired/invalid token |
| Forbidden | 403 | User doesn't have permission to access the resource |
| NotFound | 404 | Requested resource not found |
| Internal Server Error | 500 | Server-side error |

### Common Error Scenarios

#### Invalid Token
```
Status: 401
{
  "message": "Invalid token"
}
```

#### Missing Required Field
```
Status: 400
{
  "message": "Email is required"
}
```

#### Duplicate Data
```
Status: 400
{
  "message": "Dengue data for this date has already been inputted."
}
```

#### Not Found
```
Status: 404
{
  "message": "User not found"
}
```

---

## Additional Notes

### Authentication Flow

1. **User Registration:** POST `/register` → Creates new user account
2. **User Login:** POST `/login` → Returns JWT access token
3. **Protected Requests:** Include `Authorization: Bearer <access_token>` header in all subsequent requests

### Token Storage

- Tokens should be stored securely on the client (e.g., in-memory, secure HTTP-only cookies)
- Tokens are JWT format and can be decoded to verify user information
- Include token in `Authorization` header for all authenticated requests

### Data Privacy

- Users can only access their own data (dengue records, recommendations)
- Server validates user ownership before responding with data
- User passwords are hashed using bcrypt before storage

### Rate Limiting

- No explicit rate limiting implemented
- Recommendation generation may be cached to prevent excessive API calls to external services (IQAir)

### External Services

- **IQAir API**: Used for fetching real-time environmental and air quality data
- All external API calls are made server-side for security

---

## Example Usage Flow

### Complete User Journey

```
1. Register User
   POST /register
   Body: { firstName, lastName, email, password, LocationId }

2. Login
   POST /login
   Body: { email, password }
   Response: { access_token }

3. View Dashboard
   GET /home
   Headers: { Authorization: Bearer <token> }
   Response: User info, location, environmental data, AQI recommendation

4. Create Dengue Record
   POST /dengue
   Headers: { Authorization: Bearer <token> }
   Body: { date, cases }

5. Get Dengue Records (with pagination)
   GET /dengue?page=1&limit=10
   Headers: { Authorization: Bearer <token> }

6. Generate Recommendation
   POST /recommendations/generate
   Headers: { Authorization: Bearer <token> }
   Response: Risk assessment and action items

7. View Recommendations
   GET /recommendations/dengue?filter=high
   Headers: { Authorization: Bearer <token> }
```

---

**API Version:** 1.0  
**Last Updated:** March 24, 2026  
**Status:** Production Ready
