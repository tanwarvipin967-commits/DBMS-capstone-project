# Database Architecture (MongoDB)

## Why no SQL scripts?
MongoDB is a NoSQL document database. SQL table scripts, relational joins and SQL stored procedures do not apply directly. This project uses Mongoose schemas, references, indexes, validation, aggregation pipelines and multi-document transactions where supported by the MongoDB deployment.

## Collections
1. `users` – authentication, role and password hash.
2. `categories` – book categories.
3. `books` – bibliographic information and total/available copy counts.
4. `members` – library member profile linked to a user.
5. `loans` – issue/return history, book and member references.
6. `reservations` – reservation queue and status.
7. `fines` – fine amount, payment status and linked loan.
8. `auditlogs` – important actions and actor.

## Relationships (logical ER diagram)
```mermaid
erDiagram
  USERS ||--o| MEMBERS : "has profile"
  USERS ||--o{ AUDITLOGS : "performs"
  CATEGORIES ||--o{ BOOKS : "classifies"
  BOOKS ||--o{ LOANS : "borrowed in"
  MEMBERS ||--o{ LOANS : "borrows"
  BOOKS ||--o{ RESERVATIONS : "reserved"
  MEMBERS ||--o{ RESERVATIONS : "places"
  LOANS ||--o| FINES : "may generate"
  MEMBERS ||--o{ FINES : "owes"
```

## Main document shapes

### books
`_id`, `title`, `isbn` (unique), `authors[]`, `publisher`, `category` (ObjectId ref), `publishedYear`, `shelfLocation`, `totalCopies`, `availableCopies`, `description`, timestamps.

### members
`_id`, `user` (User ref), `memberCode` (unique), `department`, `course`, `yearOfStudy`, `phone`, `address`, `membershipStatus`, `joinedAt`, timestamps.

### loans
`_id`, `book` (Book ref), `member` (Member ref), `issuedBy` (User ref), `returnedTo` (User ref), `issueDate`, `dueDate`, `returnDate`, `status`, `fineAmount`, timestamps.

### reservations
`_id`, `book` (Book ref), `member` (Member ref), `reservationDate`, `status`, `queueNumber`, timestamps.

### fines
`_id`, `loan` (Loan ref), `member` (Member ref), `amount`, `paidAmount`, `status`, `reason`, timestamps.

## Integrity rules
- ISBN and member code are unique.
- `availableCopies` cannot be negative and cannot exceed `totalCopies`.
- Only active members can borrow.
- A book can only be issued if an available copy exists.
- A member can have at most 5 active loans.
- A loan can only be returned once.
- Fine balance is `amount - paidAmount`.
- Passwords are hashed with bcrypt; JWT protects private API routes.

## MongoDB modelling notes
References are used for entities with independent lifecycles (books, members, loans). Embedded arrays are used for authors because a short author list belongs naturally to a book record. The dashboard uses aggregation queries for totals and recent activity.
