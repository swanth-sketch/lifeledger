# LifeLedger — Database Design

## 1. Database Overview

LifeLedger uses PostgreSQL as its relational database.

The initial database design contains two primary tables:

1. **Users** — Stores registered user account information.
2. **Records** — Stores documents, insurance policies, warranties, and subscriptions belonging to users.

## 2. Database Relationships

A user can have multiple records, but each record belongs to exactly one user.

**Relationship:** One-to-Many (Users → Records)

The `Records.userId` column references the `Users.id` primary key.

This ensures that every record is associated with its owner.