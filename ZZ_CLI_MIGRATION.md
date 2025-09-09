# Generate migration (2 cách đều được)
npm run migration:generate -- -n src/migrations/create-user-table

# Run migrations
npm run migration:run

# Revert migration
npm run migration:revert
