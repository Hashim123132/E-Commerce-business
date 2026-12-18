# E-Commerce Store

A modern full-stack e-commerce web application built with **Next.js, TypeScript, PostgreSQL, and Drizzle ORM**. The project provides a foundation for browsing products, viewing product details, managing a shopping cart, and authenticating users.

**Live Website:** [https://hashimecommerce.netlify.app](https://hashimecommerce.netlify.app)

---

## Overview

E-Commerce Store is designed as a modern, responsive online shopping platform with a structured frontend, server-side application logic, and a relational database.

The application separates presentation, business logic, authentication, and database access to keep the codebase maintainable and scalable.

### Key Features

- **Product Browsing:** Product listing and individual product detail pages.
- **Product Gallery:** Product image presentation and gallery navigation.
- **Shopping Cart:** Cart interface for reviewing selected items.
- **Authentication:** User registration, sign-in, and session management using Better Auth.
- **Database Integration:** PostgreSQL database hosted on Neon.
- **Product Management:** Structured product, variant, image, category, and brand data.
- **Responsive Interface:** Layouts designed for different screen sizes.
- **Homepage Showcase:** A shoe collection displayed using locally stored image assets.
- **API Routes:** Server-side API endpoints for authentication and banner data.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend Framework | Next.js 15 |
| UI Library | React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| UI Components | Radix UI |
| Animations | Framer Motion |
| Icons | Lucide React |
| Client State | Zustand |
| Database | Neon PostgreSQL |
| ORM | Drizzle ORM |
| Authentication | Better Auth |
| Deployment | Netlify |

---

## Architecture

The application follows a modular architecture built around Next.js App Router.

```text
E-Commerce-Store/
│
├── public/
│   ├── shoes/
│   ├── banners/
│   └── ...
│
├── src/
│   │
│   ├── app/
│   │   ├── (root)/
│   │   │   ├── page.tsx
│   │   │   └── products/
│   │   │       └── [id]/
│   │   │           └── page.tsx
│   │   │
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   └── banners/
│   │   │
│   │   ├── cart/
│   │   ├── sign-in/
│   │   ├── sign-up/
│   │   └── contact/
│   │
│   ├── components/
│   │   ├── Card.tsx
│   │   ├── ProductGallery.tsx
│   │   ├── ...
│   │
│   └── lib/
│       ├── actions/
│       └── db/
│           ├── schema/
│           └── ...
│
├── package.json
├── tsconfig.json
└── drizzle.config.ts
```

*This is a simplified architectural overview, not an exhaustive directory listing.*

### 1. Frontend Layer

The frontend is built with Next.js App Router and React.

It is responsible for:
- Rendering application pages and layouts.
- Displaying product information and images.
- Handling user interactions.
- Providing responsive UI components.
- Managing client-side application state.

Tailwind CSS handles styling, Radix UI provides accessible component primitives, and Framer Motion supports animations.

### 2. Application and Business Logic

Application logic is organized into reusable modules.

The `src/lib/actions/` directory contains server-side actions responsible for operations such as retrieving products and related information.

The Next.js API routes provide server-side endpoints, including:
- `/api/auth/[...all]` for Better Auth.
- `/api/banners` for banner data.

This separation helps keep database operations and application logic out of presentation components.

### 3. Database Layer

The application uses **Neon Serverless PostgreSQL** as its relational database.

Drizzle ORM provides type-safe database queries and schema definitions.

The database structure includes tables and relationships for:

- Users and authentication sessions.
- Products and product variants.
- Product images.
- Categories and brands.
- Collections and product attributes.
- Shopping carts.
- Orders and payments.
- Coupons and wishlists.
- Reviews and addresses.
- Banners.

Drizzle schemas are maintained under `src/lib/db/schema/`.

### 4. Authentication

Better Auth handles application authentication.

The authentication system provides:
- User registration.
- User sign-in.
- Session management.
- Authentication API handling.

Authentication configuration is connected to the application's database and environment variables.

---

## Application Routes

| Route | Purpose |
|---|---|
| `/` | Homepage and shoe collection showcase |
| `/products` | Product listing |
| `/products/[id]` | Individual product details |
| `/cart` | Shopping cart |
| `/sign-in` | User authentication |
| `/sign-up` | User registration |
| `/contact` | Contact page |
| `/api/auth/[...all]` | Authentication API |
| `/api/banners` | Banner API |

---

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git
- A Neon PostgreSQL database

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd E-Commerce-Store
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
DATABASE_URL=your_neon_database_connection_string

BETTER_AUTH_SECRET=your_secure_random_secret

BETTER_AUTH_URL=http://localhost:3000
```

For production, configure the corresponding variables in Netlify and use your deployed website URL for `BETTER_AUTH_URL`.

Never commit `.env` files or expose database credentials and authentication secrets.

### 4. Start the development server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

### 5. Create a production build

```bash
npm run build
```

Start the production server locally:

```bash
npm run start
```

---

## Database Commands

The project uses Drizzle Kit for database schema and migration management.

| Command | Purpose |
|---|---|
| `npm run db:generate` | Generate migration files |
| `npm run db:migrate` | Apply migrations |
| `npm run db:push` | Push schema changes directly |
| `npm run db:studio` | Open Drizzle Studio |
| `npm run db:seed` | Run the seed script |

**Important:** Review schema changes and migration scripts before applying them to a production database. Do not run database push or seed commands against an existing database without verifying their impact.

---

## Deployment

The application is deployed using **Netlify** with the Next.js runtime integration.

Deployment workflow:

1. Push application changes to GitHub.
2. Netlify detects the repository update.
3. Netlify installs dependencies.
4. The production build runs using `npm run build`.
5. Netlify deploys the generated Next.js application.

### Production Environment Variables

Configure these variables in Netlify:

| Variable | Description |
|---|---|
| `DATABASE_URL` | Neon PostgreSQL connection string |
| `BETTER_AUTH_SECRET` | Secure authentication secret |
| `BETTER_AUTH_URL` | Production application URL |

---

## Project Structure and Design Principles

The project follows these architectural principles:

- **Modularity:** Separate components, application logic, and database schemas.
- **Type Safety:** TypeScript and Drizzle ORM help maintain consistent data structures.
- **Reusability:** Shared components reduce duplicated UI logic.
- **Separation of Concerns:** UI rendering, authentication, and data access are handled in separate layers.
- **Scalability:** A structured database and modular application make future feature development easier.
- **Security:** Authentication secrets and database credentials are managed through environment variables.

---

## Future Improvements

Potential areas for further development include:

- Complete checkout and order-processing workflows.
- Payment gateway integration.
- Product and inventory administration.
- Advanced product search and filtering.
- Customer order history.
- Wishlist functionality.
- Improved product recommendations.
- Automated testing and CI/CD improvements.

---

## License

This project is maintained as an independent e-commerce application. Add a license file if you intend to distribute or open-source the repository.