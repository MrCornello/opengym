import Dexie, { type EntityTable } from 'dexie'

export type Exercise = {
  id: number
  name: string
  muscle: 'Chest' | 'Back' | 'Shoulders' | 'Arms' | 'Core' | 'Legs'
  equipment: string
  targets: string[]
  lastReps?: number
  lastSeconds?: number
  cues: string[]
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

db.version(2).stores({
  exercises: '++id, name, muscle',
  workouts: '++id, date, name',
}).upgrade((transaction) => transaction.table('workouts').delete(1))

export async function seedDatabase() {
  await db.exercises.bulkPut([
    { id: 1, name: 'Push-up', muscle: 'Chest', equipment: 'Floor', targets: ['Mid chest', 'Front delts', 'Triceps', 'Core'], lastReps: 20, cues: ['Hands below shoulders', 'Keep a straight body line', 'Lower until chest approaches the floor'] },
    { id: 2, name: 'Diamond Push-up', muscle: 'Chest', equipment: 'Floor', targets: ['Inner chest', 'Triceps', 'Front delts'], lastReps: 12, cues: ['Make a diamond with your hands', 'Keep elbows close', 'Lower with control'] },
    { id: 3, name: 'Pike Push-up', muscle: 'Shoulders', equipment: 'Floor', targets: ['Front delts', 'Side delts', 'Triceps', 'Upper chest'], lastReps: 10, cues: ['Raise hips into an inverted V', 'Lower head between hands', 'Press back to the start'] },
    { id: 4, name: 'Pull-up', muscle: 'Back', equipment: 'Bar', targets: ['Lats', 'Upper back', 'Biceps', 'Forearms'], lastReps: 8, cues: ['Start with arms fully extended', 'Pull chest toward the bar', 'Avoid swinging'] },
    { id: 5, name: 'Chin-up', muscle: 'Back', equipment: 'Bar', targets: ['Lats', 'Biceps', 'Upper back', 'Forearms'], lastReps: 8, cues: ['Use an underhand grip', 'Keep shoulders down', 'Pull chin above the bar'] },
    { id: 6, name: 'Australian Row', muscle: 'Back', equipment: 'Bar', targets: ['Mid back', 'Lats', 'Rear delts', 'Biceps'], lastReps: 12, cues: ['Keep body straight', 'Pull chest to the bar', 'Lower slowly'] },
    { id: 7, name: 'Dips', muscle: 'Arms', equipment: 'Bars', targets: ['Triceps', 'Lower chest', 'Front delts'], lastReps: 10, cues: ['Lean slightly forward', 'Lower between the bars', 'Keep shoulders away from ears'] },
    { id: 8, name: 'Bodyweight Curl', muscle: 'Arms', equipment: 'Bar', targets: ['Biceps', 'Forearms'], lastReps: 8, cues: ['Set a shallow bar angle', 'Keep your chest up', 'Pull and resist the return'] },
    { id: 9, name: 'Hanging Leg Raise', muscle: 'Core', equipment: 'Bar', targets: ['Lower abs', 'Hip flexors', 'Forearms'], lastReps: 12, cues: ['Keep shoulders active', 'Raise knees or legs', 'Avoid swinging'] },
    { id: 10, name: 'Plank', muscle: 'Core', equipment: 'Floor', targets: ['Deep core', 'Abs', 'Obliques', 'Glutes'], lastSeconds: 60, cues: ['Place elbows below shoulders', 'Brace the abdomen', 'Keep hips level'] },
    { id: 11, name: 'Squat', muscle: 'Legs', equipment: 'Floor', targets: ['Quads', 'Glutes', 'Hamstrings', 'Calves'], lastReps: 20, cues: ['Feet about shoulder-width', 'Push hips back and down', 'Keep knees tracking outward'] },
    { id: 12, name: 'Pistol Squat', muscle: 'Legs', equipment: 'Floor', targets: ['Quads', 'Glutes', 'Hamstrings', 'Core'], lastReps: 5, cues: ['Extend the free leg forward', 'Lower with control', 'Keep the heel planted'] },
    { id: 13, name: 'Reverse Lunge', muscle: 'Legs', equipment: 'Floor', targets: ['Quads', 'Glutes', 'Hamstrings'], lastReps: 12, cues: ['Step backward under control', 'Lower the rear knee', 'Push through the front foot'] },
  ])
}

export { db }
