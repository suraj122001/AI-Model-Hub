\# AI Model Hub – Deployment Guide



This document explains how to deploy, maintain, and redeploy AI Model Hub.



\## 1. Production Architecture



The application uses three cloud services:



| Component | Platform | Purpose |

|---|---|---|

| Frontend | Vercel | React + Vite application |

| Backend | Render | Django REST API |

| Database | Neon | PostgreSQL database |



\### Production URLs



\- Frontend: https://ai-model-hub-seven.vercel.app/

\- Backend: https://ai-model-hub-api.onrender.com

\- Django Admin: https://ai-model-hub-api.onrender.com/admin/



\## 2. GitHub Repository



Repository: https://github.com/suraj122001/AI-Model-Hub



Branch: `main`



The Render and Vercel projects are connected to this GitHub repository.



\## 3. Database – Neon PostgreSQL



1\. Open https://console.neon.tech/

2\. Select the AI Model Hub project.

3\. Select the production branch.

4\. Open Connect.

5\. Select the pooled connection.

6\. Copy the PostgreSQL connection string.



Important:

\- Use the pooled connection string.

\- Keep the database password private.

\- Never commit database credentials to GitHub.

\- Neon stores the production database independently of Render.



\## 4. Backend Deployment – Render



Platform: https://dashboard.render.com/



Service name: `ai-model-hub-api`



Configuration:



| Setting | Value |

|---|---|

| Repository | suraj122001/AI-Model-Hub |

| Branch | main |

| Runtime | Python 3 |

| Region | Singapore |

| Root Directory | backend |

| Build Command | pip install -r requirements.txt \&\& python manage.py collectstatic --noinput \&\& python manage.py migrate |

| Start Command | gunicorn config.wsgi:application --bind 0.0.0.0:$PORT |

| Instance | Free |



\### Backend Environment Variables



Configure these under Render → Environment.



| Key | Value |

|---|---|

| DEBUG | False |

| DJANGO\_SECRET\_KEY | A newly generated secure Django secret |

| DATABASE\_URL | Neon pooled PostgreSQL connection string |

| ALLOWED\_HOSTS | ai-model-hub-api.onrender.com |

| CORS\_ALLOWED\_ORIGINS | https://ai-model-hub-seven.vercel.app |

| CSRF\_TRUSTED\_ORIGINS | https://ai-model-hub-seven.vercel.app |



Never store actual secret values in this document or in GitHub.



\### Generate a Django Secret Key



Run locally:



```powershell

python -c "import secrets; print(secrets.token\_urlsafe(50))"

```



Copy the generated value directly into Render's `DJANGO\_SECRET\_KEY` environment variable.



\## 5. Frontend Deployment – Vercel



Platform: https://vercel.com/dashboard



Project name: `ai-model-hub`



Configuration:



| Setting | Value |

|---|---|

| Repository | suraj122001/AI-Model-Hub |

| Branch | main |

| Framework | Vite |

| Root Directory | frontend |

| Build Command | npm run build |

| Output Directory | dist |

| Install Command | npm install |



\### Frontend Environment Variable



Configure under Vercel → Project → Settings → Environment Variables.



| Key | Value |

|---|---|

| VITE\_API\_BASE\_URL | https://ai-model-hub-api.onrender.com/api/ |



Enable the variable for Production, Preview, and Development as appropriate.



After changing environment variables, redeploy the frontend.



\## 6. How to Redeploy After Code Changes



\### Step 1 – Update the local project



Make your code changes and test them locally.



Backend:



```powershell

cd backend

python manage.py check

```



Frontend:



```powershell

cd ..\\frontend

npm run build

```



\### Step 2 – Push changes to GitHub



From the project root:



```powershell

cd C:\\Users\\Suraj\\AI-Model-Hub

git status

git add .

git commit -m "Describe your changes"

git push origin main

```



\### Step 3 – Automatic cloud deployment



Because Render and Vercel are connected to the GitHub repository:



\- Render detects changes and builds the backend.

\- Vercel detects changes and builds the frontend.

\- Both deploy from the `main` branch.



Wait until both services report successful deployment.



\### Manual redeployment



If automatic deployment does not start:



\*\*Render\*\*

1\. Open Render Dashboard.

2\.

