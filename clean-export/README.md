# Infuse Zen Med Spa - Clean Project Export

This is a clean export of the Infuse Zen Med Spa website, ready for deployment on a fresh Replit project.

## Quick Setup Instructions

1. **Create New Replit Project**
   - Go to replit.com and create a new Node.js project
   - Upload all files from this clean-export directory

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Setup Database**
   - Create a PostgreSQL database in Replit
   - Import the database schema and data:
     ```bash
     npm run db:push
     ```
   - If you have the production data export, run it after schema creation

4. **Start Development**
   ```bash
   npm run dev
   ```

## Project Structure

- `/client` - React frontend with TypeScript
- `/server` - Express.js backend
- `/shared` - Shared schemas and types
- `/database` - Database export files
- `/attached_assets` - Image assets

## Key Features

- ✅ Full-stack TypeScript application
- ✅ PostgreSQL database with Drizzle ORM
- ✅ 36 medical services with detailed descriptions
- ✅ 4 special offers/promotions
- ✅ Responsive design with Tailwind CSS
- ✅ Clean UTF-8 encoding throughout
- ✅ Ready for production deployment

## Database Content

The database includes:
- **Services**: 36 medical spa services across 6 categories
- **Special Offers**: 4 promotional offers
- All content is production-ready with proper UTF-8 encoding

## Deployment Notes

This clean export resolves UTF-8 encoding issues that were present in the original repository's Git history. All files have been verified for clean UTF-8 encoding.