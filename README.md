# IngeniLearn - Numerical Worksheet Management System

This is a Next.JS application for **IngeniLearn**, an interactive self-study platform for engineering students. This application provides tools for administrators and instructors to create, manage, and deploy numerical problems and interactive lessons.

## Core Features

- **Role-Based Access Control**: Secure login for different user roles (Student, Instructor, Admin, Superadmin) with distinct permissions.
- **Numerical Problem Editor**: A rich, validated editor for creating complex numerical problems with multiple steps, given data, and various answer types.
- **Live Preview**: Instantly see how a problem will appear to students and teachers, and test validation logic in real-time.
- **Version History**: Track changes to numerical problems and restore previous versions.
- **PDF Export**: Generate student worksheets and teacher answer keys directly from the editor.
- **User & Lesson Management**: Admins can manage users, lessons, and view student analytics.

## Tech Stack

- **Framework**: Next.js (App Router)
- **UI**: React, TypeScript, Tailwind CSS, ShadCN UI
- **State Management**: React Context & Hooks
- **Validation**: Zod
- **Drag-and-Drop**: React DnD

## Getting Started

### 1. Installation

Install the necessary dependencies:

```bash
npm install
```

### 2. Running the Development Server

To run the application in development mode with hot-reloading:

```bash
npm run dev
```

The application will be available at `http://localhost:9002`.

### Default User Credentials

You can use the following pre-configured users to log in:

- **Superadmin**: `superadmin@gmail.com` (password: `123456`)
- **Admin**: `admin@gmail.com` (password: `123456`)
- **Student**: `student@ingenilearn.com` (password: `password123`)

## Building for Production

To create a production-optimized build of the application:

```bash
npm run build
```

This command compiles the application and outputs the final assets to the `.next` directory.

## Running in Production

After building the application, you can start the production server with the following command:

```bash
npm run start
```

This will start the Node.js server that serves the optimized application. It is recommended to use a process manager like PM2 or to run this within a containerized environment (e.g., Docker) for production deployments.
