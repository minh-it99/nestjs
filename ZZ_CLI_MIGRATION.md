# Generate migration
npm run migration:generate -- -n src/migrations/create-user-table

npm run migration:generate -- -n src/migrations/create-article-and-comment-table

npm run migration:generate -- -n src/migrations/create-follow-and-tag-table

# Run migrations
npm run migration:run

# Revert migration
npm run migration:revert
e