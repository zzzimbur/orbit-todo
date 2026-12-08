import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import type { FormEvent, PointerEvent } from 'react'
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  useSpring,
} from 'framer-motion'
import type { Variants } from 'framer-motion'
import { ArrowUp, Github, Sparkles } from 'lucide-react'
import ProgressRing from './components/ProgressRing'
import TaskRow from './components/TaskRow'
import {
  formatToday,
  loadTasks,
  makeId,
  plural,
  saveTasks,
} from './lib/tasks'
import type { Filter, Task } from './lib/tasks'

const Background3D = lazy(() => import('./components/Background3D'))

const GITHUB_URL = 'https://github.com/zzzimbur/orbit-todo'

const FILTERS: Array<{ id: Filter; label: string }> = [
  { id: 'all', label: 'Все' },
  { id: 'active', label: 'Активные' },
  { id: 'done', label: 'Готово' },
]

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1]

const heroVariants: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08, delayChildren: 0.12 },
  },
}

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: EASE },
  },
}

const SPRING = { type: 'spring', stiffness: 150, damping: 20, mass: 0.6 } as const

function EmptyState({ filter }: { filter: Filter }) {
  const copy =
    filter === 'done'
      ? {
          title: 'Пока ничего не выполнено',
          text: 'Отметьте задачу галочкой — она сразу появится здесь.',
        }
      : filter === 'active'
        ? {
            title: 'Все задачи выполнены',
            text: 'Отличная работа. Самое время добавить новую задачу.',
          }
        : {
            title: 'Здесь пока пусто',
            text: 'Добавьте первую задачу — и она сразу попадёт на орбиту.',
          }

  return (
    <motion.div
      className="empty"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="empty-orb" aria-hidden="true">
        <span />
        <span />
        <Sparkles size={18} />
      </div>
      <p className="empty-title">{copy.title}</p>
      <p className="empty-text">{copy.text}</p>
    </motion.div>
  )
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks)
  const [filter, setFilter] = useState<Filter>('all')
  const [draft, setDraft] = useState('')
  const [shake, setShake] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()

  const rotateX = useSpring(0, SPRING)
  const rotateY = useSpring(0, SPRING)

  useEffect(() => {
    saveTasks(tasks)
  }, [tasks])

  useEffect(() => {
    if (!shake) return
    const timer = window.setTimeout(() => setShake(false), 450)
    return () => window.clearTimeout(timer)
  }, [shake])

  const total = tasks.length
  const done = tasks.filter((task) => task.done).length
  const active = total - done

  const visible = tasks.filter((task) => {
    if (filter === 'active') return !task.done
    if (filter === 'done') return task.done
    return true
  })

  const counts: Record<Filter, number> = {
    all: total,
    active,
    done,
  }

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const title = draft.trim()

    if (!title) {
      setShake(true)
      inputRef.current?.focus()
      return
    }

    const task: Task = {
      id: makeId(),
      title,
      done: false,
      createdAt: Date.now(),
    }

    setTasks((current) => [task, ...current])
    setDraft('')
    if (filter === 'done') setFilter('active')
    inputRef.current?.focus()
  }

  function toggleTask(id: string) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task,
      ),
    )
  }

  function deleteTask(id: string) {
    setTasks((current) => current.filter((task) => task.id !== id))
  }

  function renameTask(id: string, title: string) {
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, title } : task)),
    )
  }

  function clearCompleted() {
    setTasks((current) => current.filter((task) => !task.done))
  }

  function handleTilt(event: PointerEvent<HTMLDivElement>) {
    if (reduceMotion || event.pointerType !== 'mouse') return
    const element = cardRef.current
    if (!element) return

    const rect = element.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5

    rotateY.set(x * 7)
    rotateX.set(y * -6)
    element.style.setProperty('--mx', `${(x + 0.5) * 100}%`)
    element.style.setProperty('--my', `${(y + 0.5) * 100}%`)
  }

  function resetTilt() {
    rotateX.set(0)
    rotateY.set(0)
    cardRef.current?.style.setProperty('--mx', '50%')
    cardRef.current?.style.setProperty('--my', '0%')
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="app">
        <div className="bg-base" aria-hidden="true" />
        <div className="canvas-layer" aria-hidden="true">
          <Suspense fallback={null}>
            <Background3D />
          </Suspense>
        </div>
        <div className="grain" aria-hidden="true" />

        <div className="shell">
          <header className="topbar">
            <a className="brand" href="/" aria-label="Orbit — обновить страницу">
              <span className="brand-orb" aria-hidden="true" />
              <span className="brand-name">orbit</span>
            </a>

            <div className="topbar-actions">
              <span
                className="status-chip"
                title="Задачи хранятся только в вашем браузере"
              >
                <span className="pulse-dot" aria-hidden="true" />
                local-first
              </span>
              <a
                className="icon-btn"
                href={GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                aria-label="Открыть код проекта на GitHub"
              >
                <Github size={18} />
              </a>
            </div>
          </header>

          <main className="layout">
            <motion.section
              className="hero"
              variants={heroVariants}
              initial="hidden"
              animate="show"
            >
              <motion.p className="eyebrow" variants={fadeUp}>
                <Sparkles size={14} aria-hidden="true" />
                3D · local-first · без регистрации
              </motion.p>

              <motion.h1 variants={fadeUp}>
                Задачи, которые всегда{' '}
                <span className="gradient-text">на орбите</span>.
              </motion.h1>

              <motion.p className="lede" variants={fadeUp}>
                Спокойный список дел с объёмным фоном. Добавляйте, отмечайте и
                удаляйте задачи — всё сохраняется в браузере даже после
                перезагрузки.
              </motion.p>

              <motion.div className="hints" variants={fadeUp}>
                <span className="hint">
                  <kbd>Enter</kbd> добавить
                </span>
                <span className="hint">
                  <kbd>2× клик</kbd> изменить
                </span>
                <span className="hint">
                  <kbd>localStorage</kbd> сохранит
                </span>
              </motion.div>
            </motion.section>

            <motion.div
              className="card-stage"
              initial={{ opacity: 0, y: 28, scale: 0.975 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
              style={{ rotateX, rotateY, transformPerspective: 1400 }}
            >
              <div className="card-aura" aria-hidden="true" />

              <div
                className="app-card"
                ref={cardRef}
                onPointerMove={handleTilt}
                onPointerLeave={resetTilt}
              >
                <div className="card-head">
                  <div>
                    <p className="card-date">{formatToday()}</p>
                    <h2>Мои задачи</h2>
                  </div>
                  <ProgressRing done={done} total={total} />
                </div>

                <form
                  className={`add-form${shake ? ' is-shaking' : ''}`}
                  onSubmit={addTask}
                >
                  <input
                    ref={inputRef}
                    className="add-input"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder="Добавить задачу…"
                    maxLength={160}
                    autoComplete="off"
                    aria-label="Новая задача"
                  />
                  <motion.button
                    type="submit"
                    className="add-btn"
                    aria-label="Добавить задачу"
                    whileTap={{ scale: 0.92 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  >
                    <ArrowUp size={18} strokeWidth={2.6} />
                  </motion.button>
                </form>

                <div className="tabs" role="tablist" aria-label="Фильтр задач">
                  {FILTERS.map((item) => {
                    const isActive = filter === item.id
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        className={`tab${isActive ? ' is-active' : ''}`}
                        onClick={() => setFilter(item.id)}
                      >
                        {isActive && (
                          <motion.span
                            className="tab-pill"
                            layoutId="tab-pill"
                            transition={{
                              type: 'spring',
                              stiffness: 480,
                              damping: 38,
                            }}
                          />
                        )}
                        <span className="tab-label">
                          {item.label}
                          <span className="tab-count">{counts[item.id]}</span>
                        </span>
                      </button>
                    )
                  })}
                </div>

                <div className="list-wrap">
                  <ul className="task-list">
                    <AnimatePresence initial={false} mode="popLayout">
                      {visible.map((task, index) => (
                        <TaskRow
                          key={task.id}
                          task={task}
                          index={index}
                          onToggle={toggleTask}
                          onDelete={deleteTask}
                          onRename={renameTask}
                        />
                      ))}
                    </AnimatePresence>
                  </ul>

                  <AnimatePresence mode="wait">
                    {visible.length === 0 && (
                      <EmptyState key={filter} filter={filter} />
                    )}
                  </AnimatePresence>
                </div>

                <div className="card-foot">
                  <span className="remaining">
                    <span className="status-dot" aria-hidden="true" />
                    {active} {plural(active, 'задача', 'задачи', 'задач')} в работе
                  </span>

                  <AnimatePresence initial={false}>
                    {done > 0 && (
                      <motion.button
                        type="button"
                        className="clear-btn"
                        onClick={clearCompleted}
                        initial={{ opacity: 0, x: 8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 8 }}
                        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      >
                        Очистить готовые
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>

                <p className="sr-only" aria-live="polite">
                  {total} {plural(total, 'задача', 'задачи', 'задач')}, {done}{' '}
                  выполнено
                </p>
              </div>
            </motion.div>
          </main>

          <footer className="footer">
            <span>
              © {new Date().getFullYear()} Orbit · данные остаются в вашем
              браузере
            </span>
            <span className="footer-links">
              <a href={GITHUB_URL} target="_blank" rel="noreferrer">
                GitHub
              </a>
              <span aria-hidden="true">·</span>
              <span>React · Three.js · Framer Motion</span>
            </span>
          </footer>
        </div>
      </div>
    </MotionConfig>
  )
}
