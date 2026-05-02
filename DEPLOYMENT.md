# Task & Habit Tracker - Deployment Guide

**Domain:** https://task-habit-tracker-4qvpjwtxl-meetindoriyas-projects.vercel.app/

## ✅ Pre-Deployment Checklist

### 1. **Code Updates Completed**
- [x] Updated CORS origins in `backend/main.py`
- [x] Updated CORS origins in `api/index.py`
- [x] Updated environment variables in `backend/.env`
- [x] Dependencies updated: `psycopg[binary]` (from psycopg2-binary)
- [x] Virtual environment created and verified

### 2. **Environment Variables on Vercel Dashboard**

Add these environment variables in Vercel Project Settings → Environment Variables:

```
CORS_ORIGINS=https://task-habit-tracker-4qvpjwtxl-meetindoriyas-projects.vercel.app,http://localhost:5173,http://localhost:3000
DATABASE_URL=postgresql://postgres:66018ab2c196736e2.7497879404@db.rlbbrlgwowtmmdodfsgt.supabase.co:5432/postgres
GMAIL_ADDRESS=supportrhythm@gmail.com
GMAIL_PASSWORD=leup ziym sjqa clsa
GMAIL_SENDER_NAME=Rhythm
JWT_SECRET=this_is_rhythm_secret_key
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=10080
DEBUG=false
LOG_LEVEL=info
BACKEND_PORT=8000
FRONTEND_URL=https://task-habit-tracker-4qvpjwtxl-meetindoriyas-projects.vercel.app
```

### 3. **Vercel Configuration**
- [x] `vercel.json` is properly configured
- [x] Build command: `npm run build`
- [x] Output directory: `dist`
- [x] API rewrite rules configured for `/api/` → `/api/index.py`

## 📦 Build & Deploy Steps

### Step 1: Local Build Test
```bash
npm run build
```

### Step 2: Deploy to Vercel
```bash
vercel deploy --prod
```

Or use Vercel CLI with environment file:
```bash
vercel deploy --prod --env-file=backend/.env
```

### Step 3: Verify Deployment
1. Visit: https://task-habit-tracker-4qvpjwtxl-meetindoriyas-projects.vercel.app/
2. Check API health: https://task-habit-tracker-4qvpjwtxl-meetindoriyas-projects.vercel.app/api/health
3. Test login functionality

## 🔧 Configuration Files Summary

### vercel.json
- Configured for Monorepo structure
- Frontend builds to `/dist`
- API routes configured via `/api/index.py`

### package.json
- Build script: `npm run build` (Vite)
- Dev script: `npm run dev`

### backend/requirements.txt
- Updated to use `psycopg[binary]==3.1.18`
- All PostgreSQL dependencies handled without pg_config

### backend/.env
- ✅ Domain updated to new URL
- ✅ CORS origins configured for production + local dev
- ✅ Database connection ready (Supabase PostgreSQL)
- ✅ Email service configured
- ✅ JWT authentication setup

## 🚀 Features Ready for Production

- ✅ Habit tracking and management
- ✅ Authentication (JWT)
- ✅ Email notifications
- ✅ Analytics & heatmap
- ✅ Calendar view
- ✅ Settings & user preferences
- ✅ Notifications panel
- ✅ Digest settings
- ✅ Rate limiting (100 req/min)
- ✅ Security headers
- ✅ No-cache middleware

## 📋 Post-Deployment Verification

After deploying, verify:

1. **Frontend loads correctly**
   - Homepage accessible
   - No CORS errors in console

2. **API endpoints working**
   - `/api/health` returns status
   - `/api/auth/login` accepts requests
   - `/api/habits` works with valid token

3. **Database connection**
   - Can login
   - Can create/update habits
   - Can fetch user data

4. **Email service**
   - Password reset emails send
   - Notifications work

## 🔐 Security Checklist

- [x] CORS properly restricted to domain
- [x] Rate limiting enabled
- [x] Security headers configured (X-Content-Type-Options, X-Frame-Options, etc.)
- [x] HTTPS enforced (Vercel provides SSL)
- [x] JWT authentication enabled
- [x] Database credentials in env variables (not in code)
- [x] No-cache headers on API responses

## 📞 Support

If you encounter issues:
1. Check Vercel deployment logs
2. Verify environment variables are set correctly
3. Test API health endpoint
4. Check browser console for CORS errors
5. Verify database connection in Vercel logs

---

**Status:** ✅ **Ready for Deployment**
