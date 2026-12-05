
# LifeLedger — Project Requirements

## 1. Project Overview

LifeLedger is a personal expiry and warranty management
application that helps users track important documents,
insurance policies, product warranties, and subscriptions.

The application provides a centralized dashboard where
users can manage records and monitor upcoming expiry dates.

## 2. Problem Statement

People often forget important expiry and renewal dates,
including:

- Vehicle insurance
- Pollution Under Control (PUC) certificates
- Driving licences
- Passports
- Product warranties
- Subscription renewals

Missing these dates can lead to penalties, unexpected
expenses, or interruptions in services.

LifeLedger aims to reduce this problem by providing one
place to manage these records and track their expiry dates.

## 3. Target Users

- Individuals managing personal documents
- Vehicle owners
- People tracking product warranties
- Users managing recurring subscriptions

## 4. Functional Requirements

### 4.1 User Authentication

- Users can register with their name, email, and password.
- Users can log in using their credentials.
- Users can log out securely.
- Users can access only their own records.

### 4.2 Record Management

- Users can create a new record.
- Users can view their records.
- Users can edit existing records.
- Users can delete records.
- Each record belongs to a category.

### 4.3 Record Information

Each record should support:

- Record title
- Category
- Description
- Issue date (optional)
- Expiry date
- Provider or issuer (optional)

### 4.4 Dashboard

- Display total records.
- Display active records.
- Display expired records.
- Display records expiring soon.
- Show upcoming expiry dates.

### 4.5 Search and Filtering

- Search records by title.
- Filter records by category.
- Filter records by expiry status.

### 4.6 Expiry Tracking

The system should calculate record status based on
the expiry date.

Initial statuses:

- Active
- Expiring Soon
- Expired

### 4.7 Reminders

- Identify records approaching their expiry dates.
- Display upcoming reminders on the dashboard.

## 5. Non-Functional Requirements

### Security
- Passwords must be securely hashed.
- Protected API routes must require authentication.
- Users must not access another user's records.
- Sensitive credentials must not be committed to Git.

### Performance
- API responses should be reasonably fast.
- Database queries should retrieve only necessary data.

### Usability
- The interface should be beginner-friendly.
- The application should work on desktop and mobile.
- Forms should provide clear validation messages.

### Maintainability
- Frontend and backend code should be modular.
- API routes and business logic should be organized.
- Code should follow consistent naming conventions.

## 6. MVP Scope

The first release will include:

1. User registration and login
2. Authentication and protected routes
3. Dashboard
4. Create, read, update, and delete records
5. Categories
6. Expiry status calculation
7. Search and filtering
8. Upcoming expiry reminders

## 7. Future Enhancements

Features considered for later releases:

- Email notifications
- File and document uploads
- Family or shared accounts
- Recurring subscription tracking
- Advanced notification preferences

These features are not part of the initial MVP.

## 8. Technology Stack

### Frontend
- React
- JavaScript
- Vite
- Tailwind CSS

### Backend
- Node.js
- Express.js

### Database
- PostgreSQL
- Prisma ORM

### Development Tools
- Visual Studio Code
- Git and GitHub
- Postman

### Deployment
- Vercel (Frontend)
- Render (Backend)
- Neon (PostgreSQL database)

## 9. Project Development Approach

Development will follow an incremental approach:

1. Requirements and planning
2. Database design
3. Backend development
4. API testing
5. Frontend development
6. Frontend and backend integration
7. Testing and bug fixing
8. Deployment

## 10. Project Status

Currently in the planning and initial setup phase.
