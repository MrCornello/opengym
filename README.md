# OpenGym

OpenGym is an open-source, self-hostable workout tracker with an iPhone-friendly progressive web app.

## Features

- Mobile-first workout dashboard
- Exercise library with muscle groups and equipment
- Workout history and bodyweight set logging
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
