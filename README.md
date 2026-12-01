# OpenGym

OpenGym is an open-source, self-hostable workout tracker with an iPhone-friendly progressive web app.

## Features

- Mobile-first workout dashboard
- Exercise library with muscle groups and equipment
- Workout history and bodyweight set logging
- Drop-set rounds with muscle-based 3–5 round guidance
- Exercise technique illustrations and detailed muscle-target maps
- Push, pull, and legs/core split plans (no full-body plan)
- Required warm-up confirmation before starting a split
- Active workout timer with a 30-minute minimum before completion
- Day streaks update only when a workout is completed
- Muscle activity visualization
- Local browser database with IndexedDB
- Installable PWA with offline caching

## Development

```bash
npm install
npm run dev
```

## Production

```bash
npm run build
npm run preview
```

Open the deployed HTTPS URL in Safari, tap Share, then Add to Home Screen.

## Data

Workout and exercise data stays in the browser's IndexedDB database. Clearing browser data removes local records.
An in-progress workout is saved locally and resumes if the app is closed before completion.
Warm-up guidance is intentionally not prescribed in-app; use movements cleared for you by a healthcare professional.
