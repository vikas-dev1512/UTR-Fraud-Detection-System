# 🔐 UTR Fraud Detection System

### Secure Payment Verification & Suspicious Transaction Management Platform

A full-stack, role-based web application designed to help college staff manage, search, verify and monitor student payment/UTR records while identifying suspicious or duplicate transactions.

---

## 🎯 Problem Statement

Manual verification of student payment records can lead to:

- Duplicate UTR submissions
- Incorrect payment details
- Difficult transaction tracking
- Delayed identification of suspicious records
- Unauthorized access to payment information
- Lack of centralized payment monitoring

The **UTR Fraud Detection System** provides a centralized platform where authorized college staff can manage payment records, search transactions and handle suspicious payment cases through a controlled workflow.

---

## ✨ Key Features

### 🔐 Authentication & Security
- JWT-based authentication
- Role-based access control
- Protected backend APIs
- Role-specific dashboard access
- Branch-based teacher access

### 💳 Payment & UTR Management
- Payment / UTR entry
- UTR search
- Complete transaction detail viewing
- Duplicate UTR detection
- Payment status management
- Payment filtering and statistics
- CSV export

### 🚨 Fraud Management
- Suspicious transaction identification
- Fraud marking workflow
- Administrative review
- Fraud correction / resolution workflow

### ⚡ Real-Time Updates
- WebSocket communication
- STOMP messaging
- Real-time payment status updates
- Live UI feedback

### 🖥️ Dashboard
- Teacher dashboard
- Admin dashboard
- Super Admin access
- Responsive interface
- Toast notifications
- Interactive transaction monitoring

---

## 🏗️ System Architecture

```text
                    ┌──────────────────────────┐
                    │       React Frontend     │
                    │                          │
                    │ Teacher / Admin /        │
                    │ Super Admin Dashboards   │
                    └────────────┬─────────────┘
                                 │
                           REST / Axios
                                 │
                                 ▼
                    ┌──────────────────────────┐
                    │      Spring Boot API     │
                    │                          │
                    │ Authentication           │
                    │ Authorization            │
                    │ Payment APIs             │
                    │ Fraud Workflow           │
                    └────────────┬─────────────┘
                                 │
                           JPA / Hibernate
                                 │
                                 ▼
                    ┌──────────────────────────┐
                    │          MySQL           │
                    │      UTR / Payment DB    │
                    └──────────────────────────┘

              WebSocket / STOMP
                       │
                       ▼
               Real-Time UI Updates



