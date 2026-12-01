import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  Activity,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Dumbbell,
  Flame,
  Pause,
  Play,
  Plus,
  Search,
  Timer,
  Trophy,
  User,
  X,
} from 'lucide-react'
import { db, seedDatabase, type Exercise, type WorkoutSet } from './db'
import './App.css'

const muscleColors: Record<Exercise['muscle'], string> = {
  Chest: '#ff6b4a',
  Back: '#f2aa4c',
  Shoulders: '#9fd35a',
  Arms: '#65b6e8',
  Core: '#d58ad8',
  Legs: '#54c6b1',
}

type ActiveWorkout = {
  name: string
  startedAt: string
  sets: WorkoutSet[]
}

const activeWorkoutStorageKey = 'opengym-active-workout'

function getStoredActiveWorkout(): ActiveWorkout | null {
  try {
    const stored = localStorage.getItem(activeWorkoutStorageKey)
    if (!stored) return null
    const parsed: unknown = JSON.parse(stored)
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'name' in parsed &&
      typeof parsed.name === 'string' &&
      parsed.name !== 'Full Body' &&
      'startedAt' in parsed &&
      typeof parsed.startedAt === 'string' &&
      Number.isFinite(Date.parse(parsed.startedAt)) &&
      'sets' in parsed &&
      Array.isArray(parsed.sets)
    ) return parsed as ActiveWorkout
    localStorage.removeItem(activeWorkoutStorageKey)
    return null
  } catch {
    return null
  }
}

function formatElapsed(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  return `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}

function getDayKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function getWorkoutStreak(workouts: { date: string }[]) {
  const days = new Set(workouts.map((workout) => getDayKey(new Date(workout.date))))
  const today = new Date()
  const todayKey = getDayKey(today)
  if (!days.has(todayKey)) today.setDate(today.getDate() - 1)

  let streak = 0
  while (days.has(getDayKey(today))) {
    streak += 1
    today.setDate(today.getDate() - 1)
  }
  return streak
}

function suggestedRounds(muscle: Exercise['muscle']) {
  return ['Chest', 'Back', 'Legs'].includes(muscle) ? 5 : 3
}

function ExerciseIllustration({ exercise }: { exercise: Exercise }) {
  const accent = muscleColors[exercise.muscle]
  const name = exercise.name
  if (name.includes('Pull-up') || name.includes('Chin-up') || name.includes('Australian Row') || name.includes('Curl') || name.includes('Hanging')) {
    const hanging = name.includes('Hanging') || name.includes('Pull') || name.includes('Chin')
    return (
      <svg className="exercise-illustration" viewBox="0 0 240 150" role="img" aria-label={`Technique illustration for ${name}`}>
        <rect x="20" y="18" width="200" height="6" rx="3" fill="#454852" />
        <circle cx="120" cy={hanging ? 48 : 54} r="10" fill="#f5f2eb" />
        {hanging ? (
          <>
            <path d="M120 58 L120 98" stroke="#f5f2eb" strokeWidth="12" strokeLinecap="round" />
            <path d="M120 72 L92 30 M120 72 L148 30" stroke="#f5f2eb" strokeWidth="8" strokeLinecap="round" />
            <path d="M120 98 L88 138 M120 98 L152 138" stroke={accent} strokeWidth="10" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M120 64 L120 95" stroke="#f5f2eb" strokeWidth="12" strokeLinecap="round" />
            <path d="M120 70 L70 24 M120 70 L170 24" stroke="#f5f2eb" strokeWidth="8" strokeLinecap="round" />
            <path d="M120 95 L75 128 M120 95 L165 128" stroke={accent} strokeWidth="10" strokeLinecap="round" />
            <line x1="30" y1="132" x2="210" y2="132" stroke="#454852" strokeWidth="5" strokeLinecap="round" />
          </>
        )}
      </svg>
    )
  }
  if (name.includes('Squat') || name.includes('Lunge')) {
    return (
      <svg className="exercise-illustration" viewBox="0 0 240 150" role="img" aria-label={`Technique illustration for ${name}`}>
        <circle cx="120" cy="28" r="10" fill="#f5f2eb" />
        <path d="M120 38 L120 82" stroke="#f5f2eb" strokeWidth="12" strokeLinecap="round" />
        <path d="M120 82 L82 112" stroke={accent} strokeWidth="12" strokeLinecap="round" />
        <path d="M120 82 L158 112" stroke={accent} strokeWidth="12" strokeLinecap="round" />
        <path d="M82 112 L64 132 M158 112 L176 132" stroke="#f5f2eb" strokeWidth="9" strokeLinecap="round" />
        <line x1="36" y1="136" x2="204" y2="136" stroke="#454852" strokeWidth="5" strokeLinecap="round" />
        {name.includes('Pistol') && <path d="M120 82 L190 118" stroke="#f5f2eb" strokeWidth="7" strokeLinecap="round" />}
      </svg>
    )
  }
  if (name.includes('Plank')) {
    return (
      <svg className="exercise-illustration" viewBox="0 0 240 150" role="img" aria-label={`Technique illustration for ${name}`}>
        <circle cx="52" cy="72" r="10" fill="#f5f2eb" />
        <path d="M62 82 L132 106 L190 106" stroke="#f5f2eb" strokeWidth="13" strokeLinecap="round" />
        <path d="M132 106 L112 132 M190 106 L210 132" stroke={accent} strokeWidth="10" strokeLinecap="round" />
        <line x1="28" y1="136" x2="220" y2="136" stroke="#454852" strokeWidth="5" strokeLinecap="round" />
      </svg>
    )
  }
  return (
    <svg className="exercise-illustration" viewBox="0 0 240 150" role="img" aria-label={`Technique illustration for ${name}`}>
      <circle cx="120" cy="30" r="10" fill="#f5f2eb" />
      {name.includes('Pike') ? (
        <>
          <path d="M120 40 L120 78 L64 122" stroke="#f5f2eb" strokeWidth="12" strokeLinecap="round" />
          <path d="M120 78 L176 122" stroke={accent} strokeWidth="12" strokeLinecap="round" />
          <path d="M120 40 L82 62 M120 40 L158 62" stroke="#f5f2eb" strokeWidth="8" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M120 40 L120 74 L176 96" stroke="#f5f2eb" strokeWidth="12" strokeLinecap="round" />
          <path d="M120 74 L64 96" stroke={accent} strokeWidth="12" strokeLinecap="round" />
          <path d="M64 96 L54 130 M176 96 L186 130" stroke="#f5f2eb" strokeWidth="9" strokeLinecap="round" />
        </>
      )}
      <line x1="28" y1="134" x2="212" y2="134" stroke="#454852" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

function ExerciseMotion({ exercise }: { exercise: Exercise }) {
  const [playing, setPlaying] = useState(true)
  const name = exercise.name.toLowerCase()
  const kind = name.includes('plank') ? 'hold'
    : name.includes('hanging leg') ? 'core'
      : name.includes('squat') || name.includes('lunge') ? 'legs'
        : name.includes('pike') ? 'pike'
          : name.includes('dip') ? 'dip'
            : name.includes('australian row') || name.includes('curl') ? 'row'
              : name.includes('pull-up') || name.includes('chin-up') ? 'pull'
                : 'push'
  const highlight = muscleColors[exercise.muscle]
  const movementHint = kind === 'push'
    ? 'Keep a straight line from head to heels; lower your chest and press the floor away.'
    : kind === 'pike'
      ? 'Keep hips high; bend elbows to lower your head between your hands, then press up.'
      : kind === 'pull'
        ? 'Start from a controlled hang; pull your elbows down and avoid swinging.'
        : kind === 'row'
          ? 'Keep your body straight; pull your chest toward the bar and lower slowly.'
          : kind === 'dip'
            ? 'Keep shoulders down; bend your elbows to lower, then press back up.'
            : kind === 'legs'
              ? 'Keep your whole foot grounded; bend hips and knees under control.'
              : kind === 'core'
                ? 'Keep shoulders active; raise your knees without swinging your body.'
                : 'Hold a straight line from head to heels and brace your core.'

  return (
    <section className={`motion-demo ${playing ? 'is-playing' : 'is-paused'}`}>
      <div className="motion-toolbar">
        <div>
          <strong>Movement demo</strong>
          <span>Schematic movement guide</span>
        </div>
        <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause movement demo' : 'Play movement demo'}>
          {playing ? <Pause size={17} /> : <Play size={17} />}
          {playing ? 'Pause' : 'Play'}
        </button>
      </div>
      <svg className={`motion-stage motion-${kind}`} viewBox="0 0 240 160" role="img" aria-label={`Animated movement demonstration for ${exercise.name}`}>
        <line x1="20" y1="140" x2="220" y2="140" className="motion-floor" />
        {(kind === 'pull' || kind === 'core') && <line x1="45" y1="20" x2="195" y2="20" className="motion-bar" />}
        {kind === 'push' && (
          <>
            <g className="motion-pose pose-a">
              <circle cx="42" cy="58" r="10" className="motion-head" />
              <path d="M53 63 L143 82" className="motion-body" />
              <ellipse cx="93" cy="72" rx="17" ry="7" fill={highlight} className="motion-target" />
              <path d="M78 69 L96 100 L124 132 M83 70 L103 96 L130 132" className="motion-limbs" />
              <path d="M143 82 L176 104 L205 112 M143 82 L177 102 L205 110" className="motion-limbs" />
            </g>
            <g className="motion-pose pose-b">
              <circle cx="42" cy="70" r="10" className="motion-head" />
              <path d="M53 75 L143 92" className="motion-body" />
              <ellipse cx="93" cy="84" rx="17" ry="7" fill={highlight} className="motion-target" />
              <path d="M78 81 L112 96 L124 132 M83 82 L116 100 L130 132" className="motion-limbs" />
              <path d="M143 92 L176 108 L205 116 M143 92 L177 107 L205 114" className="motion-limbs" />
            </g>
          </>
        )}
        {kind === 'pike' && (
          <>
            <g className="motion-pose pose-a">
              <circle cx="78" cy="111" r="10" className="motion-head" />
              <path d="M88 106 L126 61 L163 43" className="motion-body" />
              <path d="M97 97 L83 119 L74 136 M101 92 L91 118 L84 136" className="motion-limbs" />
              <path d="M126 61 L164 74 L200 119 M126 61 L158 81 L185 124" className="motion-limbs" />
              <ellipse cx="124" cy="64" rx="14" ry="9" fill={highlight} className="motion-target" />
            </g>
            <g className="motion-pose pose-b">
              <circle cx="78" cy="121" r="10" className="motion-head" />
              <path d="M88 116 L126 66 L163 43" className="motion-body" />
              <path d="M97 107 L89 123 L74 136 M101 102 L97 122 L84 136" className="motion-limbs" />
              <path d="M126 66 L164 74 L200 119 M126 66 L158 81 L185 124" className="motion-limbs" />
              <ellipse cx="124" cy="69" rx="14" ry="9" fill={highlight} className="motion-target" />
            </g>
          </>
        )}
        {kind === 'pull' && (
          <>
            <g className="motion-pose pose-a">
              <circle cx="120" cy="54" r="10" className="motion-head" />
              <path d="M120 66 L120 104" className="motion-body" />
              <path d="M120 72 L82 22 M120 72 L158 22" className="motion-limbs" />
              <path d="M120 104 L99 132 M120 104 L141 132" className="motion-limbs" />
              <path d="M112 73 Q120 67 128 73 L129 91 Q120 97 111 91Z" fill={highlight} className="motion-target" />
            </g>
            <g className="motion-pose pose-b">
              <circle cx="120" cy="38" r="10" className="motion-head" />
              <path d="M120 50 L120 91" className="motion-body" />
              <path d="M120 58 L91 22 M120 58 L149 22" className="motion-limbs" />
              <path d="M120 91 L99 126 M120 91 L141 126" className="motion-limbs" />
              <path d="M112 59 Q120 53 128 59 L129 79 Q120 85 111 79Z" fill={highlight} className="motion-target" />
            </g>
          </>
        )}
        {(kind === 'row' || kind === 'dip') && (
          <>
            {kind === 'row' && <line x1="30" y1="24" x2="210" y2="24" className="motion-bar" />}
            {kind === 'dip' && (
              <>
                <line x1="76" y1="68" x2="76" y2="138" className="motion-bar" />
                <line x1="164" y1="68" x2="164" y2="138" className="motion-bar" />
                <line x1="58" y1="68" x2="86" y2="68" className="motion-bar" />
                <line x1="154" y1="68" x2="182" y2="68" className="motion-bar" />
              </>
            )}
            <g className="motion-pose pose-a">
              {kind === 'row' ? (
                <>
                  <circle cx="49" cy="60" r="10" className="motion-head" />
                  <path d="M61 65 L137 82 L187 104" className="motion-body" />
                  <path d="M88 71 L104 92 L120 24 M92 72 L109 94 L126 24" className="motion-limbs" />
                  <path d="M137 82 L169 109 L203 124 M137 82 L172 108 L205 121" className="motion-limbs" />
                  <ellipse cx="104" cy="76" rx="15" ry="8" fill={highlight} className="motion-target" />
                </>
              ) : (
                <>
                  <circle cx="120" cy="39" r="10" className="motion-head" />
                  <path d="M120 51 L120 91" className="motion-body" />
                  <path d="M112 58 L76 68 M128 58 L164 68" className="motion-limbs" />
                  <path d="M120 91 L99 127 M120 91 L141 127" className="motion-limbs" />
                  <ellipse cx="120" cy="67" rx="12" ry="16" fill={highlight} className="motion-target" />
                </>
              )}
            </g>
            <g className="motion-pose pose-b">
              {kind === 'row' ? (
                <>
                  <circle cx="49" cy="47" r="10" className="motion-head" />
                  <path d="M61 52 L137 68 L187 104" className="motion-body" />
                  <path d="M88 58 L108 69 L120 24 M92 59 L113 72 L126 24" className="motion-limbs" />
                  <path d="M137 68 L169 103 L203 124 M137 68 L172 102 L205 121" className="motion-limbs" />
                  <ellipse cx="104" cy="62" rx="15" ry="8" fill={highlight} className="motion-target" />
                </>
              ) : (
                <>
                  <circle cx="120" cy="56" r="10" className="motion-head" />
                  <path d="M120 68 L120 101" className="motion-body" />
                  <path d="M112 73 L78 83 M128 73 L162 83" className="motion-limbs" />
                  <path d="M120 101 L99 131 M120 101 L141 131" className="motion-limbs" />
                  <ellipse cx="120" cy="81" rx="12" ry="16" fill={highlight} className="motion-target" />
                </>
              )}
            </g>
          </>
        )}
        {kind === 'legs' && (
          <>
            <g className="motion-pose pose-a">
              <circle cx="120" cy="27" r="10" className="motion-head" />
              <path d="M120 39 L120 78" className="motion-body" />
              <path d="M120 78 L98 111 L96 137 M120 78 L143 111 L146 137" className="motion-limbs" />
              <path d="M114 81 Q120 77 126 81 L126 105 Q120 111 114 105Z" fill={highlight} className="motion-target" />
              <path d="M112 43 L80 64 M128 43 L160 64" className="motion-limbs" />
            </g>
            <g className="motion-pose pose-b">
              <circle cx="120" cy="48" r="10" className="motion-head" />
              <path d="M120 60 L120 87" className="motion-body" />
              <path d="M120 87 L87 101 L91 137 M120 87 L155 101 L150 137" className="motion-limbs" />
              <path d="M114 86 Q120 82 126 86 L126 105 Q120 111 114 105Z" fill={highlight} className="motion-target" />
              <path d="M112 63 L83 78 M128 63 L157 78" className="motion-limbs" />
            </g>
          </>
        )}
        {(kind === 'hold' || kind === 'core') && (
          <>
            <g className="motion-pose pose-a">
              {kind === 'hold' ? (
                <>
                  <circle cx="43" cy="74" r="10" className="motion-head" />
                  <path d="M54 81 L126 105 L188 105" className="motion-body" />
                  <path d="M126 105 L111 136 M188 105 L205 136" className="motion-limbs" />
                  <ellipse cx="125" cy="98" rx="22" ry="7" fill={highlight} className="motion-target" />
                </>
              ) : (
                <>
                  <circle cx="120" cy="49" r="10" className="motion-head" />
                  <path d="M120 61 L120 99" className="motion-body" />
                  <path d="M120 72 L88 22 M120 72 L152 22" className="motion-limbs" />
                  <path d="M120 99 L110 134 M120 99 L130 134" className="motion-limbs" />
                  <ellipse cx="120" cy="81" rx="12" ry="14" fill={highlight} className="motion-target" />
                </>
              )}
            </g>
            <g className="motion-pose pose-b">
              {kind === 'hold' ? (
                <>
                  <circle cx="43" cy="74" r="10" className="motion-head" />
                  <path d="M54 81 L126 105 L188 105" className="motion-body" />
                  <path d="M126 105 L111 136 M188 105 L205 136" className="motion-limbs" />
                  <ellipse cx="125" cy="100" rx="22" ry="7" fill={highlight} className="motion-target" />
                </>
              ) : (
                <>
                  <circle cx="120" cy="42" r="10" className="motion-head" />
                  <path d="M120 54 L120 91" className="motion-body" />
                  <path d="M120 67 L88 22 M120 67 L152 22" className="motion-limbs" />
                  <path d="M120 91 L100 105 L105 125 M120 91 L140 105 L135 125" className="motion-limbs" />
                  <ellipse cx="120" cy="76" rx="12" ry="14" fill={highlight} className="motion-target" />
                </>
              )}
            </g>
          </>
        )}
      </svg>
      <p className="motion-caption">
        <span className="target-swatch" style={{ background: highlight }} />
        {movementHint}
      </p>
    </section>
  )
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

function DetailedMuscleMap({ exercise }: { exercise: Exercise }) {
  const color = (...terms: string[]) => (exercise.targets ?? []).some((target) =>
    terms.some((term) => target.toLowerCase().includes(term)),
  ) ? muscleColors[exercise.muscle] : '#343740'
  return (
    <div className="detailed-map">
      <svg viewBox="0 0 300 230" role="img" aria-label={`${exercise.name} targets ${exercise.targets?.join(', ')}`}>
        <g transform="translate(22 4)">
          <text x="54" y="12" textAnchor="middle" className="map-view-label">FRONT</text>
          <circle cx="54" cy="33" r="13" fill="#343740" />
          <path d="M39 52 Q54 45 69 52 L73 91 L54 101 L35 91Z" fill={color('chest')} />
          <path d="M39 54 L24 61 L15 88 L27 96 L38 81Z" fill={color('delt', 'shoulder')} />
          <path d="M69 54 L84 61 L93 88 L81 96 L70 81Z" fill={color('delt', 'shoulder')} />
          <path d="M35 92 L54 101 L73 92 L69 131 L54 137 L39 131Z" fill={color('abs', 'core', 'oblique', 'hip flexor')} />
          <path d="M39 132 L54 137 L69 132 L66 166 L54 171 L42 166Z" fill={color('quad')} />
          <path d="M42 166 L54 171 L52 211 L41 211Z" fill={color('calf')} />
          <path d="M66 166 L54 171 L56 211 L67 211Z" fill={color('calf')} />
          <path d="M22 93 L16 126 L25 128 L34 99Z" fill={color('bicep', 'forearm')} />
          <path d="M86 93 L92 126 L83 128 L74 99Z" fill={color('bicep', 'forearm')} />
        </g>
        <g transform="translate(168 4)">
          <text x="54" y="12" textAnchor="middle" className="map-view-label">BACK</text>
          <circle cx="54" cy="33" r="13" fill="#343740" />
          <path d="M39 52 Q54 45 69 52 L74 91 L54 103 L34 91Z" fill={color('upper back', 'mid back')} />
          <path d="M39 54 L24 61 L15 88 L27 96 L38 81Z" fill={color('rear delt')} />
          <path d="M69 54 L84 61 L93 88 L81 96 L70 81Z" fill={color('rear delt')} />
          <path d="M36 88 L54 101 L72 88 L67 130 L54 139 L41 130Z" fill={color('lat')} />
          <path d="M41 131 L54 139 L67 131 L66 166 L54 172 L42 166Z" fill={color('glute')} />
          <path d="M42 166 L54 172 L52 211 L41 211Z" fill={color('hamstring')} />
          <path d="M66 166 L54 172 L56 211 L67 211Z" fill={color('hamstring')} />
          <path d="M22 93 L16 126 L25 128 L34 99Z" fill={color('tricep')} />
          <path d="M86 93 L92 126 L83 128 L74 99Z" fill={color('tricep')} />
        </g>
      </svg>
      <div className="target-tags">
        {(exercise.targets ?? []).map((target) => (
          <span key={target} style={{ borderColor: `${muscleColors[exercise.muscle]}70`, color: muscleColors[exercise.muscle] }}>{target}</span>
        ))}
      </div>
    </div>
  )
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(date))
}

const workoutPlans = [
  {
    name: 'Push',
    muscles: ['Chest', 'Shoulders', 'Arms'],
    exercises: ['Push-up', 'Diamond Push-up', 'Pike Push-up'],
  },
  {
    name: 'Pull',
    muscles: ['Back', 'Arms'],
    exercises: ['Pull-up', 'Chin-up', 'Australian Row'],
  },
  {
    name: 'Legs & Core',
    muscles: ['Legs', 'Core'],
    exercises: ['Squat', 'Reverse Lunge', 'Plank'],
  },
]

function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'history' | 'exercises'>('home')
  const [query, setQuery] = useState('')
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null)
  const [warmupWorkoutName, setWarmupWorkoutName] = useState<string | null>(null)
  const [warmupCompleted, setWarmupCompleted] = useState(false)
  const [painStopAcknowledged, setPainStopAcknowledged] = useState(false)
  const [activeWorkout, setActiveWorkout] = useState<ActiveWorkout | null>(getStoredActiveWorkout)
  const [sets, setSets] = useState({ reps: '10', seconds: '' })
  const [now, setNow] = useState(0)
  const [dayLabel, setDayLabel] = useState('')

  useEffect(() => {
    seedDatabase()
  }, [])

  useEffect(() => {
    if (activeWorkout) localStorage.setItem(activeWorkoutStorageKey, JSON.stringify(activeWorkout))
    else localStorage.removeItem(activeWorkoutStorageKey)
  }, [activeWorkout])

  useEffect(() => {
    const updateTime = () => {
      setNow(Date.now())
      setDayLabel(new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date()).toUpperCase())
    }
    updateTime()
    const timer = window.setInterval(updateTime, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const exercises = useLiveQuery(() => db.exercises.toArray()) ?? []
  const workouts = useLiveQuery(() => db.workouts.reverse().toArray()) ?? []
  const filteredExercises = exercises.filter((exercise) =>
    exercise.name.toLowerCase().includes(query.toLowerCase()) ||
    exercise.muscle.toLowerCase().includes(query.toLowerCase()),
  )

  const volume = workouts.reduce(
    (total, workout) => total + workout.sets.reduce((sum, set) => sum + set.reps, 0),
    0,
  )

  const elapsedSeconds = activeWorkout
    ? Math.max(0, Math.floor((now - new Date(activeWorkout.startedAt).getTime()) / 1000))
    : 0
  const canFinishWorkout = elapsedSeconds >= 30 * 60 && Boolean(activeWorkout?.sets.length)
  const dayStreak = getWorkoutStreak(workouts)
  const highlightedMuscles = activeWorkout?.name === 'Push'
    ? ['Chest', 'Shoulders', 'Arms'] as Exercise['muscle'][]
    : activeWorkout?.name === 'Pull'
      ? ['Back', 'Arms'] as Exercise['muscle'][]
      : activeWorkout?.name === 'Legs & Core'
        ? ['Core', 'Legs'] as Exercise['muscle'][]
        : []

  function startWorkout(name: string) {
    if (activeWorkout) return
    setWarmupCompleted(false)
    setPainStopAcknowledged(false)
    setWarmupWorkoutName(name)
  }

  function beginWorkout() {
    if (!warmupWorkoutName || !warmupCompleted || !painStopAcknowledged || activeWorkout) return
    const name = warmupWorkoutName
    setActiveWorkout({ name, startedAt: new Date().toISOString(), sets: [] })
    setWarmupWorkoutName(null)
  }

  function cancelWarmup() {
    setWarmupWorkoutName(null)
    setWarmupCompleted(false)
    setPainStopAcknowledged(false)
  }

  function scrollToPlans() {
    document.getElementById('workout-plans')?.scrollIntoView({ behavior: 'smooth' })
  }

  function openExercise(exercise: Exercise) {
    setSets(exercise.name === 'Plank' ? { reps: '', seconds: '60' } : { reps: '10', seconds: '' })
    setSelectedExercise(exercise)
  }

  async function addWorkoutSet(exercise: Exercise) {
    if (!activeWorkout) return
    const reps = Number(sets.reps)
    const seconds = Number(sets.seconds)
    if (!Number.isFinite(reps) || reps < 0 || !Number.isFinite(seconds) || seconds < 0 || (reps === 0 && seconds === 0)) return

    const exerciseSets = activeWorkout.sets.filter((set) => set.exerciseId === exercise.id)
    if (exerciseSets.length >= suggestedRounds(exercise.muscle)) return
    setActiveWorkout({
      ...activeWorkout,
      sets: [...activeWorkout.sets, {
        exerciseId: exercise.id,
        reps,
        seconds,
        completed: true,
      }],
    })
    await db.exercises.update(exercise.id, {
      lastReps: reps || undefined,
      lastSeconds: seconds || undefined,
    })
    setSelectedExercise(null)
    setSets({ reps: '10', seconds: '' })
  }

  async function finishWorkout() {
    if (!activeWorkout || !canFinishWorkout) return
    await db.workouts.add({
      name: activeWorkout.name,
      date: new Date().toISOString(),
      durationMinutes: Math.floor(elapsedSeconds / 60),
      sets: activeWorkout.sets,
    })
    setActiveWorkout(null)
  }

  function discardWorkout() {
    if (!activeWorkout) return
    if (window.confirm('Discard this workout? It will not count toward your history or streak.')) {
      setActiveWorkout(null)
    }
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
                <p className="eyebrow">{dayLabel}</p>
                <h1>Ready to train?</h1>
              </div>
              <button
                className="round-add"
                onClick={() => activeWorkout ? setActiveTab('exercises') : scrollToPlans()}
                aria-label={activeWorkout ? 'Add exercise' : 'Choose a workout split'}
              >
                <Plus size={24} />
              </button>
            </section>

            <section className="hero-card">
              <div className="hero-copy">
                <span className="status-dot" />
                <p className="card-label">{activeWorkout ? 'WORKOUT IN PROGRESS' : 'CHOOSE A SPLIT'}</p>
                <h2>{activeWorkout?.name ?? 'Train one focus at a time'}</h2>
                {activeWorkout ? (
                  <>
                    <p className="exercise-count"><Clock3 size={15} /> {formatElapsed(elapsedSeconds)} elapsed · {activeWorkout.sets.length} rounds logged</p>
                    <button className="start-button" onClick={() => setActiveTab('exercises')}>
                      <Plus size={18} /> Add exercise
                    </button>
                    <button className="finish-button" disabled={!canFinishWorkout} onClick={finishWorkout}>
                      <Check size={17} /> {canFinishWorkout ? 'Finish workout' : `Finish in ${formatElapsed(30 * 60 - elapsedSeconds)}`}
                    </button>
                    <button className="discard-button" onClick={discardWorkout}>Discard</button>
                  </>
                ) : (
                  <>
                    <p className="exercise-count">Push · Pull · Legs & Core</p>
                    <button className="start-button" onClick={scrollToPlans}>
                      <Dumbbell size={18} /> Choose a split
                    </button>
                  </>
                )}
              </div>
              <div className="hero-map">
                <MuscleMap active={highlightedMuscles} />
              </div>
            </section>

            <section className="workout-programs" id="workout-plans">
              <div className="section-header">
                <h2>Workout plans</h2>
                <button onClick={() => setActiveTab('exercises')}>All exercises <ChevronRight size={16} /></button>
              </div>
              <div className="plan-list">
                {workoutPlans.map((plan) => (
                  <article className="plan-card" key={plan.name}>
                    <div className="plan-heading">
                      <strong>{plan.name}</strong>
                      <span>{plan.exercises.length} exercises</span>
                    </div>
                    <div className="plan-muscles">
                      {plan.muscles.map((muscle) => (
                        <span
                          key={muscle}
                          style={{ background: `${muscleColors[muscle as Exercise['muscle']]}22`, color: muscleColors[muscle as Exercise['muscle']] }}
                        >
                          {muscle}
                        </span>
                      ))}
                    </div>
                    <div className="plan-exercises">
                      {plan.exercises.map((exerciseName) => (
                        <div className="plan-exercise" key={exerciseName}>
                          <button onClick={() => {
                            const exercise = exercises.find((item) => item.name === exerciseName)
                            if (exercise) openExercise(exercise)
                          }}>{exerciseName}</button>
                          <small>{exercises.find((item) => item.name === exerciseName)?.targets?.join(' · ')}</small>
                        </div>
                      ))}
                    </div>
                    <button className="plan-start" disabled={Boolean(activeWorkout)} onClick={() => startWorkout(plan.name)}>
                      <Dumbbell size={14} /> {activeWorkout ? 'Workout in progress' : `Start ${plan.name}`}
                    </button>
                  </article>
                ))}
              </div>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon orange"><Flame size={18} /></div>
                <div><strong>{dayStreak}</strong><span>Day streak</span></div>
              </div>
              <div className="stat-card">
                <div className="stat-icon green"><Trophy size={18} /></div>
                <div><strong>{volume}</strong><span>Total reps</span></div>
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
                  <div className="history-muscles">
                    {Array.from(new Set(workout.sets.map((set) =>
                      exercises.find((exercise) => exercise.id === set.exerciseId)?.targets ?? [],
                    ).flat())).map((target) => (
                      <span key={target}>{target}</span>
                    ))}
                  </div>
                  <div className="history-rounds">
                    {workout.sets.map((set, index) => (
                      <span key={`${set.exerciseId}-${index}`}>
                        {exercises.find((exercise) => exercise.id === set.exerciseId)?.name}: {set.reps > 0 ? `${set.reps} reps` : `${set.seconds}s hold`}
                      </span>
                    ))}
                  </div>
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
                  onClick={() => openExercise(exercise)}
                >
                  <span className="exercise-thumb"><ExerciseIllustration exercise={exercise} /></span>
                  <span><strong>{exercise.name}</strong><small>{exercise.targets?.join(' · ')}</small></span>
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

      {warmupWorkoutName && (
        <div className="sheet-backdrop" onMouseDown={cancelWarmup}>
          <section className="workout-sheet warmup-sheet" role="dialog" aria-modal="true" aria-labelledby="warmup-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="sheet-head">
              <div><p className="eyebrow">BEFORE YOU TRAIN</p><h2 id="warmup-title">{warmupWorkoutName}</h2></div>
              <button onClick={cancelWarmup} aria-label="Cancel workout"><X size={20} /></button>
            </div>
            <div className="pain-notice">
              <strong>Warm up first</strong>
              <p>You mentioned right shoulder and lower-back pain. Complete only stretches or warm-up movements cleared for you by a healthcare professional. If you haven’t been assessed or aren’t sure what’s safe, check with a clinician before training. Don’t push through pain; stop if it gets worse.</p>
            </div>
            <label className="warmup-check">
              <input type="checkbox" checked={warmupCompleted} onChange={(event) => setWarmupCompleted(event.target.checked)} />
              <span>I’ve completed stretching/warm-up that is safe for me.</span>
            </label>
            <label className="warmup-check">
              <input type="checkbox" checked={painStopAcknowledged} onChange={(event) => setPainStopAcknowledged(event.target.checked)} />
              <span>I’ll stop if my pain worsens during this workout.</span>
            </label>
            <button className="start-button wide" disabled={!warmupCompleted || !painStopAcknowledged} onClick={beginWorkout}>
              <Dumbbell size={18} /> Start {warmupWorkoutName}
            </button>
          </section>
        </div>
      )}

      {selectedExercise && (
        <div className="sheet-backdrop" onMouseDown={() => setSelectedExercise(null)}>
          <section className="workout-sheet" onMouseDown={(event) => event.stopPropagation()}>
            <div className="sheet-head">
              <div><p className="eyebrow">{selectedExercise.muscle} · {selectedExercise.equipment}</p><h2>{selectedExercise.name}</h2></div>
              <button onClick={() => setSelectedExercise(null)} aria-label="Close"><X size={20} /></button>
            </div>
            <div className="technique-panel">
              <ExerciseMotion exercise={selectedExercise} />
              <DetailedMuscleMap exercise={selectedExercise} />
              <div className="technique-cues">
                <strong>Technique cues</strong>
                <ol>
                  {(selectedExercise.cues ?? []).map((cue) => <li key={cue}>{cue}</li>)}
                </ol>
              </div>
            </div>
            {activeWorkout ? (
              <>
                <p className="round-hint">
                  Drop-set rounds: {activeWorkout.sets.filter((set) => set.exerciseId === selectedExercise.id).length} / {suggestedRounds(selectedExercise.muscle)} suggested
                </p>
                <div className="set-fields">
                  <label>Reps<input min="0" type="number" value={sets.reps} onChange={(event) => setSets({ ...sets, reps: event.target.value })} /></label>
                  <label>Hold seconds (optional)<input min="0" type="number" value={sets.seconds} onChange={(event) => setSets({ ...sets, seconds: event.target.value })} /></label>
                </div>
                <button
                  className="start-button wide"
                  disabled={activeWorkout.sets.filter((set) => set.exerciseId === selectedExercise.id).length >= suggestedRounds(selectedExercise.muscle)}
                  onClick={() => addWorkoutSet(selectedExercise)}
                >
                  <Plus size={18} /> Add dropset round
                </button>
              </>
            ) : (
              <p className="split-required">Choose a Push, Pull, or Legs &amp; Core split before adding this exercise to a workout.</p>
            )}
          </section>
        </div>
      )}
    </div>
  )
}

export default App
