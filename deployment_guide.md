# Render Deployment Guide for Swapzone

This guide explains how to deploy both the **backend** (Node.js/Express) and **frontend** (React/Vite) to [Render](https://render.com) from your monorepo.

---

## 1. Push Your Code to GitHub / GitLab
Render deploys directly from your Git repository. Ensure your latest changes (including `.gitignore`, the new `start` script, and production URL support) are pushed to your remote repository.

---

## 2. Deploy the Backend (Web Service)
The backend acts as an API web service. It connects to MongoDB Atlas and handles all business logic.

1. **Log in** to your [Render Dashboard](https://dashboard.render.com/).
2. Click **New +** and select **Web Service**.
3. Connect your Git repository.
4. Configure the service settings:
   - **Name**: `swapzone-backend` (or any custom name)
   - **Environment**: `Node`
   - **Region**: Select the region closest to you
   - **Branch**: `main` (or your active branch)
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Scroll down to **Environment Variables** and add the following keys:
   - `MONGO_URI`: *Your MongoDB connection string* (e.g., `mongodb+srv://...`)
   - `JWT_SECRET`: *Your JWT secret key* (e.g., `supersecretjwtkey_swapzone_2026`)
   - `NODE_ENV`: `production`
6. Click **Create Web Service**.

> [!NOTE]
> Once deployed, Render will generate a URL for your backend service (e.g., `https://swapzone-backend.onrender.com`). **Copy this URL**, as you will need it for the frontend deployment.

---

## 3. Deploy the Frontend (Static Site)
The frontend is a React application built with Vite. We will deploy it as a highly-efficient **Static Site**.

1. Go back to your Render Dashboard.
2. Click **New +** and select **Static Site**.
3. Connect the same Git repository.
4. Configure the site settings:
   - **Name**: `swapzone` (or any custom name)
   - **Branch**: `main`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Publish Directory**: `dist`
5. Scroll down to **Environment Variables** and add:
   - `VITE_API_BASE_URL`: *The URL of your deployed backend* (e.g., `https://swapzone-backend.onrender.com`)
6. Expand the **Redirects/Rewrites** section (important for React Router single-page apps):
   - Add a rule:
     - **Source**: `/*`
     - **Destination**: `/index.html`
     - **Action**: `Rewrite`
7. Click **Create Static Site**.

---

## 4. Important Production Notes
* **Images/Uploads**: The backend is configured to save uploaded listing images to the local disk (`backend/uploads`). Render Web Service instances are **ephemeral** on the free tier, meaning uploaded images will be lost whenever the server restarts or deploys. 
  * *For simple testing:* It will work temporarily.
  * *For production:* Consider adding a Render **Persistent Disk** to your backend Web Service mounted at `/opt/render/project/src/backend/uploads` (or migrate the app to use a cloud storage provider like Cloudinary or AWS S3).
