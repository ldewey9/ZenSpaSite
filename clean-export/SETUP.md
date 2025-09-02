# Fresh Replit Setup Guide

## Step 1: Create New Replit Project
1. Go to [replit.com](https://replit.com)
2. Click "Create Repl"
3. Choose "Node.js" template
4. Name it "infuse-zen-med-spa"

## Step 2: Upload Files
1. Delete the default files in the new Repl
2. Upload ALL files from this clean-export folder
3. Make sure the directory structure matches exactly

## Step 3: Install Dependencies
Run in the Shell:
```bash
npm install
```

## Step 4: Database Setup
1. **Create Database**: In Replit, go to Tools → Database → Create PostgreSQL Database
2. **Push Schema**: After database is created, run:
   ```bash
   npm run db:push
   ```
3. **Import Data** (optional): If you want the production data:
   ```bash
   # Run the SQL import (you'll need to get the exact connection command)
   ```

## Step 5: Start Application
```bash
npm run dev
```

The app should start on port 5000 and be accessible via your Repl's preview.

## Expected Output
- Frontend: React app with med spa website
- Backend: Express API with database integration
- Database: 36 services + 4 special offers

## Troubleshooting
- If dependencies fail: Try `npm install --legacy-peer-deps`
- If database issues: Make sure PostgreSQL database is created first
- If port issues: App should automatically run on port 5000

## Verification Checklist
- [ ] App loads without errors
- [ ] API endpoints respond (check /api/services)
- [ ] Database contains services and offers
- [ ] No UTF-8 encoding errors in logs
- [ ] Ready for deployment

This clean export resolves all UTF-8 corruption issues from the original repository.