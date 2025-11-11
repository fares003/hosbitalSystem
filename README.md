# Hospital Management System

## Overview
This is a comprehensive hospital management system built with Next.js, TypeScript, and Google Sheets as the database. It supports different user roles (patients, doctors, nurses, admin) with role-based access control.

## Features
- 🔐 **Authentication System**: Secure login/signup with JWT tokens
- 👥 **Multi-Role Support**: Different interfaces for patients, doctors, nurses, and administrators
- 📊 **Dashboard**: Role-specific dashboards with relevant information
- 📋 **Google Sheets Integration**: Uses Google Sheets as a database for easy data management
- 🎨 **Modern UI**: Built with Tailwind CSS and Radix UI components
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile devices

## Tech Stack
- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI + Custom Components
- **Database**: Google Sheets API
- **Authentication**: JWT + bcrypt
- **Form Handling**: React Hook Form + Zod validation

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Google Sheets Setup
1. Create a new Google Spreadsheet
2. Create a Google Cloud Project and enable the Google Sheets API
3. Create a service account and download the JSON credentials
4. Share your spreadsheet with the service account email
5. Copy the spreadsheet ID from the URL

### 3. Environment Variables
Copy `.env.example` to `.env.local` and fill in your values:
```bash
cp .env.example .env.local
```

Fill in the following variables:
- `GOOGLE_SPREADSHEET_ID`: Your Google Sheets ID
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`: Service account email
- `GOOGLE_PRIVATE_KEY`: Service account private key
- `JWT_SECRET`: A secure random string for JWT signing

### 4. Run the Application
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Project Structure
```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   └── auth/          # Authentication endpoints
│   ├── auth/              # Authentication pages
│   │   ├── login/         # Login page
│   │   └── signup/        # Signup page
│   ├── dashboard/         # Dashboard page
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx          # Home page
├── components/
│   └── ui/               # Reusable UI components
├── lib/                  # Utility functions
│   ├── auth.ts           # Authentication utilities
│   ├── google-sheets.ts  # Google Sheets integration
│   └── utils.ts          # General utilities
└── types/                # TypeScript type definitions
```

## User Roles

### Patient
- View personal medical records
- Book appointments
- View prescriptions
- Update profile information

### Doctor
- View patient list
- Manage appointments
- Create medical records
- Write prescriptions

### Nurse
- Assist with patient care
- View assigned patients
- Manage medications
- Record vital signs

### Admin
- Manage all users
- View system statistics
- Manage hospital operations
- Access all data

## Security Features
- Password hashing with bcrypt
- JWT token-based authentication
- Role-based access control
- Input validation with Zod
- Protected API routes

## Getting Started

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
