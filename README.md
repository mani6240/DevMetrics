# DevMetrics

DevMetrics is a developer skill analytics platform built with React, Vite, Tailwind CSS, Node.js, Express, MongoDB, and GitHub APIs.

## Apps

- `frontend`: React application
- `backend`: Express API

## Run

1. Install dependencies in each workspace.
2. Configure `.env` files for frontend and backend.
3. Start MongoDB locally on `mongodb://127.0.0.1:27017/devmetrics` or set `backend/.env` `MONGODB_URI` to your MongoDB Atlas connection string.
4. Start the backend.
5. Start the frontend.

## MongoDB

- The backend already uses Mongoose and reads `MONGODB_URI` from `backend/.env`.
- Local default: `mongodb://127.0.0.1:27017/devmetrics`
- Atlas example: `mongodb+srv://<user>:<password>@<cluster>/<db>?retryWrites=true&w=majority`
- Health check: `GET /api/health` now reports MongoDB connection state.

## Developer GitHub Setup

To import repositories into DevMetrics, developer GitHub OAuth must be configured in `backend/.env` with real values from a GitHub OAuth app.

1. Create an OAuth app in GitHub Developer Settings.
2. Set the homepage URL to your frontend, for example `http://localhost:5173`.
3. Set the authorization callback URL to `http://localhost:5000/api/auth/github/callback`.
4. Update `backend/.env`:

```env
GITHUB_CLIENT_ID=your_real_client_id
GITHUB_CLIENT_SECRET=your_real_client_secret
GITHUB_REDIRECT_URI=http://localhost:5000/api/auth/github/callback
CLIENT_URL=http://localhost:5173
```

5. Restart the backend after changing `backend/.env`.
6. Sign in as a developer, open Settings, and click `Connect GitHub`.

If you change the backend port or deploy the app, the GitHub callback URL must exactly match the value configured in the GitHub OAuth app.

## Recruiter Google Setup

Recruiter accounts can sign in with email and password or Google. To enable Google sign-in, create a Google OAuth web client and add these values to `backend/.env`:

```env
GOOGLE_CLIENT_ID=your_real_google_client_id
GOOGLE_CLIENT_SECRET=your_real_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:5000/api/auth/google/callback
CLIENT_URL=http://localhost:5173
```

Use `http://localhost:5173` as the authorized JavaScript origin and `http://localhost:5000/api/auth/google/callback` as the authorized redirect URI for local development.

## Production Deploy (GitHub Pages + Render)

### Frontend (GitHub Pages)

- The frontend deploy workflow is `.github/workflows/deploy-frontend.yml`.
- It builds from `main` and publishes `frontend/dist` to GitHub Pages.
- SPA fallback is enabled by publishing `404.html` as a copy of `index.html`.

Set one of the following in GitHub repository settings for Actions:

- `VITE_API_URL` as either a repository variable or secret, for example: `https://<render-service>.onrender.com/api`
- Optional `VITE_SOCKET_URL` as variable or secret, for example: `https://<render-service>.onrender.com`
- If `VITE_SOCKET_URL` is not set, it is derived automatically from `VITE_API_URL`.

Frontend app URL for this repository:

- `https://mani6240.github.io/DevMetrics/`

### Backend (Render)

- Use `render.yaml` from repo root to create the backend web service.
- Service root directory is `backend`.
- Health endpoint is `GET /api/health`.

Set these environment variables on Render:

```env
PORT=10000
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<db>?retryWrites=true&w=majority
JWT_SECRET=<strong-random-secret>
CLIENT_URL=https://mani6240.github.io/DevMetrics/

GITHUB_CLIENT_ID=<github-client-id>
GITHUB_CLIENT_SECRET=<github-client-secret>
GITHUB_REDIRECT_URI=https://<render-service>.onrender.com/api/auth/github/callback

GOOGLE_CLIENT_ID=<google-client-id>
GOOGLE_CLIENT_SECRET=<google-client-secret>
GOOGLE_REDIRECT_URI=https://<render-service>.onrender.com/api/auth/google/callback

USE_S3=true
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=<aws-access-key-id>
AWS_SECRET_ACCESS_KEY=<aws-secret-access-key>
S3_BUCKET=<s3-bucket-name>
BACKEND_URL=https://<render-service>.onrender.com
```

OAuth provider console values for production:

- GitHub callback URL: `https://<render-service>.onrender.com/api/auth/github/callback`
- Google authorized JavaScript origin: `https://mani6240.github.io`
- Google authorized redirect URI: `https://<render-service>.onrender.com/api/auth/google/callback`

## Core Modules

- GitHub OAuth integration
- Developer analytics dashboard
- Repository quality scoring
- Skill growth timeline
- Recruiter discovery views
- Leaderboard system
