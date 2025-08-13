# Realworld API

A NestJS implementation of the RealWorld API.

## Requirements

### System Requirements
- **Node.js**: >= 22.x
- **npm**: >= 8.x

### Technology Stack
- **Framework**: NestJS 11.x
- **Runtime**: Node.js
- **Language**: TypeScript 5.7.x
- **Testing**: Jest 30.x
- **Code Quality**: ESLint, Prettier

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# watch mode for tests
$ npm run test:watch

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov

# test debugging
$ npm run test:debug
```

## Development

```bash
# format code
$ npm run format

# lint and fix code
$ npm run lint

# build project
$ npm run build
```

## Environment Setup

1. Clone the repository
2. Install dependencies: `npm install`
3. Start development server: `npm run start:dev`
4. The API will be available at `http://localhost:3000`

## Scripts Overview

| Script | Description |
|--------|-------------|
| `start` | Start the application |
| `start:dev` | Start in development mode with watch |
| `start:debug` | Start in debug mode with watch |
| `start:prod` | Start in production mode |
| `build` | Build the application |
| `format` | Format code with Prettier |
| `lint` | Lint and fix code with ESLint |
| `test` | Run unit tests |
| `test:watch` | Run tests in watch mode |
| `test:cov` | Run tests with coverage |
| `test:e2e` | Run end-to-end tests |
| `test:debug` | Run tests in debug mode |
