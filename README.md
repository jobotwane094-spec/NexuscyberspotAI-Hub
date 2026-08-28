# Nexus Cyber Spot AI Hub

Static website for the Nexus Cyber Spot AI Hub service business.

## Local preview

Open the `index.html` file directly in a browser, or run a simple local server:

```bash
python -m http.server 8000
```

Then open http://localhost:8000

## Deploy to Netlify

1. Push this folder to GitHub.
2. Go to Netlify.
3. Click Add new site > Import an existing project.
4. Select the GitHub repository.
5. Keep the publish directory as the project root.
6. Deploy.

## Deploy to Vercel

1. Push this folder to GitHub.
2. Go to Vercel.
3. Click Add New Project.
4. Import the repository.
5. Keep the default settings and deploy.

## Notes

This is a static frontend app.
It uses browser local storage for the demo authentication and admin data.
For production, a full backend database and real auth service would be recommended.
