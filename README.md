# Web Application Project

This project is a web application that includes a frontend built with React and a backend built with Node.js and Express. The application features a simple signup functionality and a button to send user actions, utilizing CockroachDB as the database.

## Project Structure

```
web-app-project
├── frontend
│   ├── src
│   │   ├── components
│   │   │   ├── Signup.tsx
│   │   │   └── ActionButton.tsx
│   │   ├── App.tsx
│   │   └── index.tsx
│   ├── package.json
│   └── tsconfig.json
├── backend
│   ├── src
│   │   ├── app.ts
│   │   ├── controllers
│   │   │   ├── authController.ts
│   │   │   └── actionController.ts
│   │   ├── routes
│   │   │   ├── authRoutes.ts
│   │   │   └── actionRoutes.ts
│   │   ├── models
│   │   │   ├── User.ts
│   │   │   └── Action.ts
│   │   ├── config
│   │   │   └── database.ts
│   │   └── types
│   │       └── index.ts
│   ├── package.json
│   └── tsconfig.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (version 14 or higher)
- npm (Node Package Manager)
- CockroachDB

### Installation

1. Clone the repository:

   ```
   git clone <repository-url>
   cd web-app-project
   ```

2. Install dependencies for the frontend:

   ```
   cd frontend
   npm install
   ```

3. Install dependencies for the backend:

   ```
   cd ../backend
   npm install
   ```

### Configuration

1. Set up your CockroachDB database and update the connection settings in `backend/src/config/database.ts`.

### Running the Application

1. Start the backend server:

   ```
   cd backend
   npm start
   ```

2. Start the frontend application:

   ```
   cd frontend
   npm start
   ```

### Usage

- Navigate to `http://localhost:3000` to access the application.
- Use the signup form to register a new user.
- Click the action button to send user actions to the backend.

## Contributing

Contributions are welcome! Please open an issue or submit a pull request for any improvements or features.

## License

This project is licensed under the MIT License.