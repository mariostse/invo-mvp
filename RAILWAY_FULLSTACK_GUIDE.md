# Railway Full-Stack Deployment Guide

## 🚂 Deploying Frontend + Backend on Railway

### Option 1: Monorepo Approach (Recommended)
Deploy both frontend and backend from the same repository.

#### Project Structure:
```
invo-mvp/
├── client/                 # React frontend
│   ├── src/
│   ├── package.json
│   └── Dockerfile
├── php-backend/           # Laravel backend
│   ├── app/
│   ├── Dockerfile
│   └── railway.json
└── railway.json           # Root configuration
```

#### Root railway.json:
```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "echo 'This is a monorepo - deploy individual services'",
    "healthcheckPath": "/",
    "healthcheckTimeout": 100
  }
}
```

### Option 2: Separate Services
Deploy frontend and backend as separate Railway services.

## 🎯 Frontend Deployment on Railway

### Method 1: Static Site (Recommended)
Railway can serve static React builds efficiently.

#### Create `client/Dockerfile`:
```dockerfile
# Multi-stage build for React app
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### Create `client/nginx.conf`:
```nginx
events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    server {
        listen 80;
        server_name localhost;
        root /usr/share/nginx/html;
        index index.html;

        # Handle React Router
        location / {
            try_files $uri $uri/ /index.html;
        }

        # Security headers
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-XSS-Protection "1; mode=block" always;

        # Gzip compression
        gzip on;
        gzip_vary on;
        gzip_min_length 1024;
        gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
    }
}
```

### Method 2: Node.js Server
Use Express to serve the React app.

#### Create `client/server.js`:
```javascript
const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files
app.use(express.static(path.join(__dirname, 'build')));

// Handle React Router
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'build', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Frontend server running on port ${PORT}`);
});
```

#### Update `client/package.json`:
```json
{
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "build:protected": "react-scripts build && npx staticrypt build/index.html --password invo2024Secure! --directory build --short",
    "serve": "node server.js",
    "dev": "concurrently \"npm start\" \"npm run serve\""
  },
  "dependencies": {
    "express": "^4.18.2"
  }
}
```

## 🔧 Environment Configuration

### Frontend Environment Variables:
```bash
# Railway will provide these
REACT_APP_API_URL=https://your-backend.railway.app/api
REACT_APP_ENV=production
```

### Backend Environment Variables:
```bash
# Same as before, plus:
CORS_ALLOWED_ORIGINS=https://your-frontend.railway.app
```

## 📊 Cost Comparison

### Railway (All-in-One):
- **Trial**: $5 credit (30 days)
- **Hobby**: $5/month + usage
- **Expected total**: $5-10/month

### Netlify + Railway:
- **Netlify**: Free (with limits)
- **Railway**: $5/month + usage
- **Expected total**: $5-10/month

## 🚀 Deployment Steps

### Step 1: Prepare Repository
1. **Add frontend Dockerfile** to `client/` folder
2. **Update package.json** with serve script
3. **Commit all changes**

### Step 2: Deploy Backend
1. **Go to Railway dashboard**
2. **Create new project**
3. **Deploy from GitHub** (select `php-backend` folder)
4. **Add PostgreSQL database**
5. **Configure environment variables**

### Step 3: Deploy Frontend
1. **Create second service** in same project
2. **Deploy from GitHub** (select `client` folder)
3. **Configure environment variables**
4. **Set REACT_APP_API_URL** to backend URL

### Step 4: Configure CORS
Update backend CORS to allow frontend domain:
```bash
CORS_ALLOWED_ORIGINS=https://your-frontend.railway.app
```

## 🎯 Benefits of Railway All-in-One

### Simplified Management:
- **Single dashboard** for both services
- **Unified logging** and monitoring
- **Shared environment variables**
- **Integrated database**

### Better Performance:
- **Same network** (no cross-platform latency)
- **Shared resources** optimization
- **Faster API calls**

### Easier Development:
- **Single deployment** pipeline
- **Unified debugging**
- **Simplified CI/CD**

## ⚠️ Considerations

### Netlify Advantages You'd Lose:
- **Advanced form handling**
- **Edge functions**
- **Branch previews**
- **Split testing**
- **Built-in analytics**

### Railway Advantages You'd Gain:
- **Unified platform**
- **Better API integration**
- **Simplified deployment**
- **Shared monitoring**

## 🎯 Recommendation

**For your Invo app, Railway all-in-one is perfect because:**

1. **Simple React app** - doesn't need Netlify's advanced features
2. **API-heavy** - benefits from unified platform
3. **PDF generation** - already optimized for Railway
4. **Cost-effective** - single platform billing
5. **Easier maintenance** - everything in one place

**Go with Railway for both frontend and backend!** 🚂
