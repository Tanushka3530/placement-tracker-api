# Placement Preparation Tracker

A full-stack web application designed to help students organize and track their placement preparation activities in one place.

The application allows users to manage their technical subjects, DSA practice, daily study sessions and company applications. It also supports multiple users with secure authentication and individual data management.

## Features

### User Authentication
- User registration and login.
- JWT-based authentication.
- Secure access to protected API endpoints.
- Individual data isolation for every user.

### Dashboard
- Overview of placement preparation progress.
- Subject, DSA, study session and company statistics.
- Getting Started checklist for new users.
- Personalized dashboard based on user activity.

### Subject Tracker
- Add, update and delete subjects.
- Track total and completed topics.
- Monitor subject-wise preparation progress.

### DSA Tracker
- Record coding problems.
- Organize problems by topic and difficulty.
- Track solved and unsolved problems.

### Study Tracker
- Record daily study sessions.
- Track study hours and activities.
- View study progress and weekly statistics.

### Company Tracker
- Maintain a list of companies.
- Track application status.
- Record interview rounds.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Java 25, Spring Boot 4.2.0 |
| Database | MySQL 8 |
| ORM | Spring Data JPA, Hibernate |
| Authentication | Spring Security, JWT |
| API | RESTful APIs, JSON |
| Build Tool | Maven |
| API Testing | Postman |
| Version Control | Git, GitHub |

## Project Structure

```text
placement-tracker-api/
│
├── frontend/
│   ├── src/
│   │   ├── AuthGate.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── App.jsx
│   │   ├── Subjects.jsx
│   │   ├── DsaTracker.jsx
│   │   ├── StudyTracker.jsx
│   │   ├── CompanyTracker.jsx
│   │   └── api.js
│   ├── package.json
│   └── index.html
│
├── src/
│   ├── main/
│   │   ├── java/com/placementtracker/
│   │   │   ├── config/
│   │   │   ├── controller/
│   │   │   ├── dto/
│   │   │   ├── entity/
│   │   │   ├── exception/
│   │   │   ├── repository/
│   │   │   └── service/
│   │   └── resources/
│   │       └── application.properties
│   └── test/
│
├── pom.xml
└── README.md
```

## Prerequisites

Install the following before running the project:

- Java JDK 25
- Maven 3.10 or compatible version
- MySQL Server 8
- Node.js and npm
- Git

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Tanushka3530/placement-tracker-api.git
```

Navigate into the project:

```bash
cd placement-tracker-api
```

### 2. Configure the MySQL Database

Start MySQL and execute:

```sql
CREATE DATABASE placement_tracker;
```

Update the database configuration in:

`src/main/resources/application.properties`

```properties
spring.application.name=placement-tracker-api

spring.datasource.url=jdbc:mysql://localhost:3306/placement_tracker
spring.datasource.username=root
spring.datasource.password=${DB_PASSWORD}

spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true

jwt.secret=${JWT_SECRET}
jwt.expiration=86400000
```

### 3. Configure Environment Variables

Set your MySQL password and JWT secret before starting the backend.

On Windows CMD:

```cmd
set "DB_PASSWORD=your_mysql_password"
set "JWT_SECRET=your_long_random_secret"
```

Replace the placeholders with your own values.

Do not upload actual passwords or JWT secrets to GitHub.

### 4. Run the Backend

From the main project directory:

```bash
mvn spring-boot:run
```

The backend will run at:

`http://localhost:8080`

### 5. Run the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will run at:

`http://localhost:5173`

Open the frontend URL in your browser to use the application.

## API Endpoints

The backend exposes REST APIs for the following modules:

| Module | Endpoint | Operations |
|---|---|---|
| Authentication | `/api/auth/register` | Register |
| Authentication | `/api/auth/login` | Login |
| User | `/api/users/me` | Get current user |
| Dashboard | `/api/dashboard` | Get dashboard statistics |
| Subjects | `/api/subjects` | CRUD operations |
| DSA | `/api/dsa` | CRUD operations |
| Study | `/api/study` | CRUD operations |
| Companies | `/api/companies` | CRUD operations |
| Test | `/api/test` | API health check |

Protected endpoints require a valid JWT token.

## Security and Data Management

- JWT-based authentication for protected resources.
- Spring Security for API access control.
- User-specific data associations.
- Each authenticated user can access and manage their own preparation records.
- Environment variables are used for sensitive configuration.

## Future Enhancements

- Progress analytics and visual reports.
- Calendar-based study planning.
- Placement preparation reminders.
- Exportable progress reports.
- Additional interview preparation modules.

## Author

**Tanushka Kodale**

B.Tech – Information Technology

GitHub: [Tanushka3530](https://github.com/Tanushka3530)

---

*Built to make placement preparation more organized, measurable and consistent.*