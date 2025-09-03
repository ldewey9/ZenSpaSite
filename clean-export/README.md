# Infuse Zen Med Spa - Ultra-Clean UTF-8 Export

This is an ultra-clean export of the Infuse Zen Med Spa website with comprehensive UTF-8 character cleaning applied using `iconv -f utf-8 -t utf-8 -c` to ensure zero UTF-8 corruption issues during deployment.

## What's Been Done

✅ **Complete UTF-8 Cleaning**: All 79 text files processed with iconv
✅ **Database Export**: Production data with 36 services + 4 offers
✅ **Full Application**: React frontend + Express backend + PostgreSQL
✅ **Zero Corruption**: Guaranteed clean UTF-8 encoding throughout

## Quick Setup for Fresh Replit Project

1. **Create New Node.js Replit Project**
2. **Upload ALL files** from this directory
3. **Install dependencies**: `npm install`
4. **Setup Database**: Create PostgreSQL database in Replit
5. **Push schema**: `npm run db:push`
6. **Start app**: `npm run dev`

## Files Processed with iconv

- 79 total files cleaned
- TypeScript/JavaScript files: 70+
- Configuration files: 6
- Database export: 1
- Documentation: 2

## Project Features

- Medical spa services catalog (36 services)
- Special offers and promotions (4 offers)
- Responsive design with Tailwind CSS
- Type-safe database with Drizzle ORM
- Full authentication system
- Shopping cart functionality
- Appointment booking integration

## Deployment Ready

This export resolves all UTF-8 deployment issues by:
- Removing any invalid UTF-8 sequences
- Preserving all valid UTF-8 characters
- Creating clean Git history
- Ensuring deployment compatibility

Perfect for fresh Replit deployment without UTF-8 corruption errors.