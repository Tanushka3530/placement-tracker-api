# Placement Preparation Tracker

A full-stack web application designed to help students organize, manage, and track their placement preparation activities. The application combines a **React.js frontend** with a **Java Spring Boot REST API** and **MySQL database** to provide a centralized platform for monitoring preparation progress.

## Project Overview

Placement Preparation Tracker helps students manage their technical preparation, track daily study activities, monitor DSA problem-solving progress, and maintain company application details.

The application provides an interactive dashboard to view overall preparation progress and uses REST APIs to communicate between the frontend and backend.

## Technology Stack

### Frontend
- **Library:** React.js
- **Build Tool:** Vite
- **HTTP Client:** Axios
- **Icons:** Lucide React
- **Charts:** Recharts

### Backend
- **Programming Language:** Java 25
- **Framework:** Spring Boot 4.2.0
- **Database:** MySQL 8
- **ORM:** Spring Data JPA / Hibernate
- **API Architecture:** RESTful APIs
- **Data Format:** JSON
- **Build Tool:** Maven

### Development Tools
- Postman – API testing
- Git and GitHub – Version control
- VS Code / IntelliJ IDEA – Development

## Features

### 1. Dashboard
Provides an overview of placement preparation progress, including:
- Total subjects.
- Total DSA problems.
- Solved and unsolved problems.
- Solved problem percentage.
- Total study hours.
- Total companies tracked.
- Visual representation of preparation progress.

### 2. Subject Tracker
- Add new subjects.
- View all subjects.
- Retrieve individual subject details.
- Update and delete subjects.
- Track total and completed topics.

### 3. DSA Problem Tracker
- Add coding problems.
- Store problem name, topic, and difficulty.
- Track solved and unsolved problems.
- Update and delete problem records.

### 4. Daily Study Tracker
- Record daily study sessions.
- Store study date, hours, and activity.
- View and update study records.
- Delete study sessions.
- Monitor overall study hours.

### 5. Company Application Tracker
- Add companies.
- Track application status.
- Maintain the number of interview rounds.
- Update and delete company records.

### 6. Backend Validation and Exception Handling
- Validates incoming request data.
- Handles missing or invalid IDs.
- Returns appropriate HTTP error responses.
- Uses a centralized global exception handler.

## Project Architecture

The application follows a layered backend architecture with a React frontend communicating through REST APIs.

```text
             React Frontend
                   |
                   v
              Axios Client
                   |
                   v
             REST Controllers
                   |
                   v
              Service Layer
                   |
                   v
            Repository Layer
                   |
                   v
             MySQL Database
```

### Backend Layer Responsibilities

- **Controller:** Handles HTTP requests and responses.
- **Service:** Contains application business logic.
- **Repository:** Communicates with the database using Spring Data JPA.
- **Entity:** Represents database tables.
- **DTO:** Transfers dashboard response data.
- **Exception:** Handles application validation errors centrally.

### Frontend Responsibilities

- **React:** Builds the user interface using reusable components.
- **Vite:** Provides the frontend development environment.
- **Axios:** Sends HTTP requests to the Spring Boot backend.
- **Lucide React:** Provides interface icons.
- **Recharts:** Displays preparation progress through charts.

## API Endpoints

Backend Base URL: `http://localhost:8080`

| Module | Method | Endpoint | Description |
|---|---|---|---|
| Test | GET | `/api/test` | Check API status |
| Subjects | POST | `/api/subjects` | Add subject |
| Subjects | GET | `/api/subjects` | Get all subjects |
| Subjects | GET | `/api/subjects/{id}` | Get subject by ID |
| Subjects | PUT | `/api/subjects/{id}` | Update subject |
| Subjects | DELETE | `/api/subjects/{id}` | Delete subject |
| DSA | POST | `/api/dsa` | Add DSA problem |
| DSA | GET | `/api/dsa` | Get all problems |
| DSA | GET | `/api/dsa/{id}` | Get problem by ID |
| DSA | PUT | `/api/dsa/{id}` | Update problem |
| DSA | DELETE | `/api/dsa/{id}` | Delete problem |
| Study | POST | `/api/study` | Add study session |
| Study | GET | `/api/study` | Get all sessions |
| Study | GET | `/api/study/{id}` | Get session by ID |
| Study | PUT | `/api/study/{id}` | Update session |
| Study | DELETE | `/api/study/{id}` | Delete session |
| Companies | POST | `/api/companies` | Add company |
| Companies | GET | `/api/companies` | Get all companies |
| Companies | GET | `/api/companies/{id}` | Get company by ID |
| Companies | PUT | `/api/companies/{id}` | Update company |
| Companies | DELETE | `/api/companies/{id}` | Delete company |
| Dashboard | GET | `/api/dashboard` | Get preparation summary |

## Sample API Requests

### Add a Subject

**POST** `/api/subjects`

```json
{
  "name": "Java",
  "totalTopics": 20,
  "completedTopics": 12
}
```

### Add a DSA Problem

**POST** `/api/dsa`

```json
{
  "problemName": "Two Sum",
  "topic": "Arrays",
  "difficulty": "Easy",
  "solved": true
}
```

### Add a Study Session

**POST** `/api/study`

```json
{
  "studyDate": "2026-11-28",
  "hours": 2.5,
  "activity": "Java and DSA"
}
```

### Add a Company

**POST** `/api/companies`

```json
{
  "companyName": "Mivada",
  "applicationStatus": "Applied",
  "interviewRounds": 1
}
```

### Get Dashboard Data

**GET** `/api/dashboard`

Example response:

```json
{
  "solvedPercentage": 50.0,
  "solvedProblems": 2,
  "totalCompanies": 3,
  "totalDsaProblems": 4,
  "totalStudyHours": 7.0,
  "totalSubjects": 3
}
```

## Installation and Setup

### Prerequisites

Make sure the following are installed:

- Java JDK 25
- MySQL Server 8
- Node.js and npm
- Git
- Postman (optional, for API testing)

### 1. Clone the Repository

```bash
git clone https://github.com/Tanushka3530/placement-tracker-api.git
```

### 2. Navigate to the Project Folder

```bash
cd placement-tracker-api
```

### 3. Create the MySQL Database

Open MySQL Workbench or MySQL command line and execute:

```sql
CREATE DATABASE placement_tracker;
```

### 4. Configure Database Connection

Open:

`src/main/resources/application.properties`

Configure the database settings:

```properties
spring.application.name=placement-tracker-api

spring.datasource.url=jdbc:mysql://localhost:3306/placement_tracker
spring.datasource.username=root
spring.datasource.password=${DB_PASSWORD}

spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
```

Set your `DB_PASSWORD` environment variable.

For Windows PowerShell:

```powershell
$env:DB_PASSWORD="YOUR_MYSQL_PASSWORD"
```

Never commit your actual database password.

### 5. Run the Backend

For Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

The backend will start at:

`http://localhost:8080`

### 6. Run the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the required dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

The frontend will be available at:

`http://localhost:5173/`

Make sure the backend is running before using the frontend features that require API communication.

## Database Tables

The application uses the following MySQL tables:

- `subject`
- `dsa_problem`
- `study_session`
- `company`

Tables are created and updated automatically through Hibernate based on the entity classes.

## Future Enhancements

- User authentication and authorization.
- Cloud deployment.
- Improved analytics and preparation insights.
- Additional progress tracking features.

## Author

**Tanushka Kodale**

B.Tech – Information Technology  
B V Raju Institute of Technology (BVRIT)

GitHub: [Tanushka3530](https://github.com/Tanushka3530)

## License

This project is developed for educational and learning purposes.
