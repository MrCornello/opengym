import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  Activity,
  CalendarDays,
  ChevronRight,
  Dumbbell,
  Flame,
  Plus,
  Search,
  Timer,
  Trophy,
  User,
  X,
} from 'lucide-react'
import { db, seedDatabase, type Exercise } from './db'
import './App.css'

const muscleColors: Record<Exercise['muscle'], string> = {
  Chest: '#ff6b4a',
  Back: '#f2aa4c',
  Shoulders: '#9fd35a',
  Arms: '#65b6e8',
  Core: '#d58ad8',
  Legs: '#54c6b1',
}

function MuscleMap({ active }: { active: Exercise['muscle'][] }) {
  const fill = (muscle: Exercise['muscle']) => active.includes(muscle) ? muscleColors[muscle] : '#30323a'
  return (
    <svg className="muscle-map" viewBox="0 0 280 310" role="img" aria-label="Muscle activity map">
      <g className="person front">
        <circle cx="140" cy="38" r="22" fill="#30323a" />
        <path d="M118 72 Q140 58 162 72 L172 122 Q140 142 108 122Z" fill={fill('Chest')} />
        <path d="M108 78 Q76 84 66 112 L82 151 L108 122Z" fill={fill('Shoulders')} />
        <path d="M172 78 Q204 84 214 112 L198 151 L172 122Z" fill={fill('Shoulders')} />
        <path d="M107 124 Q140 145 173 124 L166 184 Q140 196 114 184Z" fill={fill('Core')} />
        <path d="M114 184 Q140 196 166 184 L158 225 Q140 232 122 225Z" fill={fill('Legs')} />
        <path d="M122 226 Q138 234 140 238 L136 292 Q126 300 116 292Z" fill={fill('Legs')} />
        <path d="M158 226 Q142 234 140 238 L144 292 Q154 300 164 292Z" fill={fill('Legs')} />
        <path d="M80 112 Q69 145 56 176 Q52 190 64 194 Q74 192 78 178 L92 145Z" fill={fill('Arms')} />
        <path d="M200 112 Q211 145 224 176 Q228 190 216 194 Q206 192 202 178 L188 145Z" fill={fill('Arms')} />
      </g>
    </svg>
  )
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(date))
}

function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'history' | 'exercises'>('home')
  const [query, setQuery] = useState('')
  const [showWorkout, setShowWorkout] = useState(false)
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null)
  const [workoutName, setWorkoutName] = useState('Upper Body')
  const [sets, setSets] = useState({ weight: '80', reps: '8' })

  useEffect(() => {
    seedDatabase()
  }, [])

  const exercises = useLiveQuery(() => db.exercises.toArray()) ?? []
  const workouts = useLiveQuery(() => db.workouts.reverse().toArray()) ?? []
  const filteredExercises = exercises.filter((exercise) =>
    exercise.name.toLowerCase().includes(query.toLowerCase()) ||
    exercise.muscle.toLowerCase().includes(query.toLowerCase()),
  )

  const volume = workouts.reduce(
    (total, workout) => total + workout.sets.reduce((sum, set) => sum + set.weight * set.reps, 0),
    0,
  )

  async function startOrSaveWorkout(exercise: Exercise) {
    await db.workouts.add({
      name: workoutName,
      date: new Date().toISOString(),
      durationMinutes: 42,
      sets: [{
        exerciseId: exercise.id,
        weight: Number(sets.weight) || 0,
        reps: Number(sets.reps) || 0,
        completed: true,
      }],
    })
    await db.exercises.update(exercise.id, {
      lastWeight: Number(sets.weight) || undefined,
      lastReps: Number(sets.reps) || undefined,
    })
    setShowWorkout(false)
    setSelectedExercise(null)
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-mark"><Dumbbell size={20} strokeWidth={2.5} /></div>
        <div className="brand">OPENGYM</div>
        <button className="avatar" aria-label="Profile"><User size={18} /></button>
      </header>

      <main>
        {activeTab === 'home' && (
          <>
            <section className="welcome">
              <div>
                <p className="eyebrow">MONDAY, DECEMBER 1</p>
                <h1>Ready to train?</h1>
              </div>
              <button className="round-add" onClick={() => setShowWorkout(true)} aria-label="Start workout">
                <Plus size={24} />
              </button>
            </section>

            <section className="hero-card">
              <div className="hero-copy">
                <span className="status-dot" />
                <p className="card-label">TODAY'S PROGRAM</p>
                <h2>Upper Body</h2>
                <p className="exercise-count">6 exercises · 8 sets</p>
                <button className="start-button" onClick={() => setShowWorkout(true)}>
                  <Dumbbell size={18} /> Start workout
                </button>
              </div>
              <div className="hero-map">
                <MuscleMap active={['Chest', 'Back', 'Shoulders', 'Arms']} />
              </div>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon orange"><Flame size={18} /></div>
                <div><strong>{workouts.length ? 4 : 0}</strong><span>Day streak</span></div>
              </div>
              <div className="stat-card">
                <div className="stat-icon green"><Trophy size={18} /></div>
                <div><strong>{Math.round(volume / 1000)}k</strong><span>Kg volume</span></div>
              </div>
            </section>

            <section className="section-header">
              <h2>Recent activity</h2>
              <button onClick={() => setActiveTab('history')}>View all <ChevronRight size={16} /></button>
            </section>

            <div className="activity-list">
              {workouts.slice(0, 3).map((workout) => (
                <article className="activity-row" key={workout.id}>
                  <div className="activity-icon"><Activity size={18} /></div>
                  <div className="activity-main">
                    <strong>{workout.name}</strong>
                    <span>{workout.sets.length} sets · {workout.durationMinutes} min</span>
                  </div>
                  <time>{formatDate(workout.date)}</time>
                </article>
              ))}
              {workouts.length === 0 && (
                <article className="activity-row empty">Complete a workout to see your activity.</article>
              )}
            </div>
          </>
        )}

        {activeTab === 'history' && (
          <section className="tab-page">
            <p className="eyebrow">TRAINING LOG</p>
            <h1>History</h1>
            <div className="history-list">
              {workouts.map((workout) => (
                <article className="history-card" key={workout.id}>
                  <div className="history-date"><CalendarDays size={18} /><span>{formatDate(workout.date)}</span></div>
                  <h2>{workout.name}</h2>
                  <p><Timer size={15} /> {workout.durationMinutes} min · {workout.sets.length} sets</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'exercises' && (
          <section className="tab-page">
            <p className="eyebrow">EXERCISE LIBRARY</p>
            <h1>Exercises</h1>
            <label className="search-box">
              <Search size={18} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search exercises" />
            </label>
            <div className="exercise-list">
              {filteredExercises.map((exercise) => (
                <button
                  className="exercise-row"
                  key={exercise.id}
                  onClick={() => setSelectedExercise(exercise)}
                >
                  <span className="muscle-dot" style={{ background: muscleColors[exercise.muscle] }} />
                  <span><strong>{exercise.name}</strong><small>{exercise.muscle} · {exercise.equipment}</small></span>
                  <ChevronRight size={18} />
                </button>
              ))}
            </div>
          </section>
        )}
      </main>

      <nav className="bottom-nav" aria-label="Primary navigation">
        <button className={activeTab === 'home' ? 'active' : ''} onClick={() => setActiveTab('home')}>
          <Dumbbell size={21} /><span>Today</span>
        </button>
        <button className={activeTab === 'history' ? 'active' : ''} onClick={() => setActiveTab('history')}>
          <CalendarDays size={21} /><span>History</span>
        </button>
        <button className={activeTab === 'exercises' ? 'active' : ''} onClick={() => setActiveTab('exercises')}>
          <Activity size={21} /><span>Exercises</span>
        </button>
      </nav>

      {showWorkout && (
        <div className="sheet-backdrop" onMouseDown={() => setShowWorkout(false)}>
          <section className="workout-sheet" onMouseDown={(event) => event.stopPropagation()}>
            <div className="sheet-head">
              <div><p className="eyebrow">NEW SESSION</p><h2>Start workout</h2></div>
              <button onClick={() => setShowWorkout(false)} aria-label="Close"><X size={20} /></button>
            </div>
            <label>Workout name<input value={workoutName} onChange={(event) => setWorkoutName(event.target.value)} /></label>
            <p className="sheet-label">Choose an exercise</p>
            <div className="quick-exercises">
              {exercises.slice(0, 6).map((exercise) => (
                <button key={exercise.id} onClick={() => setSelectedExercise(exercise)}>
                  <span className="muscle-dot" style={{ background: muscleColors[exercise.muscle] }} />
                  {exercise.name}
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {selectedExercise && (
        <div className="sheet-backdrop" onMouseDown={() => setSelectedExercise(null)}>
          <section className="workout-sheet" onMouseDown={(event) => event.stopPropagation()}>
            <div className="sheet-head">
              <div><p className="eyebrow">{selectedExercise.muscle}</p><h2>{selectedExercise.name}</h2></div>
              <button onClick={() => setSelectedExercise(null)} aria-label="Close"><X size={20} /></button>
            </div>
            <div className="set-fields">
              <label>Weight (kg)<input type="number" value={sets.weight} onChange={(event) => setSets({ ...sets, weight: event.target.value })} /></label>
              <label>Reps<input type="number" value={sets.reps} onChange={(event) => setSets({ ...sets, reps: event.target.value })} /></label>
            </div>
            <button className="start-button wide" onClick={() => startOrSaveWorkout(selectedExercise)}>
              Complete set
            </button>
          </section>
        </div>
      )}
    </div>
  )
}

export default App
