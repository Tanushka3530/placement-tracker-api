# Placement Preparation Tracker API

A RESTful backend application built using **Java, Spring Boot, and MySQL** to help students organize and track their placement preparation activities.

## Project Overview

Placement Preparation Tracker is a backend application that allows students to manage their technical preparation, monitor daily study activities, track DSA problem-solving progress, and maintain company application details.

The application provides REST APIs for managing preparation data and a dashboard API to view overall progress.

## Technologies Used

- **Programming Language:** Java 25
- **Backend Framework:** Spring Boot 4.2.0
- **Database:** MySQL 8
- **ORM:** Spring Data JPA / Hibernate
- **API Architecture:** REST APIs
- **Data Format:** JSON
- **API Testing:** Postman
- **Build Tool:** Maven
- **Version Control:** Git and GitHub

## Features

### 1. Subject Tracker
- Add new subjects.
- View all subjects.
- Retrieve a subject by ID.
- Update subject details.
- Delete subjects.
- Track total and completed topics.

### 2. DSA Problem Tracker
- Add coding problems.
- Store problem name, topic, and difficulty.
- Track solved and unsolved problems.
- Update and delete problem records.

### 3. Daily Study Tracker
- Record daily study sessions.
- Store study date, hours, and activity.
- View and update study records.
- Delete study sessions.

### 4. Company Application Tracker
- Add companies.
- Track application status.
- Maintain the number of interview rounds.
- Update and delete company records.

### 5. Dashboard
Provides an overview of preparation progress, including:
- Total subjects.
- Total DSA problems.
- Solved problems.
- Solved problem percentage.
- Total study hours.
- Total companies tracked.

### 6. Validation and Exception Handling
- Validates incoming request data.
- Handles missing or invalid IDs.
- Returns appropriate HTTP error responses.
- Uses a centralized global exception handler.

## Project Architecture

The application follows a layered architecture:

```text
              Postman / API Client
                       |
                       v
                 Controller
                       |
                       v
                   Service
                       |
                       v
                  Repository
                       |
                       v
                  MySQL Database
```

**Layer Responsibilities:**

- **Controller:** Handles HTTP requests and responses.
- **Service:** Contains application business logic.
- **Repository:** Communicates with the database using Spring Data JPA.
- **Entity:** Represents database tables.
- **DTO:** Transfers dashboard response data.
- **Exception:** Handles application validation errors centrally.

## API Endpoints

Base URL: `http://localhost:8080`

| Module | HTTP Method | Endpoint | Description |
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
- Git
- Postman (for API testing)

### 1. Clone the Repository

```bash
git clone https://github.com/Tanushka3530/placement-tracker-api.git
```

### 2. Navigate to the Project Folder

```bash
cd placement-tracker-api
```

### 3. Create the MySQL Database

Open MySQL Workbench or the MySQL command line and execute:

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

Set the `DB_PASSWORD` environment variable to your local MySQL password.

For Windows PowerShell:

```powershell
$env:DB_PASSWORD="YOUR_MYSQL_PASSWORD"
```

Replace the placeholder locally. Never commit your actual database password.

### 5. Run the Application

For Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

The application will start at:

`http://localhost:8080`

### 6. Test Using Postman

Use Postman to send GET, POST, PUT, and DELETE requests to the endpoints listed above.

## Database Tables

The application uses the following MySQL tables:

- `subject`
- `dsa_problem`
- `study_session`
- `company`

Tables are created and updated automatically through Hibernate based on the entity classes.

## Future Enhancements

- User authentication and authorization.
- Frontend dashboard integration.
- Data visualization for preparation progress.
- Cloud deployment.

## Author

**Tanushka Kodale**

B.Tech – Information Technology

B V Raju Institute of Technology (BVRIT)

GitHub: [Tanushka3530](https://github.com/Tanushka3530)

## License

This project is developed for educational and learning purposes.