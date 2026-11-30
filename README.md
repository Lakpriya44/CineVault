# CineVault

Film catalog and rating web app. React + Vite frontend, Node.js + Express backend, MongoDB database.

**Current stage:** users can create an account, sign in, browse a preset list of films, open a film, give it 1–5 stars and leave a comment. Other users' ratings and comments show on the film page, and the film's average rating updates automatically.

## Requirements

- Node.js 20.19 or newer (22 LTS recommended)
- MongoDB on port 27017 for local development:

  ```bash
  docker run -d --name cinevault-mongo -p 27017:27017 mongo:8.0
  ```

## Run it locally

Open two terminals from the project root.

**1. Backend**

```bash
cd Backend
cp .env.example .env      # then set JWT_SECRET to a long random string (32+ bytes)
npm install
npm run dev               # http://localhost:5000
```

The 12 preset films are added to the database automatically the first time the backend starts.

**2. Frontend**

```bash
cd Frontend
npm install
npm run dev               # http://localhost:5173
```

Open http://localhost:5173, choose **Create an account**, then pick a film and rate it.

## Run with Docker Compose

```bash
cp .env.example .env      # then set JWT_SECRET (at least 32 bytes)
docker compose up --build
```

Open http://localhost:8081. MongoDB is only reachable inside the Compose network.

## What users can do

- **Archive** (`/`): browse films, filter by genre, search by title or director, sort by newest, highest rated, most reviewed or A–Z.
- **Film page** (`/films/:id`): see the synopsis, average rating and every review. Post one review per film; edit or delete it later.
- **My reviews** (`/my-reviews`): the films you have rated.

## Folder structure

```
cinevault/
├── Frontend/                    React + Vite
│   ├── src/
│   │   ├── api/                 fetch wrapper, auth and film API calls
│   │   ├── components/          Layout (sidebar), Poster, Stars, route guards
│   │   ├── context/             AuthContext (current user, login, logout)
│   │   ├── pages/               LoginPage, FilmsPage, FilmPage, NotFoundPage
│   │   ├── styles/              styles.css, login.css, responsive.css, app.css
│   │   ├── App.jsx              routes
│   │   ├── main.jsx             entry point
│   │   └── index.css            imports the style files
│   ├── Dockerfile
│   ├── nginx.conf               serves the build and proxies /api to the backend
│   ├── index.html
│   ├── vite.config.js           dev server + /api proxy to the backend
│   └── package.json
├── Backend/                     Express API
│   ├── src/
│   │   ├── config/              env.js (settings), db.js (MongoDB connection)
│   │   ├── controllers/         authController, filmController
│   │   ├── data/                films.js (preset film list)
│   │   ├── middleware/          auth guard, error handling
│   │   ├── models/              User, Film, Review
│   │   ├── routes/              authRoutes, filmRoutes
│   │   ├── utils/               token helpers, seedFilms
│   │   ├── validators/          request validation
│   │   ├── app.js               Express app setup
│   │   └── server.js            connects DB, seeds films, starts HTTP server
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── .env.example                 variables for Docker Compose
├── .gitignore
├── compose.yaml                 MongoDB + backend + frontend (nginx)
└── README.md
```

To add films, edit `Backend/src/data/films.js` and restart the backend. Missing titles are inserted; existing ones are left alone.

## API

All film endpoints need a signed-in session.

| Method | Endpoint                    | Purpose                                                                       |
| ------ | --------------------------- | ----------------------------------------------------------------------------- |
| GET    | `/api/health`               | Health check                                                                  |
| POST   | `/api/auth/register`        | Create an account (username, email, password)                                 |
| POST   | `/api/auth/login`           | Sign in (username or email, and password)                                     |
| POST   | `/api/auth/logout`          | Sign out                                                                      |
| GET    | `/api/auth/me`              | Current user                                                                  |
| GET    | `/api/films`                | All films with average rating and your own rating                             |
| GET    | `/api/films/:id`            | One film with all its reviews                                                 |
| POST   | `/api/films/:id/reviews`    | Rate and comment (`rating` 1–5, optional `comment`); posting again edits it   |
| DELETE | `/api/films/:id/reviews/me` | Delete your review                                                            |

Passwords are hashed with bcrypt. The session is a JWT stored in an httpOnly cookie, so page scripts cannot read it.

## Notes

- `COOKIE_SECURE` must stay `false` while the app is served over plain HTTP (for example on a lab machine) and can be set to `true` once HTTPS is in place.
- The login page background photo loads from Unsplash. Without internet it falls back to a dark green gradient.
- `/api/health` is ready for container health checks and the Jenkins pipeline.
