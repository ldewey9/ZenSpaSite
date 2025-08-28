# Overview

This is a full-stack web application for Infuse Zen Med Spa, a wellness center that offers regenerative and functional healthcare services. The application serves as a digital presence for the spa, showcasing their services, values, and enabling customers to learn about and book treatments. The spa specializes in holistic wellness approaches including IV therapy, hormone replacement, aesthetic treatments, and various regenerative medicine services.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client-side is built as a single-page application (SPA) using React with TypeScript. The architecture follows a component-based design pattern with these key characteristics:

- **React Router**: Uses Wouter for lightweight client-side routing between pages (Home, Services, About, Contact, Service Details)
- **UI Framework**: Implements shadcn/ui components built on Radix UI primitives for accessibility and consistency
- **Styling**: Uses Tailwind CSS with custom design tokens for a nature-inspired, wellness-focused aesthetic
- **State Management**: React Query (TanStack Query) handles server state management and data fetching
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

## Backend Architecture
The server follows a RESTful API design pattern built with Express.js:

- **API Layer**: Express.js server providing REST endpoints for services and special offers
- **Data Access**: Storage abstraction layer supporting both in-memory storage (development) and database integration
- **Request Logging**: Custom middleware for API request/response logging and performance monitoring
- **Error Handling**: Centralized error handling middleware for consistent error responses

## Data Storage Solutions
The application uses a flexible storage architecture:

- **Database**: PostgreSQL configured through Drizzle ORM for production data persistence
- **Schema Management**: Drizzle Kit for database migrations and schema management
- **Development Storage**: In-memory storage implementation for rapid development and testing
- **Type Safety**: Full TypeScript integration with database schema validation using Zod

## Design System
The application implements a comprehensive design system:

- **Component Library**: Reusable UI components following the shadcn/ui pattern
- **Theme System**: CSS custom properties for consistent color schemes and spacing
- **Typography**: Custom font stack optimized for wellness and healthcare content
- **Responsive Design**: Mobile-first approach with breakpoint-based layouts

## Service Management
The core business logic centers around healthcare service management:

- **Service Catalog**: Comprehensive service listings with categories, pricing, and detailed descriptions
- **Special Offers**: Dynamic promotional content management
- **Content Organization**: Services categorized by treatment type (Regenerative Medicine, Hormone Therapy, etc.)
- **Booking Integration**: Direct integration with external booking platform (Zenoti)

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting for production data storage
- **Drizzle ORM**: Type-safe database toolkit for schema management and queries

## UI and Styling
- **Radix UI**: Headless component primitives for accessibility-compliant UI elements
- **Tailwind CSS**: Utility-first CSS framework for rapid styling
- **Lucide React**: Icon library providing consistent iconography

## Data Fetching and Validation
- **TanStack React Query**: Server state management and caching
- **Zod**: TypeScript-first schema validation library
- **React Hook Form**: Performant form library with validation integration

## Development Tools
- **Vite**: Fast build tool and development server
- **ESBuild**: JavaScript bundler for production builds
- **TypeScript**: Static type checking across the entire application

## Third-Party Integrations
- **Zenoti**: External booking and appointment management system
- **Google Fonts**: Web font delivery for custom typography
- **Unsplash**: Stock photography service for service imagery

## Hosting and Deployment
- **Replit**: Development environment and potential hosting platform
- **Vercel/Netlify**: Production deployment options for static site hosting