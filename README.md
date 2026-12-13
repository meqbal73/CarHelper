# CarHelper

## Description 
CarHelper is a web app we are building to help car owners easily figure out what is wrong with their cars, understand those confusing dashboard warning lights, and get a clear idea of repair and resale prices.


## Features
- ***Image-Based Diagnosis:*** Users take a photo of a warning light, and the AI instantly identifies the problem.
- ***Repair Cost Estimation:*** Estimates repair prices for the Saudi market so users do not pay too much.
- ***Car Resale Valuation:*** Calculates a fair resale price based on the car's current shape.
- ***Problem Analysis:*** Describe the symptoms in words and get possible causes and advice.
- ***History:*** Every result is saved to your profile, with search, filtering and delete (one item, selected items or all).
- ***Interactive Honda Accord:*** A 3D-tilting car picture on the home page with clickable points that explain each part.

# Tech Stack
- **Backend:** Java, Spring Boot
- **Frontend:** React.js, HTML, CSS, JavaScript
- **Database:** MySQL
- **Testing:** JUnit
- **AI Integration:** AI Package, API Adapter

## Live Demo

- **Website:** https://carhelper.onrender.com (free plan: the first visit after a quiet period can take about a minute to wake up)
- **Video demo:** _add your video link here_
- **Report, presentation and proposal:** see the [`docs`](docs) folder

## Team

| Member | Role |
|---|---|
| Abdulelah | Project Manager + Backend Developer |
| Mohand | Frontend Developer (UI/UX) |

## Main Features (Course Requirements)

| Requirement | Where it is |
|---|---|
| Registration & login | `pages/SignUp.jsx`, `pages/Login.jsx`, `AuthController` |
| Secure passwords | BCrypt hashing in `AuthService` (old plain-text passwords are upgraded on login) |
| Session management | Login returns a token; the frontend sends it as `Authorization: Bearer <token>`; logout clears it on the server |
| Profile management | `pages/Profile.jsx` – change username and password (`PUT /api/profile/{id}`) |
| Protected routes | `components/ProtectedRoute.jsx` – guests are redirected to `/login` and sent back after login |
| React Router | `App.js` – `BrowserRouter`, `Routes`, nested guard routes, 404 page |
| External APIs | Groq, DeepSeek and Google Gemini AI (called from the Spring Boot backend) |
| Loading & errors | Spinner + friendly error messages (`api/api.js`, `components/FormFeedback.jsx`) |
| Form validation | `utils/validation.js` on the client + the same checks on the server |
| Search & filtering | Profile history: text search, filter by feature, sort by date |
| Data persistence | MySQL (users, history) + localStorage (session, theme, language) |
| Performance | Pages are code-split with `React.lazy` + `Suspense`; `useMemo` for history filtering |
| Tests | 23 backend tests (JUnit) + 17 frontend tests (Jest / React Testing Library) |
| Responsive & accessible | CSS media queries, `aria-*` labels, keyboard focus styles, Arabic / English + RTL |

## Pages and Routes

| Route | Access | Page |
|---|---|---|
| `/` | Public | Home |
| `/login`, `/signup`, `/forgot-password` | Guests only | Authentication |
| `/profile` | Logged in | Profile, settings and history |
| `/image` | Logged in | Image diagnosis |
| `/symptoms` | Logged in | Problem analysis |
| `/repair` | Logged in | Repair cost estimator |
| `/resale` | Logged in | Car valuation |

## Installation

### Requirements
- Java **17+** and Maven (or the included `mvnw`)
- Node.js **18+** and npm
- MySQL 8

### 1. Database
```sql
CREATE DATABASE carhelper;
```

### 2. Backend (Spring Boot)
```bash
cd CarHelper
cp src/main/resources/DefaultApplication.properties src/main/resources/application.properties
```
Fill in `application.properties`, for example:
```properties
server.port=8080
spring.datasource.url=jdbc:mysql://localhost:3306/carhelper
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD
spring.jpa.hibernate.ddl-auto=update
ai.api.key=YOUR_GEMINI_KEY
groq.api.key=YOUR_GROQ_KEY
deepseek.api.key=YOUR_DEEPSEEK_KEY
```
Then run:
```bash
./mvnw spring-boot:run
```
Run the tests with `./mvnw test`.

### 3. Frontend (React)
```bash
cd frontend
npm install
cp .env.example .env.local   # set REACT_APP_API_URL if the backend is not on localhost:8080
npm start
```
The app opens at http://localhost:3000.
Run the frontend tests with `npm test`.

## Usage

1. **Sign up** with a username, email and a password of at least 8 characters, then **log in**.
2. Choose a service on the home page: image analysis, problem analysis, repair cost or car valuation.
3. Fill in the form and press **Submit**. The AI result is shown and saved to your history.
4. Open **Profile** to search and filter your history, or to change your username / password.
5. Use the **AR / EN** button to switch language and the sun / moon button for the theme.

## Deployment (Render, free)

The whole app (website + API + database) runs as **one service** on Render:
the `Dockerfile` builds the React app, puts it inside Spring Boot, and `render.yaml` also creates a free PostgreSQL database.

1. Sign in to [render.com](https://render.com) with GitHub.
2. Click **New → Blueprint** and choose this repository.
3. Paste your `GEMINI_API_KEY`, `GROQ_API_KEY` and `DEEPSEEK_API_KEY` when Render asks, then click **Apply**.
4. Wait for the first build (about 5-10 minutes). The site is at `https://carhelper-xxxx.onrender.com`.

Notes: on the free plan the site sleeps after 15 minutes without visitors, so the first visit can take about a minute. The free database lasts 30 days.

## Screenshots

<img width="2560" height="1392" alt="Screenshot 2026-06-09 004601" src="https://github.com/user-attachments/assets/e0a0b83c-bfa0-4a80-9c7e-b64b28652552" />

<img width="2560" height="1392" alt="Screenshot 2026-06-09 004605" src="https://github.com/user-attachments/assets/f5546401-77da-4532-a927-6cd02d76d238" />

<img width="2560" height="1392" alt="Screenshot 2026-06-09 004500" src="https://github.com/user-attachments/assets/5d8388c3-2325-43b9-8868-9e4ea3186c13" />

<img width="2560" height="1392" alt="Screenshot 2026-06-09 004542" src="https://github.com/user-attachments/assets/0355fb6f-aaba-445e-ad37-b41ad819d3c9" />

<img width="2560" height="1392" alt="Screenshot 2026-06-09 004731" src="https://github.com/user-attachments/assets/fc9db00e-a6b6-4a56-a9d6-c22ffc6fd3c0" />

<img width="2560" height="1392" alt="Screenshot 2026-06-09 004807" src="https://github.com/user-attachments/assets/acf5fd05-6f00-463c-8641-3de873b10c26" />

<img width="2560" height="1392" alt="Screenshot 2026-06-09 004854" src="https://github.com/user-attachments/assets/a4403279-9539-4f1f-ac96-faa2cf52bf83" />

## AI Usage

Ai tools were used to assist in specific parts of the **CarHelper** project. AI support was limited to selected code segments and was not used to develop the entire system.

The following areas involved AI assistance:

- **AI Package:** Assistance was used for implementing and refining certain functionalities within the ai package.
- **API Adapter:** AI was used for a small number of code lines in the ApiAdapter component to support API integration.
- **Frontend Development:** AI-assisted suggestions were used for some user interface elements and frontend code improvements.
- **Unit Testing:** AI was utilized to help generate and improve selected unit test cases.

All AI-generated content was reviewed, validated, and modified when necessary by the development team. Final design decisions, system architecture, implementation, integration, and testing remained under the responsibility of the project developers.

## License

MIT - free to use and share.

