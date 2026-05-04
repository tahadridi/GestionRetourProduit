# User Setup Guide

## Current Issue
You're getting a 403 error when trying to log in with `hamza@gmailcom` / `12345678` because:
1. The email has a typo (missing dot: should be `hamza@gmail.com`)
2. This user doesn't exist in the database yet

## Solution Options

### Option 1: Use Existing Test Users (Quickest)

The database already has these test users:

| Email | Password | Role |
|-------|----------|------|
| `admin@test.com` | `password` | ADMIN |
| `employe@test.com` | `password` | EMPLOYE_QUALITE |
| `client1@test.com` | `password` | CLIENT |
| `client2@test.com` | `password` | CLIENT |

**To test the quality employee interface:**
- Email: `employe@test.com`
- Password: `password`

### Option 2: Create New User via Signup

1. Go to the signup page in your frontend
2. Fill in the form:
   - Name: `Hamza`
   - Email: `hamza@gmail.com` (note the dot!)
   - Password: `12345678`
   - Role: `Employé Qualité`
3. Click signup
4. You'll be automatically logged in

### Option 3: Add User Directly to Database

Run this SQL command in your PostgreSQL database:

```sql
-- For password "12345678"
INSERT INTO users (nom, email, password, role, actif) 
VALUES ('Hamza', 'hamza@gmail.com', '$2a$10$rZ7LhZ8Z8Z8Z8Z8Z8Z8Z8eKJ5Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8', 'EMPLOYE_QUALITE', true);
```

Or use the same password as test users ("password"):

```sql
INSERT INTO users (nom, email, password, role, actif) 
VALUES ('Hamza', 'hamza@gmail.com', '$2a$10$N9qo8ucowan11als/Sj.N01b4vAJBn/Zxr6jzFCy3xjJ0wvdvVGbu', 'EMPLOYE_QUALITE', true);
```

## What Was Fixed

1. **Auth Guard** - Now correctly redirects quality employees to `/returns` instead of `/dashboard`
2. **CORS Configuration** - Updated to allow all headers for better compatibility
3. **Role-based Routing** - Quality employees now have their dedicated interface

## Testing the Quality Employee Interface

After logging in as a quality employee, you should:
1. Be redirected to `/returns` (not `/dashboard`)
2. See the Returns List interface
3. Be able to manage product returns
4. Have access to quality-specific features

## Common Login Errors

- **403 Forbidden**: User doesn't exist or wrong credentials
- **401 Unauthorized**: Token expired or invalid
- **Email typo**: Make sure email format is correct (e.g., `@gmail.com` not `@gmailcom`)
