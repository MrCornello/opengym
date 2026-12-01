import Dexie, { type EntityTable } from 'dexie'

export type Exercise = {
  id: number
  name: string
  muscle: 'Chest' | 'Back' | 'Shoulders' | 'Arms' | 'Core' | 'Legs'
  equipment: string
  lastWeight?: number
  lastReps?: number
}

export type WorkoutSet = {
  exerciseId: number
  weight: number
  reps: number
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
  const count = await db.exercises.count()
  if (count > 0) return

  await db.exercises.bulkAdd([
    { id: 1, name: 'Barbell Bench Press', muscle: 'Chest', equipment: 'Barbell', lastWeight: 80, lastReps: 8 },
    { id: 2, name: 'Incline Dumbbell Press', muscle: 'Chest', equipment: 'Dumbbell', lastWeight: 28, lastReps: 10 },
    { id: 3, name: 'Cable Fly', muscle: 'Chest', equipment: 'Cable', lastWeight: 18, lastReps: 12 },
    { id: 4, name: 'Lat Pulldown', muscle: 'Back', equipment: 'Cable', lastWeight: 55, lastReps: 10 },
    { id: 5, name: 'Seated Cable Row', muscle: 'Back', equipment: 'Cable', lastWeight: 60, lastReps: 10 },
    { id: 6, name: 'Pull-up', muscle: 'Back', equipment: 'Bodyweight', lastReps: 8 },
    { id: 7, name: 'Overhead Press', muscle: 'Shoulders', equipment: 'Barbell', lastWeight: 45, lastReps: 8 },
    { id: 8, name: 'Lateral Raise', muscle: 'Shoulders', equipment: 'Dumbbell', lastWeight: 10, lastReps: 12 },
    { id: 9, name: 'Barbell Curl', muscle: 'Arms', equipment: 'Barbell', lastWeight: 30, lastReps: 10 },
    { id: 10, name: 'Triceps Pushdown', muscle: 'Arms', equipment: 'Cable', lastWeight: 25, lastReps: 12 },
    { id: 11, name: 'Hanging Leg Raise', muscle: 'Core', equipment: 'Bodyweight', lastReps: 12 },
    { id: 12, name: 'Back Squat', muscle: 'Legs', equipment: 'Barbell', lastWeight: 100, lastReps: 6 },
    { id: 13, name: 'Romanian Deadlift', muscle: 'Legs', equipment: 'Barbell', lastWeight: 90, lastReps: 8 },
  ])

  await db.workouts.bulkAdd([
    {
      name: 'Push Day',
      date: new Date(Date.now() - 86400000).toISOString(),
      durationMinutes: 52,
      sets: [
        { exerciseId: 1, weight: 80, reps: 8, completed: true },
        { exerciseId: 1, weight: 80, reps: 8, completed: true },
        { exerciseId: 7, weight: 45, reps: 8, completed: true },
      ],
    },
  ])
}

export { db }
