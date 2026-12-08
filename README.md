# Orbit — 3D to-do list

Минималистичный список задач с объёмным фоном на Three.js, стеклянной карточкой и плавными микроанимациями. Все задачи хранятся в `localStorage` — перезагрузка страницы ничего не стирает.

**Демо:** https://orbit-todo.vercel.app — ссылка появится после деплоя (см. раздел «Деплой»).
**Код:** https://github.com/zzzimbur/orbit-todo

![Orbit — десктоп](docs/screenshot-desktop.png)

## Что умеет

- ✅ Создание задач — ввод + `Enter` или кнопка со стрелкой.
- ✅ Отметка выполнения — кастомный чекбокс с градиентом и мини-салютом из частиц.
- ✅ Удаление — кнопка-корзина в строке задачи.
- ✅ Сохранение — список, отметки и порядок живут в `localStorage` и переживают перезагрузку.
- ✅ Фильтры «Все / Активные / Готово» с анимированным переключателем.
- ✅ Редактирование по двойному клику, `Enter` — сохранить, `Esc` — отменить.
- ✅ «Очистить готовые», прогресс-кольцо и живые счётчики.
- ✅ Адаптивная вёрстка: десктоп, планшет, мобильный.
- ✅ Пустые состояния, доступность с клавиатуры, `prefers-reduced-motion` и `prefers-reduced-transparency`.

![Orbit — мобильная версия](docs/screenshot-mobile.png)

## Стек

- **React 19 + TypeScript + Vite**
- **Three.js / @react-three/fiber / drei** — 3D-сцена: стеклянный torus knot, «жидкая» сфера, металлические кольца, частицы и параллакс камеры за курсором.
- **Framer Motion** — вход элементов, layout-анимации списка и табов, hover/press-микроинтеракции, поддержка reduced motion.
- **CSS** — glassmorphism с подсветкой от курсора, зерно, градиенты, кастомные чекбоксы и частицы.
- **localStorage** — персистентность без бэкенда и регистрации.

## Локальный запуск

```bash
npm install
npm run dev
```

Сборка и предпросмотр production-версии:

```bash
npm run build
npm run preview
```

## Деплой на Vercel

Проект — обычное Vite-приложение, Vercel определяет его автоматически.

```bash
npx vercel --prod
```

Либо импортировать репозиторий на [vercel.com/new](https://vercel.com/new): framework preset — **Vite**, build command — `npm run build`, output directory — `dist`.

## Как это работает

Задачи лежат в состоянии React и синхронизируются с `localStorage` (ключ `orbit-tasks-v1`) в `useEffect`. При первом визите создаются три демо-задачи, чтобы интерфейс не выглядел пустым; после этого сохраняется ровно то, что сделал пользователь, включая пустой список.

Структура:

```text
src/
├── App.tsx                    # состояние, фильтры, карточка, hero
├── components/
│   ├── Background3D.tsx       # Three.js-сцена и параллакс камеры
│   ├── ProgressRing.tsx       # SVG-кольцо прогресса
│   └── TaskRow.tsx            # строка задачи, редактирование, конфетти
├── lib/tasks.ts               # типы, localStorage, плюрализация
└── styles.css                 # дизайн-система и адаптив
```

## Какие AI-инструменты использовались

- **OpenCode** — AI-агент, в котором выполнялась вся разработка (модель **Big Pickle**): генерация кода, дизайн-система, проверка сборки, e2e-тесты в headless Chrome и деплой.
- **Веб-поиск** — референсы дизайна: Dribbble (to-do UI, glassmorphism) и [mesh3d.gallery](https://www.mesh3d.gallery/website/superlist) (3D-сайт Superlist) — направление «тёмный glass + плавающие 3D-объекты».
- **Скиллы для анимаций:**
  - [joepUI/motion-ref-skill](https://github.com/joepUI/motion-ref-skill) — библиотека UI-эффектов: press scale, success check, confetti, list add/remove, tab slide.
  - [iart-ai/web-animation-skills](https://github.com/iart-ai/web-animation-skills) — модули `micro-interaction`, `glassmorphism`, `60fps-animation`, `accessible-animation`: длительности 100–250 мс, GPU-свойства, reduced motion, «четыре ингредиента стекла».
- **GitHub CLI** — создание репозитория и публикация кода.
- **Vercel CLI** — сборка и публикация сайта.

## Лицензия

MIT
