# Overview

This is a Face Distance Monitor web application that uses real-time camera detection to monitor how close a user's face is to their screen. The app provides customizable vibration alerts and visual feedback to promote healthy screen viewing habits. It's built as a full-stack application with a React frontend and Express backend, using PostgreSQL for data persistence and shadcn/ui for the component library.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The client-side is built with **React 18** and **TypeScript**, using a modern component-based architecture:

- **Routing**: Uses `wouter` for lightweight client-side routing
- **State Management**: Combines React's built-in state with **TanStack Query** for server state management
- **UI Framework**: Built on **shadcn/ui** components with **Radix UI** primitives and **Tailwind CSS** for styling
- **Camera Integration**: Custom hooks manage camera access and face detection through browser APIs
- **Real-time Processing**: Face detection simulates distance calculation using camera feed analysis

The frontend follows a clean separation with:
- Custom hooks for camera, face detection, and device vibration APIs
- Reusable UI components for settings, distance display, and camera preview
- Form handling with **React Hook Form** and **Zod** validation

## Backend Architecture

The server uses **Express.js** with **TypeScript** in a RESTful API design:

- **HTTP Framework**: Express with custom middleware for logging and error handling
- **Database Layer**: **Drizzle ORM** for type-safe database operations with PostgreSQL
- **Storage Pattern**: Abstract storage interface allowing for both in-memory and database implementations
- **API Design**: Simple REST endpoints for user settings management

The backend implements a clean architecture with:
- Route handlers separated from business logic
- Storage abstraction layer for data persistence
- Type-safe schema definitions shared between client and server

## Data Storage Solutions

**Database**: **PostgreSQL** configured through Drizzle ORM with:
- **Neon Database** as the serverless PostgreSQL provider
- Type-safe schema definitions using Drizzle's table builders
- Migration system for database version control
- Shared TypeScript types between frontend and backend

**Data Models**:
- User settings table storing vibration preferences, thresholds, and app configuration
- Schema validation using **Zod** for runtime type checking

## Authentication and Authorization

Currently implements a **simplified user system**:
- Uses a default user ID approach for demo purposes
- No authentication layer implemented
- All users share the same settings context
- Ready for extension to support multiple users with proper auth

## Development and Build System

**Build Tools**:
- **Vite** for fast frontend development and building
- **esbuild** for server-side bundling
- **TypeScript** compiler for type checking across the entire stack

**Development Features**:
- Hot module replacement in development
- Shared TypeScript configuration
- Path aliases for clean imports
- Replit-specific development tooling integration

The application is structured as a monorepo with shared code between client and server, enabling type safety across the full stack while maintaining clear separation of concerns.

# External Dependencies

## Database Services
- **Neon Database** - Serverless PostgreSQL database hosting
- **PostgreSQL** - Primary database engine for data persistence

## UI and Styling
- **shadcn/ui** - React component library built on Radix UI
- **Radix UI** - Headless UI primitives for accessible components
- **Tailwind CSS** - Utility-first CSS framework for styling
- **Lucide React** - Icon library for consistent iconography

## Development and Build Tools
- **Vite** - Frontend build tool and development server
- **esbuild** - Fast JavaScript bundler for server builds
- **TypeScript** - Type system for enhanced developer experience
- **Drizzle Kit** - Database migration and introspection tools

## Runtime Libraries
- **TanStack Query** - Server state management and caching
- **React Hook Form** - Form state management and validation
- **Zod** - Runtime type validation and schema definition
- **wouter** - Lightweight client-side routing
- **date-fns** - Date manipulation utilities

## Browser APIs
- **MediaDevices API** - Camera access for face detection
- **Vibration API** - Device haptic feedback for alerts
- **Canvas API** - Image processing for face detection simulation

## Development Environment
- **Replit** - Cloud development environment with integrated tooling
- **Node.js** - JavaScript runtime for server execution
- **tsx** - TypeScript execution for development server