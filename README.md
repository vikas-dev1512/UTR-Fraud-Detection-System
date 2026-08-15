UTR Fraud Detection System

A role-based web application for managing, searching, monitoring, and identifying suspicious UTR/payment records within a college payment-verification workflow.

Problem Statement

Manual verification of student payment records can lead to duplicate submissions, incorrect UTR details, delayed fraud identification, and difficulty tracking payment status.

The UTR Fraud Detection System provides a centralized platform where authorized college staff can securely manage payment records, search UTRs, verify transaction information, and flag suspicious transactions.

Main Features
JWT-based authentication
Role-based access control
Teacher and administrator dashboards
Branch-based teacher access
Payment/UTR entry
UTR search and complete transaction details
Duplicate UTR detection
Fraud marking and correction workflow
Real-time payment status updates
Payment filtering and statistics
CSV export
Responsive dashboard interface
Toast notifications and interactive UI feedback
Tech Stack
Frontend
React.js
React Router
Axios
Tailwind CSS
Framer Motion
Recharts
STOMP / SockJS
React Hot Toast
PapaParse
FileSaver
Backend
Java
Spring Boot
Spring Data JPA
Spring Security
JWT authentication
WebSocket / STOMP
Maven
Database
MySQL

System Architecture
                 ┌──────────────────────┐
                 │      React UI        │
                 │  Teacher / Admin     │
                 └──────────┬───────────┘
                            │
                         Axios
                            │
                            ▼
                 ┌──────────────────────┐
                 │    Spring Boot API   │
                 │                      │
                 │ Authentication       │
                 │ Authorization        │
                 │ Payment APIs         │
                 │ Fraud Workflow       │
                 └──────────┬───────────┘
                            │
                         JPA / Hibernate
                            │
                            ▼
                 ┌──────────────────────┐
                 │       MySQL          │
                 │    UTR Database      │
                 └──────────────────────┘

                 WebSocket / STOMP
                         │
                         ▼
                Real-time UI Updates

                User Roles and Permissions
SUPER_ADMIN
Highest-level administrative access
Administrative management and monitoring
ADMIN
View payment records
Search transactions
Monitor payment status
Handle fraud correction/update workflow
View administrative statistics
TEACHER
Access teacher dashboard
Enter payment information
Search UTR records
View transaction details
Work with records belonging to the teacher's assigned branch
Flag suspicious transactions as fraud
Authentication and Authorization

The application uses JWT-based authentication.

After successful login, the authenticated user's role and relevant branch information are used to control access to application functionality.

Protected backend APIs require an authentication token.

Role-based access prevents unauthorized users from accessing administrative functionality.

Fraud Detection Workflow

Payment / UTR Entry
        ↓
Duplicate UTR Check
        ↓
Transaction Stored
        ↓
Teacher / Admin Searches UTR
        ↓
Transaction Details Displayed
        ↓
Suspicious Record?
      /     \
    YES      NO
     ↓        ↓
Mark Fraud   SAFE
     ↓
Admin Review
     ↓
Correction / Resolution   

