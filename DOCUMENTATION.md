# SPET (Sardar Patel Education Trust) — Complete Project Documentation

**White-Label Partner:** HK Digiverse LLP  
**Platform:** UPSC & GPSC Assessment, Contest, Course & White-Label Billing Platform  
**Architecture:** Monorepo (`frontend/` + `backend/` + `docker-compose.yml` + common root `.env`)

---

## 1. Tech Stack & Services

| Layer | Technology | Port | Notes |
| --- | --- | --- | --- |
| **Frontend** | React 18, TypeScript, Vite, React Router v7, Axios, Lucide Icons | `3000` | Served via Nginx in Docker (`frontend/Dockerfile`) |
| **Backend** | Node.js 22, Express, TypeScript, Mongoose, `ioredis`, Multer, JWT, Bcrypt, Nodemailer, Swagger UI | `4000` | API prefix: `/api`, Swagger: `/api-docs` |
| **Database** | MongoDB 7 | `27020:27017` | Persistent volume `spet_mongo_data` |
| **Cache** | Redis 7 Alpine | `6380:6379` | Persistent volume `spet_redis_data` |

---

## 2. Repository Structure

```text
SPET-Sardar-Patel-Eduction-Trust/
├── .env                        # Common environment file (Frontend, Backend, Docker)
├── .env.example                # Template for environment variables
├── .gitignore                  # Ignores node_modules, dist, build, .env, uploads, logs
├── docker-compose.yml          # Orchestrates mongodb, redis, backend, frontend
├── DOCUMENTATION.md            # Complete system, DB schema & API documentation
├── audio_transcript (30).md    # Original requirements transcript
├── frontend/
│   ├── Dockerfile              # Multi-stage Vite build -> Nginx Alpine
│   ├── nginx.conf              # SPA fallback routing
│   ├── vite.config.ts          # Reads root .env (envDir: '..')
│   └── src/
│       ├── common/             # apiClient, endpoints, tokenStorage, types, utils, reusable UI
│       ├── components/layout/  # MainLayout, AuthLayout, Sidebar, Header, PageHeader, Breadcrumb, ErrorBoundary
│       ├── context/            # AuthContext, AppDataContext, ThemeContext, ToastContext
│       ├── modules/
│       │   ├── auth/           # LoginPage (Admin), StudentLoginPage (OTR), SignUpPage
│       │   ├── admin/          # 8 Admin modules
│       │   └── student/        # Contest Hub, Instructions, Question Panel, 5 Reports, Courses
│       ├── routes/             # AppRoutes.tsx, ProtectedRoute.tsx
│       └── styles/index.css    # Light & Dark mode design system
└── backend/
    ├── Dockerfile
    ├── uploads/                # Disk-based media storage (questions, courses, profiles, categories, invoices, general)
    └── src/
        ├── common/             # constants.ts, response.ts, upload.helper.ts
        ├── config/             # env.ts, db.ts, redis.ts
        ├── controllers/        # auth, admin, question, contest, qa, course, finance
        ├── middleware/         # auth.middleware.ts (JWT + Role + Module RBAC)
        ├── models/             # 7 Mongoose schemas
        ├── routes/             # index.ts, upload.routes.ts
        ├── seed.ts             # Initial Super Admin, Sub-Admin, Student, Categories, Subjects, Questions, Contests, Courses
        └── server.ts           # Express bootstrap, static /uploads, Swagger, /health
```

---

## 3. Database Tables / MongoDB Collections

All collections include Mongoose `timestamps: true` (`createdAt`, `updatedAt`) and soft-delete flag `isDeleted` (except `qaattempts` / `users` where noted).

### 3.1 `users` (`UserModel` — `backend/src/models/User.model.ts`)
Stores **Super Admin**, **Sub-Admins**, and **Students (with OTR)**.

| Field | Type | Required / Default | Description |
| --- | --- | --- | --- |
| `_id` | `ObjectId` | Auto | Primary key |
| `name` | `String` | Required | Full name |
| `email` | `String` | Required, Unique, Lowercase | Login & OTR email |
| `mobile` | `String` | Optional | 10-digit mobile number |
| `city` | `String` | Optional | Student city |
| `organization` | `String` | Default: `'Sardar Patel Education Trust'` | Organization / Institute name |
| `otrNumber` | `String` | Unique, Sparse, Uppercase | Permanent One-Time Registration ID (e.g. `OTR-UPSC-26-482910`) |
| `passwordHash` | `String` | Optional | Bcrypt hash (used for Admin / Sub-Admin login) |
| `categories` | `String[]` | `[]` | Selected exam categories (e.g. `['UPSC', 'GPSC']`) |
| `role` | `Enum` | `'super_admin' \| 'sub_admin' \| 'student'` (default `'student'`) | User role |
| `roleTitle` | `String` | Optional | Sub-Admin title |
| `allowedModules` | `String[]` | `[]` | Module keys granted to Sub-Admin (`dashboard`, `users`, `categories`, `contests`, `questions`, `courses`, `finance`, `sub_admins`) |
| `referralCode` | `String` | Unique, Sparse | User's shareable referral code |
| `referredByCode` | `String` | Optional | Referral code used during signup |
| `referredCount` | `Number` | Default: `0` | Total friends referred |
| `avatarUrl` | `String` | Optional | Folder path `/uploads/profiles/...` |
| `isActive` | `Boolean` | Default: `true` | Active status |
| `isDeleted` | `Boolean` | Default: `false` | Soft-delete flag |

---

### 3.2 `categories` (`CategoryModel` — `backend/src/models/Category.model.ts`)
Controls dynamic exam categories displayed on Student Sign Up.

| Field | Type | Required / Default | Description |
| --- | --- | --- | --- |
| `_id` | `ObjectId` | Auto | Primary key |
| `name` | `String` | Required | Display name (e.g. `UPSC Civil Services`) |
| `code` | `String` | Required, Unique, Uppercase | Short code (`UPSC`, `GPSC`, `BOTH`, `OTHERS`) |
| `languages` | `String[]` | Enum: `'en' \| 'hi' \| 'gu'` | Supported exam languages |
| `iconUrl` | `String` | Optional | Folder path `/uploads/categories/...` (Base64 rejected) |
| `isActive` | `Boolean` | Default: `true` | Whether shown on Student Sign Up |
| `isDeleted` | `Boolean` | Default: `false` | Soft-delete flag |

---

### 3.3 `subjects` (`SubjectModel` — `backend/src/models/Subject.model.ts`)
Subject & Sub-Topic taxonomy used for Question tagging and Summary/Competitor reports.

| Field | Type | Required / Default | Description |
| --- | --- | --- | --- |
| `_id` | `ObjectId` | Auto | Primary key |
| `name` | `String` | Required | Subject name (e.g. `Indian Polity`) |
| `categoryCode` | `String` | Default: `'BOTH'` | `UPSC`, `GPSC`, or `BOTH` |
| `subTopics` | `String[]` | `[]` | Sub-topics list (e.g. `['Preamble', 'Legislature']`) |
| `isFullLength` | `Boolean` | Default: `false` | Marks full-length mixed subject |
| `isDeleted` | `Boolean` | Default: `false` | Soft-delete flag |

---

### 3.4 `questions` (`QuestionModel` — `backend/src/models/Question.model.ts`)
Multi-language UPSC/GPSC question bank with BEF question formats.

| Field | Type | Required / Default | Description |
| --- | --- | --- | --- |
| `_id` | `ObjectId` | Auto | Primary key |
| `categoryCode` | `Enum` | `'UPSC' \| 'GPSC'` | Exam category |
| `subject` | `String` | Required | Subject name |
| `subTopic` | `String` | Required | Sub-topic name |
| `questionType` | `Enum` | `'normal' \| 'statement' \| 'pair' \| 'normal-csat' \| 'pair-csat' \| 'statement-csat'` | BEF question format (default `'statement'`) |
| `imageUrl` | `String` | Optional | Folder path `/uploads/questions/...` (Base64 rejected) |
| `englishQuestion` | `LangBlock` | Required | `{ title, statements: [{id, label, text}], options: [{key: A..D, text}], answer, solution }` |
| `hindiQuestion` | `LangBlock` | Optional | Hindi translation block (UPSC) |
| `gujaratiQuestion` | `LangBlock` | Optional | Gujarati translation block (GPSC) |
| `marks` | `Number` | Default: `2` | Positive marks |
| `negativeMarks` | `Number` | Default: `0.66` | Negative marks per wrong answer |
| `isDeleted` | `Boolean` | Default: `false` | Soft-delete flag |

---

### 3.5 `contests` (`ContestModel` — `backend/src/models/Contest.model.ts`)
Stores Mega Contests, Head-to-Head, Quad, Group, and On-The-Spot contests.

| Field | Type | Required / Default | Description |
| --- | --- | --- | --- |
| `_id` | `ObjectId` | Auto | Primary key |
| `title` | `String` | Required | Contest title |
| `type` | `Enum` | `'mega' \| 'head_to_head' \| 'quad' \| 'group' \| 'on_the_spot'` | Contest mode |
| `categoryCode` | `Enum` | `'UPSC' \| 'GPSC'` | Target category |
| `subjects` | `String[]` | `[]` | Selected subjects or `['Full Mixed Subject']` |
| `questionCount` | `Number` | Default: `10` | Total questions |
| `durationMinutes` | `Number` | Default: `15` | Duration in minutes |
| `positiveMarks` | `Number` | Default: `2` | Positive marks per question |
| `negativeMarks` | `Number` | Default: `0.66` | Negative marks per wrong answer |
| `stackNumber` | `Number` | Default: `5` | 1–10 index; matching `(qIndex % 10 \|\| 10)` earns **2× marks** |
| `entryFee` | `Number` | Default: `0` | Entry fee in ₹ |
| `prizePerStudent` | `Number` | Default: `0` | Prize pool contribution per student (₹) |
| `maxParticipants` | `Number` | Default: `100` | Capacity (`2` H2H, `4` Quad, `10` Group, `1` OTS, custom Mega) |
| `currentParticipants` | `Number` | Default: `0` | Current joined count |
| `ranks` | `Array` | `[]` | `[{ startPlace, endPlace, price }]` |
| `slots` | `Array` | `[]` | Auto-generated 1-hour slots for Mega Contests: `[{ slotId, label, startTime, endTime, bookedCount, maxCapacity }]` |
| `joinedUsers` | `Array` | `[]` | `[{ userId (ref User), slotId, joinedAt }]` |
| `startDate` / `endDate` | `Date` | Required | Contest window |
| `isAutoGenerated` | `Boolean` | Default: `false` | True for auto-created H2H/Quad/Group rooms |
| `isLifetime` | `Boolean` | Default: `false` | True for On-The-Spot practice |
| `status` | `Enum` | `'upcoming' \| 'ongoing' \| 'completed'` | Contest status |
| `isDeleted` | `Boolean` | Default: `false` | Soft-delete flag |

---

### 3.6 `qaattempts` (`QaAttemptModel` — `backend/src/models/QaAttempt.model.ts`)
Stores each student's exam session, strategy tags, option eliminations, and mistake map tags.

| Field | Type | Required / Default | Description |
| --- | --- | --- | --- |
| `_id` | `ObjectId` | Auto | Primary key |
| `userId` | `ObjectId` | Ref: `User`, Required | Student ID |
| `contestId` | `ObjectId` | Ref: `Contest`, Required | Contest ID |
| `categoryCode` | `Enum` | `'UPSC' \| 'GPSC'` | Exam category |
| `isMixedSubject` | `Boolean` | Default: `true` | Determines Subject vs Sub-Topic grouping in reports |
| `totalPoints` | `Number` | Default: `0` | Net score after 2× stack & negative marking |
| `maxPoints` | `Number` | Default: `0` | Maximum possible score |
| `totalRightAnswer` | `Number` | Default: `0` | Count of correct answers |
| `totalWrongAnswer` | `Number` | Default: `0` | Count of wrong answers |
| `totalSkippedAnswer` | `Number` | Default: `0` | Count of skipped / fear-driver-skipped questions |
| `positiveMarks` / `negativeMarks` | `Number` | `2` / `0.66` | Marking scheme snapshot |
| `stackNumber` | `Number` | Default: `5` | 2× stack number snapshot |
| `totalTimeSeconds` | `Number` | Default: `0` | Time taken in seconds |
| `isPlayed` | `Boolean` | Default: `false` | True after submission |
| `isPractice` | `Boolean` | Default: `false` | Practice vs Live flag |
| `attemptNumber` | `Number` | Default: `1` | Attempt counter |
| `status` | `Enum` | `'upcoming' \| 'ongoing' \| 'completed'` | Session status |
| `answers` | `QaAnswerItem[]` | `[]` | Per-question array (see below) |

**Embedded `QaAnswerItem` Fields:**
- `questionId` (`ObjectId` ref `Question`)
- `type`: `'100%Sure' | 'logicPlay' | 'intuitionHit' | 'blindFire' | 'skip' | 'fearDriverSkip'`
- `answer`: `'A' | 'B' | 'C' | 'D' | null`
- `rightAnswer`: `'A' | 'B' | 'C' | 'D' | null`
- `is2XStack`: `Boolean`
- `eliminateOption`: `Number` (`0`, `1`, or `2`)
- `eliminateOptionA`, `eliminateOptionB`, `eliminateOptionC`, `eliminateOptionD`: `Boolean`
- `statementMarks`: `Record<string, 'true' | 'false' | null>`
- `whyFalse`: `'sillyMistake' | 'conceptMistake' | 'revisionLacking' | 'outOfMaterial' | 'currentAffairNotRead' | null`
- `isAnsweredTrue`: `Boolean | null`
- `timeSpentSeconds`: `Number`

---

### 3.7 `courses` (`CourseModel` — `backend/src/models/Course.model.ts`)
Stores courses, embedded video lectures, and per-user completion tracking.

| Field | Type | Required / Default | Description |
| --- | --- | --- | --- |
| `_id` | `ObjectId` | Auto | Primary key |
| `title` | `String` | Required | Course title |
| `categoryCode` | `Enum` | `'UPSC' \| 'GPSC'` | Target category |
| `instructor` | `String` | Default: `'SPET Faculty'` | Faculty name |
| `description` | `String` | `''` | Course summary |
| `thumbnailUrl` | `String` | Optional | Folder path `/uploads/courses/...` |
| `thumbnailColor` | `String` | Default: `'#4f46e5'` | Card accent color |
| `lectures` | `ILecture[]` | `[]` | `[{ _id, title, durationMinutes, videoUrl, thumbnailUrl, description, order, completedByUserIds[] }]` |
| `isDeleted` | `Boolean` | Default: `false` | Soft-delete flag |

---

## 4. Redis Caching Strategy

Implemented in `backend/src/config/redis.ts` using `ioredis`:

| Cache Key Pattern | TTL | Invalidated On |
| --- | --- | --- |
| `admin:dashboard:*` | `120s` | Student signup, QA submit |
| `admin:categories:all` | `300s` | Category create / toggle |
| `admin:subjects:all` | `300s` | Subject create |
| `questions:list:*` | `180s` | Question create / delete |
| `contests:list:*` | `120s` | Contest create / join |
| `report:detail:qaId=*` | `180s` | QA submit, `whyFalse` update |
| `mistake-map:detail:qaId=*` | `180s` | `whyFalse` update |
| `courses:all` | `180s` | Course create, Lecture add, Lecture complete toggle |

---

## 5. Backend API Endpoints Reference

Base URL: `http://localhost:4000/api` (Swagger UI: `http://localhost:4000/api-docs`, Health: `GET /health`)

### Auth & OTR
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/signup` | Public | Student OTR signup; auto-generates permanent OTR & emails if SMTP configured |
| `POST` | `/auth/otr-login` | Public | Student login with `email` + `otrNumber` |
| `POST` | `/auth/login` | Public | Admin / Sub-Admin login with `email` + `password` |
| `GET` | `/auth/me` | Bearer | Returns authenticated user profile |

### Folder-Based File Upload (No Base64)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/upload/folders` | Public | Lists allowed folders: `questions`, `courses`, `profiles`, `categories`, `invoices`, `general` |
| `POST` | `/upload?folder=<name>` | Bearer | `multipart/form-data` (`file` + optional `folder`), saves to `backend/uploads/<folder>/` and returns `/uploads/<folder>/<filename>` |

### Admin & RBAC
| Method | Endpoint | Module / Role | Description |
| --- | --- | --- | --- |
| `GET` | `/admin/dashboard/overview` | `dashboard` | Stats & category/org counts (Redis cached) |
| `GET` | `/admin/students` | `users` | Paginated, searchable, filterable student list |
| `GET` | `/categories` & `/admin/categories` | Public / `categories` | List categories |
| `POST` | `/admin/categories` | `categories` | Create category |
| `PATCH` | `/admin/categories/:id/toggle` | `categories` | Toggle active visibility on Signup |
| `GET` | `/subjects` & `/admin/subjects` | Public / `categories` | List subjects & sub-topics |
| `POST` | `/admin/subjects` | `categories` | Create subject |
| `GET` | `/admin/sub-admins` | `super_admin` | List Sub-Admins |
| `PATCH` | `/admin/sub-admins/:id/permissions` | `super_admin` | Update Sub-Admin `allowedModules` |
| `GET` | `/admin/finance/billing` | `finance` | HK Digiverse LLP ₹25/student monthly billing + 18% GST |

### Questions, Contests, QA, Reports & Courses
| Method | Endpoint | Auth / Module | Description |
| --- | --- | --- | --- |
| `GET` | `/admin/questions` | `questions` | List questions |
| `POST` | `/admin/questions` | `questions` | Create question (rejects base64 images with `400`) |
| `DELETE` | `/admin/questions/:id` | `questions` | Soft-delete question |
| `POST` | `/admin/questions/ai-parse` | `questions` | Parse raw GPT text into Title, Statements/Pairs, Options & Subject/Sub-topic |
| `GET` | `/contests` | Bearer | List contests |
| `POST` | `/admin/contests` | `contests` | Create Mega (auto 1-hr slots) or H2H/Quad/Group contest |
| `POST` | `/contests/:id/join` | Bearer | Join contest / book 1-hour slot (auto-creates next H2H/Quad/Group when full) |
| `POST` | `/qa/start` | Bearer | Start QA attempt & assign `is2XStack` |
| `POST` | `/qa/submit` | Bearer | Evaluate answers, `2XStack`, negative marks, and 6 `Q_A_TYPE` metrics |
| `GET` | `/qa/report/:qaId` | Bearer | Overview, Summary (5-band spectrum), Competitor Analysis, Elimination Skill, Leaderboard, Solutions |
| `PATCH` | `/qa/why-false` | Bearer | Tag wrong question with one of 5 `WHY_FALSE` reasons |
| `GET` | `/qa/mistake-map/:qaId` | Bearer | Mistake Map totals, sub-topics & `fearDriverSkip` count |
| `GET` | `/courses` | Bearer | List courses & lectures |
| `POST` | `/admin/courses` | `courses` | Create course |
| `POST` | `/admin/courses/:courseId/lectures` | `courses` | Add lecture to course |
| `POST` | `/courses/:courseId/lectures/:lectureId/complete` | Bearer | Toggle lecture completion for current student |

---

## 6. Bharat-Exam-Fest (BEF) Exam Engine Rules

1. **Statement / Pair Toggles**: Only Statements/Pairs show ✓ (`true`) and ✗ (`false`) rough-work buttons; Question Title never has toggles.
2. **Option Elimination**: Max **1** option selected (`1`); max **2** options eliminated (`0`). Eliminating a 3rd option automatically un-eliminates the oldest one.
3. **6 Strategy Buttons**: `100%Sure`, `logicPlay`, `intuitionHit`, `blindFire`, `fearDriverSkip`, `skip`.
   - Selecting `skip` or `fearDriverSkip` clears any selected option and marks the question `skipped`.
   - Selecting an option clears `skip` / `fearDriverSkip`.
4. **Next Question Validation**: If not in skip mode, both an option and a strategy must be chosen (`"Please choose any one option"` / `"Please select strategy"`). Clicking Next on the last question loops back to Question 1.
5. **5 Mistake Map Reasons (`WHY_FALSE`)**: `sillyMistake`, `conceptMistake`, `revisionLacking`, `outOfMaterial`, `currentAffairNotRead`.

---

## 7. Frontend Routes & Portals

- **Admin Login:** `/login` (Email + Password; Super Admin & Sub-Admin role-based sidebar)
  - `/admin/dashboard`, `/admin/users`, `/admin/categories`, `/admin/contests`, `/admin/questions`, `/admin/courses`, `/admin/finance`, `/admin/sub-admins`
- **Student Login & Signup:** `/student/login` (Email + OTR) and `/student/signup`
  - `/student/contests`, `/student/exam/:contestId/instructions`, `/student/exam/:contestId/live`
  - `/student/reports/overview`, `/student/reports/summary`, `/student/reports/competitor`, `/student/reports/solutions`, `/student/reports/mistake-map`
  - `/student/courses`

---

## 8. Common `.env` & Commands

Root `.env` configures `VITE_PORT=3000`, `PORT=4000`, `VITE_API_URL=http://localhost:4000/api`, `MONGO_URI`, `REDIS_HOST`, `REDIS_PORT`, `JWT_SECRET`, and `UPLOAD_BASE_DIR=uploads`.

- **Run entire stack with Docker:**
  ```bash
  docker compose up -d --build
  ```
- **Local Frontend Dev / Build:**
  ```bash
  cd frontend && npm run dev    # http://localhost:3000
  cd frontend && npm run build
  ```
- **Local Backend Dev / Build:**
  ```bash
  cd backend && npm run dev     # http://localhost:4000/api
  cd backend && npm run build
  ```

### Default Seeded Accounts (`backend/src/seed.ts`)
- **Super Admin:** `admin@spet.edu.in` / `Admin@123`
- **Sub-Admin:** `sneha.content@spet.edu.in` / `Admin@123`
- **Demo Student:** `aarav.mehta@spet.edu.in` / OTR: `OTR-UPSC-26-482910`
