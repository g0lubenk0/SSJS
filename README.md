# Task Manager API

REST API для управления проектами и задачами. Проект выполнялся по курсу «Серверный JavaScript» и прошёл пять этапов: от CRUD в памяти до PostgreSQL, JWT-авторизации и общего слоя обработки ошибок и логирования.

## Содержание

- [Стек](#стек)
- [Возможности](#возможности)
- [Запуск](#запуск)
- [Основные маршруты](#основные-маршруты)
- [Структура](#структура)
- [Отчёты](#отчёты)

## Стек

- NestJS 11, TypeScript
- PostgreSQL, Prisma ORM
- class-validator, class-transformer
- Passport, JWT, bcrypt
- Winston, nest-winston

## Возможности

- CRUD задач и проектов, пагинация списка задач
- валидация входных данных через DTO и глобальный ValidationPipe
- получение проекта вместе со связанными задачами (`GET /projects/:id`)
- регистрация и вход, JWT-аутентификация
- роли (`admin` / `user`) и проверка владельца проекта
- единый формат ошибок, собственные исключения, логирование в файлы
- обёртка успешных ответов `{ success, data, timestamp }`

## Запуск

1. Установить зависимости:

   ```bash
   npm install
   ```

2. Создать базу данных PostgreSQL, например `taskmanager_db`.

3. Скопировать `.env.example` в `.env` и указать подключение и секрет:

   ```env
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/taskmanager_db?schema=public"
   JWT_SECRET="change-me"
   ```

4. Применить миграции и сгенерировать Prisma Client:

   ```bash
   npx prisma migrate deploy
   npx prisma generate
   ```

5. Запустить приложение:

   ```bash
   npm run start:dev
   ```

Сервер слушает `http://localhost:3000`.

## Основные маршруты

| Метод | Маршрут | Доступ |
| --- | --- | --- |
| POST | `/auth/register` | публичный |
| POST | `/auth/login` | публичный |
| GET | `/auth/profile` | JWT |
| POST | `/projects` | JWT, владелец берётся из токена |
| GET | `/projects` | публичный |
| GET | `/projects/:id` | публичный, с вложенными задачами |
| PATCH | `/projects/:id` | JWT, владелец или admin |
| DELETE | `/projects/:id` | JWT, только admin |
| POST | `/tasks` | JWT, владелец проекта |
| GET | `/tasks?page=1&limit=10` | публичный |
| GET | `/tasks/:id` | публичный |
| PATCH | `/tasks/:id` | JWT, владелец или admin |
| PATCH | `/tasks/:id/done` | JWT, владелец или admin |
| DELETE | `/tasks/:id` | JWT, владелец или admin |

## Структура

```
src/
  auth/          регистрация, вход, JWT-стратегия, гарды и роли
  common/        фильтр исключений, свои исключения, interceptors, Winston
  prisma/        PrismaService и PrismaModule
  projects/      CRUD проектов
  tasks/         DTO, интерфейсы, репозиторий, сервис и контроллер задач
prisma/          схема и миграции
reports/         отчёты по этапам и скриншоты
```

## Отчёты

В папке `reports` лежат отчёты по каждому этапу и один общий документ со всеми разделами:

- [Итоговый отчёт по всем пяти этапам](reports/Итоговый_отчёт_Task_Manager_API.docx) — единый документ, 37 рисунков
- [Отчёт по этапу 1](reports/Отчёт_этап_1.docx) — CRUD, DTO и валидация
- [Отчёт по этапу 2](reports/Отчёт_этап_2.docx) — Repository Pattern
- [Отчёт по этапу 3](reports/Отчёт_этап_3.docx) — PostgreSQL и Prisma
- [Отчёт по этапу 4](reports/Отчёт_этап_4.docx) — JWT, роли и ownership
- [Отчёт по этапу 5](reports/Отчёт_этап_5.docx) — фильтры, логирование и interceptors

Все скриншоты также лежат отдельно в [reports/screenshots](reports/screenshots).

---

[↑ К содержанию](#содержание)
