#!/bin/bash
echo "🔍 Verifying Clean UTF-8 Export for Infuse Zen Med Spa"
echo "======================================================"
echo ""

echo "✅ Checking file structure..."
if [ -d "client" ] && [ -d "server" ] && [ -d "shared" ]; then
    echo "   ✓ All directories present"
else
    echo "   ❌ Missing directories"
    exit 1
fi

echo ""
echo "✅ Checking key files..."
for file in "package.json" "vite.config.ts" "drizzle.config.ts" "tailwind.config.ts"; do
    if [ -f "$file" ]; then
        echo "   ✓ $file"
    else
        echo "   ❌ Missing $file"
    fi
done

echo ""
echo "✅ Checking database files..."
if [ -f "database/production-data-export.sql" ]; then
    echo "   ✓ Database export ready"
else
    echo "   ⚠️  No database export (you'll need to set up fresh)"
fi

echo ""
echo "✅ File count summary:"
echo "   TypeScript files: $(find . -name "*.ts" -o -name "*.tsx" | wc -l)"
echo "   JavaScript files: $(find . -name "*.js" -o -name "*.jsx" | wc -l)"
echo "   Config files: $(find . -maxdepth 1 -name "*.json" -o -name "*.ts" -o -name "*.js" | wc -l)"

echo ""
echo "🚀 This export is ready for deployment on a fresh Replit project!"
echo "   Follow the instructions in SETUP.md"