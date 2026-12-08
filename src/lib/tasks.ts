export type Task = {
  id: string
  title: string
  done: boolean
  createdAt: number
}

export type Filter = 'all' | 'active' | 'done'

export const STORAGE_KEY = 'orbit-tasks-v1'

const seedTitles: Array<Pick<Task, 'title' | 'done'>> = [
  { title: 'Навести порядок в делах на неделю', done: false },
  { title: 'Отметить выполненное — прогресс сохранится', done: true },
  { title: 'Добавить свою первую задачу', done: false },
]

export function makeId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `task-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function seedTasks(): Task[] {
  const now = Date.now()
  return seedTitles.map((task, index) => ({
    ...task,
    id: makeId(),
    createdAt: now + index,
  }))
}

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    // Первый визит: показываем три примера, чтобы интерфейс ожил сразу.
    if (raw === null) return seedTasks()

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    return parsed
      .filter(
        (item): item is Record<string, unknown> =>
          typeof item === 'object' && item !== null,
      )
      .filter(
        (item) =>
          typeof item.id === 'string' && typeof item.title === 'string',
      )
      .map((item) => ({
        id: item.id as string,
        title: item.title as string,
        done: Boolean(item.done),
        createdAt:
          typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
      }))
  } catch {
    return []
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  } catch {
    // Приватный режим или переполненное хранилище — приложение продолжит работать.
  }
}

export function plural(
  count: number,
  one: string,
  few: string,
  many: string,
): string {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few
  return many
}

export function formatToday(): string {
  const label = new Intl.DateTimeFormat('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date())
  return label.charAt(0).toUpperCase() + label.slice(1)
}
