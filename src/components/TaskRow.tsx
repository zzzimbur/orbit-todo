import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { motion } from 'framer-motion'
import { Check, Trash2 } from 'lucide-react'
import type { Task } from '../lib/tasks'

type TaskRowProps = {
  task: Task
  index: number
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onRename: (id: string, title: string) => void
}

const COLORS = ['#ff9a76', '#ff4d8d', '#8b5cf6', '#22d3ee', '#ffd166']

const PARTICLES = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2
  const distance = 18 + (i % 3) * 9
  return {
    tx: Math.cos(angle) * distance,
    ty: Math.sin(angle) * distance - 5,
    color: COLORS[i % COLORS.length],
    delay: i * 12,
  }
})

export default function TaskRow({
  task,
  index,
  onToggle,
  onDelete,
  onRename,
}: TaskRowProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(task.title)
  const [burst, setBurst] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!editing) return
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [editing])

  useEffect(() => {
    setDraft(task.title)
  }, [task.title])

  function commit() {
    const value = draft.trim()
    if (value && value !== task.title) {
      onRename(task.id, value)
    } else {
      setDraft(task.title)
    }
    setEditing(false)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      commit()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setDraft(task.title)
      setEditing(false)
    }
  }

  function toggle() {
    if (!task.done) setBurst((value) => value + 1)
    onToggle(task.id)
  }

  return (
    <motion.li
      layout="position"
      className="task"
      initial={{ opacity: 0, y: 10, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{
        opacity: 0,
        x: 14,
        scale: 0.97,
        transition: { duration: 0.16, ease: [0.4, 0, 1, 1] },
      }}
      transition={{
        duration: 0.26,
        ease: [0.16, 1, 0.3, 1],
        delay: Math.min(index * 0.025, 0.15),
      }}
    >
      <div className="check-wrap">
        <motion.button
          type="button"
          className="check"
          data-done={task.done}
          aria-pressed={task.done}
          aria-label={
            task.done
              ? `Снять отметку с задачи «${task.title}»`
              : `Отметить задачу «${task.title}» выполненной`
          }
          onClick={toggle}
          whileTap={{ scale: 0.86 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        >
          <span className="check-glow" aria-hidden="true" />
          <Check className="check-icon" size={15} strokeWidth={3.2} />
        </motion.button>

        {burst > 0 && (
          <span className="burst" key={burst} aria-hidden="true">
            {PARTICLES.map((particle, i) => (
              <i
                key={i}
                style={
                  {
                    '--tx': `${particle.tx}px`,
                    '--ty': `${particle.ty}px`,
                    background: particle.color,
                    animationDelay: `${particle.delay}ms`,
                  } as CSSProperties
                }
              />
            ))}
          </span>
        )}
      </div>

      {editing ? (
        <input
          ref={inputRef}
          className="task-edit"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={handleKeyDown}
          maxLength={160}
          aria-label="Новое название задачи"
        />
      ) : (
        <button
          type="button"
          className="task-title"
          data-done={task.done}
          onClick={toggle}
          onDoubleClick={() => setEditing(true)}
          title="Двойной клик — изменить"
        >
          {task.title}
        </button>
      )}

      <button
        type="button"
        className="task-delete"
        aria-label={`Удалить задачу «${task.title}»`}
        onClick={() => onDelete(task.id)}
      >
        <Trash2 size={16} />
      </button>
    </motion.li>
  )
}
