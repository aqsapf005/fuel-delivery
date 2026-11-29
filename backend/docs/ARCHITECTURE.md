# Architecture, Schema and API Design

## 1. Problem statement
People who run out of fuel, or cannot visit a pump, need petrol/diesel delivered to their address.
FuelDash lets customers order fuel, lets drivers accept and deliver orders, and lets an admin manage prices and users.

## 2. Roles
| Role | Permissions |
|---|---|
| Customer | Register/login, place order, view own orders and status, cancel pending/accepted orders |
| Driver | Register/login, view open orders, accept one order at a time, update status to on_the_way and delivered |
| Admin (seeded) | Manage fuel types and prices, view all orders and users, delete users, view stats |

## 3. Non-functional requirements
- Security: bcrypt password hashing, JWT auth, RBAC on every protected route, secrets in `.env`
- Validation: Mongoose schema validation plus business-rule checks in controllers
- Reliability: central error middleware with correct HTTP status codes
- Usability: responsive React UI with clear error and success messages
- Maintainability: modular folders (models / controllers / routes / middleware)

## 4. System architecture
```mermaid
flowchart LR
  A[React + Vite<br/>Vercel] -- HTTPS / JSON + JWT --> B[Express API<br/>Render or Railway]
  B -- Mongoose --> C[(MongoDB Atlas)]
  subgraph Express
    R[Routes] --> M[auth + authorize middleware] --> CT[Controllers] --> MD[Models]
    CT --> E[Error middleware]
  end
```

## 5. Database schema (ER)
```mermaid
erDiagram
  USER ||--o{ ORDER : "places (customer)"
  USER ||--o{ ORDER : "delivers (driver)"
  FUELTYPE ||--o{ ORDER : "is ordered in"
  USER { ObjectId _id string name string email string phone string password string role bool isAvailable }
  FUELTYPE { ObjectId _id string name number pricePerLitre bool isActive }
  ORDER { ObjectId _id ObjectId customer ObjectId driver ObjectId fuelType number litres string address number pricePerLitre number deliveryCharge number totalPrice string status }
```

### users
| Field | Type | Rules |
|---|---|---|
| name | String | required, min 2 |
| email | String | required, unique, lowercase, regex |
| phone | String | required |
| password | String | required, min 6, hashed with bcrypt, `select:false` |
| role | String | enum customer / driver / admin |
| isAvailable | Boolean | default true (driver busy flag) |

### fueltypes
| Field | Type | Rules |
|---|---|---|
| name | String | required, unique |
| pricePerLitre | Number | required, min 1 |
| isActive | Boolean | default true |

### orders
| Field | Type | Rules |
|---|---|---|
| customer | ObjectId -> User | required |
| driver | ObjectId -> User | null until accepted |
| fuelType | ObjectId -> FuelType | required |
| litres | Number | 5 to 100 (checked in controller) |
| address | String | required |
| pricePerLitre / deliveryCharge / totalPrice | Number | snapshot saved at order time |
| status | String | pending, accepted, on_the_way, delivered, cancelled |

## 6. Order status flow
```mermaid
stateDiagram-v2
  [*] --> pending
  pending --> accepted: driver accepts
  pending --> cancelled: customer cancels
  accepted --> on_the_way: driver starts trip
  accepted --> cancelled: customer cancels
  on_the_way --> delivered: driver delivers
  delivered --> [*]
  cancelled --> [*]
```

## 7. Business rules
1. total = pricePerLitre x litres + delivery charge
2. litres must be between 5 and 100
3. a driver can hold only one active order (`isAvailable` flag)
4. an order can be accepted only while `pending` (atomic update prevents double accept)
5. status can only move accepted -> on_the_way -> delivered
6. delivered orders cannot be cancelled
7. admin accounts cannot be created from the signup form or deleted
8. users with active orders cannot be deleted

## 8. REST API endpoints
Base URL: `/api`. All routes except register/login need `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Description | Success |
|---|---|---|---|---|
| POST | /auth/register | Public | Register customer or driver | 201 |
| POST | /auth/login | Public | Login, returns JWT | 200 |
| GET | /auth/me | Any user | Current user | 200 |
| GET | /fuels | Any user | List fuels | 200 |
| POST | /fuels | Admin | Add fuel | 201 |
| PUT | /fuels/:id | Admin | Update price / active | 200 |
| DELETE | /fuels/:id | Admin | Delete fuel | 200 |
| POST | /orders | Customer | Place order | 201 |
| GET | /orders/my | Customer | Own orders | 200 |
| PUT | /orders/:id/cancel | Customer | Cancel own order | 200 |
| GET | /orders/available | Driver | Pending orders | 200 |
| GET | /orders/driver | Driver | Driver's own orders | 200 |
| PUT | /orders/:id/accept | Driver | Accept order | 200 |
| PUT | /orders/:id/status | Driver | on_the_way / delivered | 200 |
| GET | /orders?status= | Admin | All orders | 200 |
| GET | /users?role= | Admin | List users | 200 |
| GET | /users/stats | Admin | Dashboard numbers | 200 |
| DELETE | /users/:id | Admin | Delete user | 200 |

Error codes used: 400 validation/business rule, 401 not logged in/bad token, 403 wrong role, 404 not found, 500 server error.
