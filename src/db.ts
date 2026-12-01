import Dexie, { type EntityTable } from 'dexie'

export type Exercise = {
  id: number
  name: string
  muscle: 'Chest' | 'Back' | 'Shoulders' | 'Arms' | 'Core' | 'Legs'
  equipment: string
  lastReps?: number
  lastSeconds?: number
}

export type WorkoutSet = {
  exerciseId: number
  reps: number
  seconds: number
  completed: boolean
}

export type Workout = {
  id?: number
  name: string
  date: string
  durationMinutes: number
  sets: WorkoutSet[]
}

const db = new Dexie('opengym') as Dexie & {
  exercises: EntityTable<Exercise, 'id'>
  workouts: EntityTable<Workout, 'id'>
}

db.version(1).stores({
  exercises: '++id, name, muscle',
  workouts: '++id, date, name',
})

export async function seedDatabase() {
  await db.exercises.bulkPut([
    { id: 1, name: 'Push-up', muscle: 'Chest', equipment: 'Floor', lastReps: 20 },
    { id: 2, name: 'Diamond Push-up', muscle: 'Chest', equipment: 'Floor', lastReps: 12 },
    { id: 3, name: 'Pike Push-up', muscle: 'Shoulders', equipment: 'Floor', lastReps: 10 },
    { id: 4, name: 'Pull-up', muscle: 'Back', equipment: 'Bar', lastReps: 8 },
    { id: 5, name: 'Chin-up', muscle: 'Back', equipment: 'Bar', lastReps: 8 },
    { id: 6, name: 'Australian Row', muscle: 'Back', equipment: 'Bar', lastReps: 12 },
    { id: 7, name: 'Dips', muscle: 'Arms', equipment: 'Bars', lastReps: 10 },
    { id: 8, name: 'Bodyweight Curl', muscle: 'Arms', equipment: 'Bar', lastReps: 8 },
    { id: 9, name: 'Hanging Leg Raise', muscle: 'Core', equipment: 'Bar', lastReps: 12 },
    { id: 10, name: 'Plank', muscle: 'Core', equipment: 'Floor', lastSeconds: 60 },
    { id: 11, name: 'Squat', muscle: 'Legs', equipment: 'Floor', lastReps: 20 },
    { id: 12, name: 'Pistol Squat', muscle: 'Legs', equipment: 'Floor', lastReps: 5 },
    { id: 13, name: 'Reverse Lunge', muscle: 'Legs', equipment: 'Floor', lastReps: 12 },
  ])

  await db.workouts.put({
    id: 1,
      name: 'Upper Body',
      date: new Date(Date.now() - 86400000).toISOString(),
      durationMinutes: 52,
      sets: [
        { exerciseId: 1, reps: 20, seconds: 0, completed: true },
        { exerciseId: 1, reps: 16, seconds: 0, completed: true },
        { exerciseId: 3, reps: 10, seconds: 0, completed: true },
      ],
  })
}

export { db }
