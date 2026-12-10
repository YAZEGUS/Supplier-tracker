# Приёмка: поставщики (MVP, PWA)
Next.js 15 (App Router) + TypeScript + Tailwind + Supabase. Деплой: Vercel Hobby.

## Запуск
1. Supabase: создайте проект → SQL Editor → вставьте `supabase/schema.sql` (замените `you@example.com` на свой email) → Run.
2. Authentication → Users → Add user (email + пароль, Auto Confirm). Authentication → Sign In / Providers → выключите «Allow new users to sign up».
3. `cp .env.example .env.local` и заполните (URL и anon key: Project Settings → API).
4. `npm install && npm run dev` → http://localhost:3000
5. Vercel: залейте проект в GitHub → Add New Project → импортируйте репозиторий → в Environment Variables добавьте 4 переменные из `.env.example` → Deploy.
6. На телефоне откройте сайт → меню браузера → «Добавить на главный экран».

## Структура
- `src/domain` — модели и интерфейсы репозиториев (`ISupplierRepository`, `IArrivalRepository`)
- `src/infrastructure` — реализации под Supabase, авторизация (белый список)
- `src/services` — `ArrivalPredictorService`, `TodayScheduleService` (без зависимостей от React/Supabase)
- `src/container.ts` — composition root
- `src/app/actions.ts` — server actions (тонкий слой между UI и сервисами)
- `src/components`, `src/app` — UI
