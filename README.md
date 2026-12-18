# CineVerse — Movie Search Application

A responsive React + Vite movie discovery app built for Assignment 10. It uses OMDb through a Vercel serverless function so the API key is never sent to the browser.

## Features
- Search movies, series and episodes using OMDb
- Movie detail view with plot, IMDb rating, poster, cast, director, genre, runtime, awards and more
- Pagination (10 results per OMDb page)
- Favorites/watchlist stored in browser local storage
- Responsive cinematic UI, loading states and error messages

## 1. Add your OMDb key
1. In the project folder, copy `.env.example` to `.env.local`.
2. Open `.env.local` and replace the example value:

   ```env
   OMDB_API_KEY=your_actual_omdb_key
   ```

3. Do not add the real key to `VITE_...` variables, React files, GitHub, or screenshots. `.env.local` is ignored by Git.

## 2. Run locally
Use Node.js 20 or newer. In a terminal opened in this folder, run:

```bash
npm install
npm run dev
```

The dev command runs `vercel dev`, which serves both the Vite frontend and `/api/movie`. Open the local URL printed in the terminal (usually http://localhost:3000). Do not use `npm run preview` to test the API; preview serves the static frontend only.

## 3. Deploy to Vercel
1. Push this project to a GitHub repository. Do not upload `.env.local`.
2. Import the repository at https://vercel.com/new.
3. In Vercel → Project → Settings → Environment Variables, add:
   - Name: `OMDB_API_KEY`
   - Value: your actual OMDb API key
   - Environments: Production, Preview, Development (select the environments you need)
4. Save the variable and deploy. If you add or change it after deployment, trigger a new deployment (Redeploy).
5. Open the deployed website and test a search such as `Inception`.

## API route
The frontend requests `/api/movie?s=Inception&page=1`. The serverless function in `api/movie.js` adds the private key and calls OMDb. Movie details use `/api/movie?i=tt1375666`.

## Troubleshooting
- **"The movie service is not configured yet"**: `OMDB_API_KEY` is missing from the Vercel project or the latest deployment was not rebuilt after adding it.
- **401 / Invalid API key**: check the key in OMDb and update the Vercel environment variable; redeploy.
- **Request limit reached**: check the daily request quota on your OMDb plan.
- **API route returns 404**: confirm the `api/movie.js` file is in the project root (alongside `package.json`) and redeploy on Vercel.
- **Local API fails**: start with `npm run dev` (`vercel dev`), not `vite` directly.

The OMDb API plan and request quota are controlled by OMDb, not by this project.
