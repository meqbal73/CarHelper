# ---------- 1. Build the React frontend ----------
FROM node:20-alpine AS frontend
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json frontend/.npmrc ./
RUN npm ci
COPY frontend/ ./
# Empty API URL = the React app calls the same server it is served from
ENV REACT_APP_API_URL=""
RUN npm run build

# ---------- 2. Build the Spring Boot backend (with the React files inside) ----------
FROM maven:3.9-eclipse-temurin-21 AS backend
WORKDIR /app
COPY CarHelper/pom.xml ./
RUN mvn -q dependency:go-offline
COPY CarHelper/src ./src
COPY --from=frontend /app/frontend/build ./src/main/resources/static
RUN mvn -q package -DskipTests

# ---------- 3. Run ----------
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=backend /app/target/*.jar app.jar
ENV SPRING_PROFILES_ACTIVE=prod
EXPOSE 8080
CMD ["java", "-jar", "app.jar"]
