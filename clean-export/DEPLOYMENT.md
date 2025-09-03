# Ultra-Clean Deployment Guide

## UTF-8 Cleaning Applied

This export has been processed with:
```bash
iconv -f utf-8 -t utf-8 -c FILE
```

Applied to 79 files including:
- All TypeScript/JavaScript source code
- Configuration files (package.json, etc.)
- Database export file
- Documentation files

## Deployment Steps

### 1. Fresh Replit Project
- Create new Node.js project on replit.com
- Upload entire clean-export directory contents
- Preserve directory structure exactly

### 2. Dependencies
```bash
npm install
```

### 3. Database Setup
- Create PostgreSQL database in Replit Tools
- Run: `npm run db:push`
- Verify tables are created

### 4. Launch
```bash
npm run dev
```

### 5. Verification
- Frontend loads on port 5000
- API endpoints respond (/api/services)
- Database contains 36 services + 4 offers
- No UTF-8 errors in console

## What This Solves

❌ **Previous Issue**: InvalidData UTF-8 deployment errors
✅ **Solution**: Complete UTF-8 character sanitization
✅ **Result**: Clean deployment without encoding issues

The iconv cleaning removes any problematic UTF-8 sequences while preserving all valid content, ensuring your medical spa website deploys successfully on fresh infrastructure.