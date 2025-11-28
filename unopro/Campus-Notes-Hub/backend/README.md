# Campus Notes Hub - Backend

This is the backend for the Campus Notes Hub project, built with Node.js and Express. It provides RESTful APIs for user authentication and note management.

## Table of Contents

- [Installation](#installation)
- [Usage](#usage)
- [API Endpoints](#api-endpoints)
- [Environment Variables](#environment-variables)
- [License](#license)

## Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   ```

2. Navigate to the backend directory:
   ```
   cd Campus-Notes-Hub/backend
   ```

3. Install the dependencies:
   ```
   npm install
   ```

4. Set up your environment variables by copying `.env.example` to `.env` and filling in the required values.

## Usage

To start the server, run:
```
npm start
```

The server will run on `http://localhost:5000` by default.

## API Endpoints

### Authentication

- **POST /api/auth/register** - Register a new user
- **POST /api/auth/login** - Log in an existing user

### Notes

- **GET /api/notes** - Retrieve all notes
- **POST /api/notes** - Create a new note
- **GET /api/notes/:id** - Retrieve a specific note
- **PUT /api/notes/:id** - Update a specific note
- **DELETE /api/notes/:id** - Delete a specific note

## Environment Variables

- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT authentication
- `PORT` - Port number for the server (default is 5000)

## License

This project is licensed under the MIT License.