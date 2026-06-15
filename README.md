# 🌟 AuctionPro - Real-Time Auction & Bidding Platform

**AuctionPro** is a modern, premium web application built for real-time auctioning. It features dynamic forward and reverse auctions, instant bid synchronization via WebSockets, and AI-powered product description generation using the Gemini API.

---

## 🛠️ Technology Stack

AuctionPro is engineered as a decoupled monorepo consisting of a robust Spring Boot backend and a highly responsive React frontend.

### Backend (Java)
- **Framework:** Spring Boot 3.5.14
- **Language:** Java 21
- **Database:** In-memory H2 Database (for fast local development), PostgreSQL driver pre-configured
- **Security:** Spring Security + JSON Web Token (JWT) stateless authentication
- **Real-Time Delivery:** Custom WebSocket implementation (`TextWebSocketHandler`)
- **AI Integration:** Google Gemini 2.5 Flash API for automated listing descriptions
- **Lombok:** Boilerplate reduction (getters, setters, builders, etc.)

### Frontend (React)
- **Framework:** React 18 + Vite
- **Language:** TypeScript
- **Styling:** TailwindCSS v4 + Radix UI primitives for fluid animations and accessibility
- **State Management:** Zustand (lightweight, reactive global store)
- **Routing:** React Router DOM v6
- **Notifications:** Sonner toasts
- **Icons:** Lucide React

---

## ✨ Key Features

1. **Dual Auction Types:**
   - **Forward Auctions:** Standard auctions where the highest bid above the starting price wins.
   - **Reverse Auctions:** Auctions where the lowest unique bid wins or the price decrements.
2. **WebSocket Sync:** Instant, real-time bid updates, countdown sync, and auction termination broadcasting.
3. **AI-Powered Copywriting:** Sellers can generate professional, engaging listing descriptions automatically via integrated Gemini API prompting.
4. **Secure Role-Based Dashboard:**
   - **Users/Bidders:** Register, login, browse active auctions, track bid status, and place real-time bids.
   - **Administrators:** Create new auction listings, configure starting bids, schedules, category details, image links, and manage overall platform status.

---

## 📂 Project Structure

```text
AuctionPro/
├── backend/              # Spring Boot REST & WebSocket Server
│   ├── src/main/java/    # Java sources (controllers, models, security, websocket, service)
│   ├── src/main/resources/
│   │   └── application.properties  # Database, JWT, & Gemini keys
│   └── pom.xml           # Maven configuration
│
├── frontend/             # React Client
│   ├── src/
│   │   ├── components/   # UI elements (Navbar, Buttons, PrivateRoute)
│   │   ├── pages/        # Views (Home, Detail, Admin, Login, Register)
│   │   ├── store/        # Zustand Auth Store
│   │   └── index.css     # TailwindCSS configuration and styling
│   ├── vite.config.ts    # Bundler config
│   └── package.json      # Frontend package scripts and dependencies
│
├── .gitignore            # Global git ignores
└── README.md             # Project documentation (this file)
```

---

## 🚀 Getting Started

### Prerequisites
Make sure you have the following installed on your machine:
- **Java JDK 21**
- **Maven 3.8+**
- **Node.js 18+** (along with `npm` or `pnpm`)

---

### Step 1: Run the Backend

1. Navigate to the backend folder:
   ```bash
   cd backend
   ```

2. (Optional) Configure the Gemini API Key:
   The backend uses Gemini to generate AI descriptions. You can provide your API key in `backend/src/main/resources/application.properties`:
   ```properties
   gemini.api.key=YOUR_GEMINI_API_KEY
   ```
   *If no key is configured, the system gracefully falls back to structured template descriptions.*

3. Run the application using Maven:
   - **On Windows (PowerShell/Cmd):**
     ```powershell
     ./mvnw.cmd spring-boot:run
     ```
   - **On macOS/Linux:**
     ```bash
     chmod +x mvnw
     ./mvnw spring-boot:run
     ```

4. The API will start on **`http://localhost:8080`**.
   - H2 database console is enabled at `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:auctionprodb`, Username: `sa`, Password: `[empty]`).

---

### Step 2: Run the Frontend

1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```

2. Install the node packages:
   ```bash
   pnpm install
   # or
   npm install
   ```

3. Start the Vite development server:
   ```bash
   pnpm dev
   # or
   npm run dev
   ```

4. Open your browser and navigate to **`http://localhost:5173`**.

---

## 🔒 Security & Roles

- **Sign Up / Sign In:** Access tokens expire after 24 hours; refresh tokens expire after 7 days.
- **Protected Paths:** `/auction/:id` requires a logged-in session.
- **Admin Access:** `/admin` requires an authenticated user with the role `ADMIN`.

---

## 🤝 Contributing
1. Fork the project.
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`).
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.
