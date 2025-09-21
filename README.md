# Cyon Dashboard

A cryptocurrency portfolio tracker built with Next.js and TypeScript.

## Overview

This project helps users track their cryptocurrency holdings with a clean, simple interface. Built as a learning project to explore modern React patterns and state management.

## Tech Stack

- Next.js 15 with App Router
- TypeScript
- Tailwind CSS with shadcn/ui components
- Zustand for state management
- Jest + React Testing Library

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/                    # Next.js app router pages
├── components/
│   ├── layout/            # Header and Footer components
│   └── ui/                # shadcn/ui components
├── lib/stores/            # Zustand store and tests
└── types/                 # TypeScript type definitions
```

## Features

- Add and track cryptocurrency holdings
- Persistent storage in browser
- Responsive design
- Type-safe throughout

## Testing

```bash
npm test                   # Run tests
npm run test:watch        # Run tests in watch mode
```

## Development Scripts

```bash
npm run dev               # Development server
npm run build            # Production build
npm run lint             # Code linting
```

## What I Learned

- Setting up Next.js 15 with TypeScript
- State management with Zustand
- Component testing with Jest
- Building responsive layouts with Tailwind CSS

## Next Steps

- Integrate live crypto price data
- Add portfolio analytics
- Improve mobile experience

---

A portfolio project exploring modern web development practices.