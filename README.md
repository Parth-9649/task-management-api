# Backend API

A RESTful backend application built using Node.js, Express, TypeScript, PostgreSQL, and Prisma ORM.

The project implements secure user authentication, role-based authorization, task management, input validation, centralized error handling, and automated API testing.

## Features

- **User Authentication:** User registration and login using JWT.
- **Password Security:** Password hashing using bcrypt.
- **Role-Based Authorization:** Separate permissions for USER and ADMIN roles.
- **User Management:** Create, retrieve, update, and delete users.
- **Task Management:** Create, retrieve, update, and delete tasks.
- **Task Ownership:** Users can access and manage only their own tasks.
- **Input Validation:** Request validation using Zod.
- **Centralized Error Handling:** Consistent error responses through custom middleware.
- **Database Management:** PostgreSQL integration using Prisma ORM.
- **Automated Testing:** API integration tests using Jest and Supertest.

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js 5 | Backend web framework |
| TypeScript | Static typing |
| PostgreSQL | Relational database |
| Prisma ORM 7 | Database access and migrations |
| JWT | Authentication |
| bcrypt | Password hashing |
| Zod | Input validation |
| Jest | Automated testing |
| Supertest | API integration testing |

## Project Architecture

The project follows a layered architecture that separates routing, request handling, business logic, database operations, and validation.

```text
src/
│
├── config/
│   ├── env.ts
│   └── prisma.ts
│
├── controllers/
│   ├── authController.ts
│   ├── taskController.ts
│   └── userControllers.ts
│
├── middleware/
│   ├── authMiddleware.ts
│   ├── authorizationMiddleware.ts
│   ├── errorMiddleware.ts
│   └── validationMiddleware.ts
│
├── routes/
│   ├── authRoutes.ts
│   ├── taskRoutes.ts
│   └── userRoutes.ts
│
├── services/
│   ├── authService.ts
│   ├── taskService.ts
│   └── userServices.ts
│
├── types/
│   ├── express.d.ts
│   ├── taskTypes.ts
│   └── userTypes.ts
│
├── utils/
│   └── appError.ts
│
├── Validation/
│   ├── authValidation.ts
│   └── taskValidation.ts
│
├── generated/
│   └── prisma/
│
├── app.ts
└── server.ts

prisma/
├── migrations/
└── schema.prisma

tests/
├── app.test.js
├── auth.test.js
└── task.test.js
```

### Architecture Overview

- **Routes:** Define API endpoints and attach middleware.
- **Controllers:** Handle HTTP requests and responses.
- **Services:** Contain business logic and database operations.
- **Middleware:** Handle authentication, authorization, validation, and errors.
- **Config:** Manage environment variables and database initialization.
- **Validation:** Define request validation schemas using Zod.
- **Types:** Maintain TypeScript interfaces and Express type extensions.
- **Utils:** Contain reusable utility classes and functions.

## Database Design

The application uses PostgreSQL with Prisma ORM.

### User Model

| Field | Type | Description |
|---|---|---|
| id | Integer | Primary key |
| name | String | User name |
| age | Integer | User age |
| course | String | Course |
| email | String (Optional) | Unique email address |
| passwordHash | String (Optional) | Hashed password |
| role | String | Defaults to USER |

### Task Model

| Field | Type | Description |
|---|---|---|
| id | Integer | Primary key |
| title | String | Task title |
| description | String (Optional) | Task description |
| completed | Boolean | Defaults to false |
| userId | Integer | Foreign key referencing User |
| createdAt | DateTime | Creation timestamp |
| updatedAt | DateTime | Last update timestamp |

### Relationship

The database implements a one-to-many relationship:

- One user can have multiple tasks.
- Each task belongs to one user.
- Deleting a user automatically deletes their associated tasks through cascading deletion.

## API Documentation

Base URL:

```text
http://localhost:3000
```

### 1. Authentication APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | Public |
| POST | `/api/auth/login` | Login and receive JWT | Public |

### 2. User Management APIs

All user management endpoints require authentication and ADMIN authorization.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/users` | Create a user |
| GET | `/api/users` | Retrieve all users |
| GET | `/api/users/:id` | Retrieve a user by ID |
| PUT | `/api/users/:id` | Update a user |
| DELETE | `/api/users/:id` | Delete a user |

### 3. Task Management APIs

All task endpoints require a valid JWT.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks` | Retrieve authenticated user's tasks |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

Task operations enforce ownership, preventing users from accessing or modifying another user's tasks.

### Authentication

Protected endpoints require a JWT in the Authorization header.

```http
Authorization: Bearer <your_jwt_token>
```

JWT tokens expire after one hour.

### Authorization Rules

| Role | Permissions |
|---|---|
| USER | Manage own tasks |
| ADMIN | Access user management endpoints and authenticated task functionality |

Newly registered users receive the USER role by default.

## Installation and Setup

### Prerequisites

Make sure the following are installed:

- Node.js
- npm
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone <your-repository-url>
```

Navigate into the project:

```bash
cd Backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root.

Add the following variables:

```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/backend_db"
TEST_DATABASE_URL="postgresql://postgres:your_password@localhost:5432/backend_test_db"
JWT_SECRET="your_secure_random_secret_at_least_32_bytes_long"
PORT=3000
```

Replace the database credentials with your local PostgreSQL credentials.

Important:

- `DATABASE_URL` is used by the development and production application.
- `TEST_DATABASE_URL` is required when running tests.
- `JWT_SECRET` must contain at least 32 bytes.
- `PORT` is optional and defaults to 3000.

Never commit your `.env` file or expose database credentials and JWT secrets.

### 4. Database setup

Create the required PostgreSQL databases:

- `backend_db`
- `backend_test_db`

Apply existing Prisma migrations:

```bash
npx prisma migrate deploy
```

Generate the Prisma client if necessary:

```bash
npx prisma generate
```

## Running the Application

### Development mode

```bash
npm run dev
```

The server starts at:

```text
http://localhost:3000
```

### Production build

Compile TypeScript:

```bash
npm run build
```

Start the compiled application:

```bash
npm start
```

## Testing

The project uses Jest and Supertest for automated API testing.

Run:

```bash
npm test
```

The test command:

1. Builds the TypeScript application.
2. Applies pending migrations to the test database.
3. Executes the automated test suites.

**Important:** Tests use `TEST_DATABASE_URL`. Keep the test database separate from your development database.

### Current Test Coverage

- User registration and login.
- Duplicate email handling.
- Password hashing.
- Invalid authentication credentials.
- Protected API endpoints.
- Task creation and retrieval.
- Task updates and deletion.
- Invalid input handling.
- Task ownership enforcement.
- Cross-user access prevention.

Latest verified test result:

```text
Test Suites: 3 passed, 3 total
Tests:       28 passed, 28 total
Snapshots:   0 total
```

## Error Handling

The application implements centralized error handling.

It handles:

- Validation errors.
- Authentication and authorization errors.
- Database constraint errors.
- Missing resources.
- Invalid JSON payloads.
- Unexpected server errors.

Errors are returned using consistent JSON responses.

## Security Features

- Passwords are hashed using bcrypt.
- JWT-based authentication.
- Token expiration.
- Role-based access control.
- Zod request validation.
- Restricted user management endpoints.
- Task ownership verification.
- Environment-based secret management.
- Centralized error handling.

## License

This project is currently licensed under the ISC license.