# 🏠 Buyer Lead Intake App

A modern, full-stack **Next.js application** for real estate professionals to efficiently capture, manage, and track buyer leads. Built with TypeScript, PostgreSQL, and modern web technologies.

## ✨ Key Features

### 🔐 **Smart Authentication**
- **Magic Link Login**: Passwordless email authentication
- **Demo Account**: Instant access for testing and demos
- **Role-based Access**: Admin users with elevated permissions

### 📊 **Lead Management**
- **Create & Edit**: Comprehensive buyer lead forms with real-time validation
- **Smart Search**: Full-text search across names, emails, phone numbers, and notes
- **Advanced Filtering**: Filter by city, property type, status, timeline, and more
- **Inline Editing**: Quick status updates directly from the list view
- **Tag System**: Organize leads with custom tags and visual chips

### 📈 **Data Operations**
- **CSV Import/Export**: Bulk operations with detailed validation and error reporting
- **Pagination**: Server-side pagination with URL-synced parameters
- **History Tracking**: Complete audit trail of all lead modifications
- **Ownership Control**: Users manage their own leads, admins can access all

### 🎨 **User Experience**
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Real-time Validation**: Instant feedback with Zod schema validation
- **Professional UI**: Clean, modern interface with consistent design system
- **Error Handling**: Comprehensive error management with user-friendly messages

## 🛠️ Tech Stack

| Category | Technology | Purpose |
|----------|------------|---------|
| **Frontend** | Next.js 15.5.3 (App Router) | React framework with SSR/SSG |
| **Language** | TypeScript | Type-safe development |
| **Styling** | Tailwind CSS | Utility-first CSS framework |
| **Backend** | Next.js API Routes | Serverless API endpoints |
| **Database** | PostgreSQL | Relational database |
| **ORM** | Prisma | Type-safe database access |
| **Authentication** | NextAuth.js | Secure authentication |
| **Validation** | Zod | Schema validation |
| **Forms** | React Hook Form | Form state management |
| **Testing** | Vitest | Unit testing framework |
| **CSV Processing** | PapaParse | CSV parsing and generation |

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v18 or later)
- **PostgreSQL** database
- **Git** for cloning the repository

### 1. Clone & Install

```bash
# Clone the repository
git clone <repository-url>
cd buyerleadintake

# Install dependencies
npm install
```

### 2. Environment Configuration

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/buyerleadintake"

# NextAuth Configuration
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-super-secret-key-here"

# Email Configuration (for magic link authentication)
EMAIL_SERVER_HOST=smtp.gmail.com
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER=your-email@gmail.com
EMAIL_SERVER_PASSWORD=your-app-password
EMAIL_FROM=noreply@yourdomain.com
```


### 3. Database Setup

```bash
# Generate Prisma client
npx prisma generate

# Run database migrations (this will apply all migrations including all tables)
npx prisma migrate dev
```

### 4. Start Development Server

```bash
npm run dev
```

🎉 **Your app is now running at [http://localhost:3000](http://localhost:3000)**

### 5. Demo Login

For quick testing, use the **"Login with Demo Account"** button on the sign-in page.

## 🔧 Troubleshooting

### Authentication Issues
If you encounter `VerificationToken` table errors:
```bash
# Reset and reapply all migrations
npx prisma migrate reset --force
npx prisma generate
```

### Database Connection Issues
Make sure your `.env` file has the correct database URL:
```env
DATABASE_URL="your_postgresql_connection_string"
```

## 🗄️ Database Schema

The application uses a well-structured PostgreSQL schema with the following key tables:

### Core Tables

| Table | Purpose | Key Features |
|-------|---------|--------------|
| **`User`** | User management | NextAuth integration, admin roles |
| **`Buyer`** | Lead storage | All buyer information, ownership tracking |
| **`BuyerHistory`** | Change tracking | Audit trail with field-level diffs |

### Key Relationships

- **One-to-Many**: `User` → `Buyer` (ownership)
- **One-to-Many**: `Buyer` → `BuyerHistory` (change tracking)
- **Many-to-One**: `BuyerHistory` → `User` (who made changes)

## 🏗️ Architecture & Design Decisions

### 🔍 **Validation Strategy**

**Where validation lives:**
- **Client-side**: React Hook Form with Zod resolver for instant feedback
- **Server-side**: API routes validate all incoming data with Zod schemas
- **Database**: Prisma enforces data types and constraints

**Validation features:**
- **Conditional rules**: BHK required only for Apartment/Villa properties
- **Cross-field validation**: `budgetMax` must be >= `budgetMin`
- **Custom validators**: Phone number format, email validation, enum constraints

### ⚡ **Rendering Strategy**

**SSR vs Client-side:**
- **List page**: Server-side rendered for SEO and initial load performance
- **Forms**: Client-side for interactivity and real-time validation
- **API routes**: Handle data fetching with proper filtering and pagination

**Performance optimizations:**
- **URL-synced filters**: Shareable links with current filter state
- **Debounced search**: Reduces API calls during typing
- **Pagination**: Server-side pagination with configurable page sizes

### 🔐 **Security & Ownership**

**Ownership enforcement:**
- **Field-level**: Each buyer has an `ownerId` field
- **API-level**: All routes check ownership before operations
- **UI-level**: Edit/delete buttons only show for owned leads

**Access control:**
- **Regular users**: Can only edit/delete their own leads
- **Admin users**: Can edit/delete any lead
- **Rate limiting**: Prevents abuse of create/update operations

### 📊 **Data Operations**

**CSV Import/Export:**
- **Transactional imports**: All-or-nothing operations with rollback
- **Detailed validation**: Row-by-row error reporting with specific field issues
- **Smart export**: Respects current filters and search parameters
- **Tag support**: Handles comma-separated tags in CSV format

**History tracking:**
- **Field-level diffs**: Tracks exactly what changed
- **User attribution**: Records who made each change
- **Timestamp tracking**: Precise change timing

## 🧪 Testing & Quality Assurance

### Running Tests

```bash
# Run all tests once
npm test

# Run tests in watch mode (for development)
npm run test:watch

# Run linting
npm run lint
```

### Test Coverage

The application includes comprehensive tests for:

- **Validation schemas**: Zod schema validation with edge cases
- **Data transformations**: CSV parsing and data conversion
- **Business logic**: Conditional validation rules and constraints
- **Error handling**: Various error scenarios and edge cases

## 📋 Implementation Status

### ✅ **Completed Features**

| Feature | Status | Notes |
|---------|--------|-------|
| **Core CRUD Operations** | ✅ Complete | Create, read, update, delete with validation |
| **Authentication System** | ✅ Complete | Magic link + demo login with role-based access |
| **Search & Filtering** | ✅ Complete | Full-text search + advanced filters |
| **CSV Import/Export** | ✅ Complete | Bulk operations with detailed error reporting |
| **History Tracking** | ✅ Complete | Field-level change tracking with audit trail |
| **Ownership Control** | ✅ Complete | User-based permissions with admin override |
| **Responsive Design** | ✅ Complete | Mobile-first with Tailwind CSS |
| **Error Handling** | ✅ Complete | Comprehensive try-catch with user-friendly messages |
| **Testing** | ✅ Complete | Vitest setup with validation tests |
| **Code Quality** | ✅ Complete | ESLint configuration and TypeScript |

### 🎯 **Nice-to-Have Features Implemented**

| Feature | Status | Implementation |
|---------|--------|----------------|
| **Enhanced Search** | ✅ Complete | Added notes field to full-text search |
| **Status Quick Actions** | ✅ Complete | Inline dropdown editing in list view |
| **Tag System** | ✅ Complete | Visual tag chips with add/remove functionality |

### 🚫 **Features Not Implemented**

| Feature | Reason |
|---------|--------|
| **Optimistic Updates** | Complex feature requiring state management refactor |
| **File Upload** | Requires file storage setup and additional dependencies |
| **Prettier Configuration** | ESLint provides sufficient code formatting |

## 🎉 **Project Highlights**

- **Production-ready**: Comprehensive error handling and validation
- **User-friendly**: Intuitive interface with real-time feedback
- **Scalable**: Well-structured codebase with proper separation of concerns
- **Secure**: Role-based access control and input validation
- **Maintainable**: TypeScript, testing, and consistent code patterns

---

**Built with ❤️ using modern web technologies for real estate professionals.**