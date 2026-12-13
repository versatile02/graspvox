export const projectTopics = [
  {
    id: 'proj-spring-boot-api',
    title: 'Project 1: Java Spring Boot REST API (Architecture & Defense)',
    tag: 'Must-Know',
    concept:
      'When interviewing for Java Backend roles, interviewers expect you to walk through a clean Spring Boot REST API end-to-end: how an HTTP request enters the Controller, gets validated via @Valid DTOs, passes through a @Transactional Service, persists via Spring Data JPA, handles errors via @RestControllerAdvice, and authenticates via a stateless JWT filter.',
    codeLanguage: 'java',
    code: `Client HTTP Request (Authorization: Bearer <JWT>)
   │
   ▼
[ JwtAuthFilter (OncePerRequestFilter) ] ──(Invalid Token)──▶ 401 Unauthorized
   │ (Valid: Sets SecurityContextHolder)
   ▼
[ @RestController + @Valid DTO ] ──────────(Bad Payload)────▶ 400 (@RestControllerAdvice)
   │
   ▼
[ @Service + @Transactional ] ─────────────(Business Rule)──▶ 404 / 409 Custom Exception
   │
   ▼
[ JpaRepository (PostgreSQL / MySQL) ] ────▶ 200 OK / 201 Created (Response DTO)`,
    spokenScript:
      'In my Spring Boot REST API architecture, I follow a clean three-tier separation—Controller, Service, and Repository—using Java, Spring Web, Spring Data JPA, and Spring Security with PostgreSQL or MySQL. Every incoming request first hits my stateless JwtAuthenticationFilter, which validates the Bearer token and sets the SecurityContext. Next, the RestController deserializes the request into an explicit Request DTO annotated with Jakarta Bean Validation like @NotBlank and @Valid. The Service layer executes business rules inside @Transactional boundaries and maps results to Response DTOs so database Entities and sensitive fields like password hashes are never exposed. Finally, all exceptions—whether validation failures or custom ResourceNotFoundExceptions—flow into a @RestControllerAdvice handler that returns uniform JSON error payloads.',
    followUps: [
      {
        q: 'How did you secure passwords and handle authorization across different user roles?',
        a: 'Passwords are hashed one-way with BCryptPasswordEncoder before saving—never stored in plaintext. Role-based authorization uses @PreAuthorize("hasRole(\'ADMIN\')") or requestMatchers rules in SecurityFilterChain, populated from JWT authorities.',
      },
      {
        q: 'If an endpoint takes 2 seconds to respond, how would you debug and optimize it in Spring Boot?',
        a: 'First enable SQL logging or Actuator/p6spy to spot slow queries or N+1 issues; fix N+1 using JOIN FETCH / @EntityGraph, add missing B-Tree indexes via EXPLAIN ANALYZE, paginate large lists using Pageable instead of findAll(), and cache hot read-heavy data in Redis.',
      },
      {
        q: 'Why did you use Constructor Injection instead of @Autowired on fields?',
        a: 'Constructor injection lets me mark dependencies final, prevents NullPointerExceptions outside Spring, catches circular dependencies at startup, and lets me instantiate the Service directly with Mockito mocks in fast unit tests.',
      },
    ],
  },
  {
    id: 'proj-reachinbox',
    title: 'Project 2: ReachInbox — Distributed Email Job Scheduler',
    tag: 'Must-Know',
    concept:
      'ReachInbox is a production-deployed distributed email scheduling platform built with TypeScript, Node.js (Express), PostgreSQL, Redis/BullMQ, React 19, and Docker. Its core engineering story is reliability without cron polling: it uses PostgreSQL ACID transactions with a Transactional Outbox pattern, BullMQ Redis sorted sets (ZSET) for millisecond-accurate delayed execution, and atomic Redis Lua scripts for per-sender hourly rate limiting.',
    codeLanguage: 'text',
    code: `POST /api/emails/schedule (Single or Bulk CSV)
   │
   ▼  [ Single PostgreSQL ACID Transaction ]
   ├──▶ INSERT INTO emails (status = 'SCHEDULED')
   └──▶ INSERT INTO outbox_events (dispatched = false)
   │
   ▼  [ BullMQ + Redis ZSET (delay = scheduledAt - now) ]
   │
[ Worker Pool ] ──▶ Atomic Redis Lua Rate-Limit Check (hourly cap + min delay)
   ├── Under Limit ──▶ Send via Nodemailer SMTP ──▶ Update DB 'SENT'
   └── Limit Hit   ──▶ BullMQ moveToDelayed(nextUtcHour) (Non-blocking!)`,
    spokenScript:
      'ReachInbox is a distributed email job scheduler I built using TypeScript, Node.js, PostgreSQL, Redis with BullMQ, Docker, and a React frontend, deployed on Vercel and Railway. The main problem in outreach schedulers is avoiding cron polling overhead, dropped jobs on restarts, and race conditions across hourly sender quotas. Instead of polling the database every minute, I enqueue jobs directly into BullMQ using calculated millisecond delays backed by Redis sorted sets. To prevent dual-write bugs where a job is saved in Postgres but fails to enqueue in Redis, I used a Transactional Outbox pattern inside a single PostgreSQL ACID transaction, plus startup reconciliation that sweeps missed jobs on reboot. On the worker side, concurrent workers enforce per-sender hourly caps using atomic Redis Lua scripts—and when a sender hits their quota, the worker cleanly reschedules the job to the next UTC hour using moveToDelayed without blocking other users.',
    followUps: [
      {
        q: 'Why use BullMQ + Redis sorted sets instead of a simple cron job running every minute?',
        a: 'A cron job wastes DB queries polling empty tables and can only achieve 1-minute resolution, plus multiple workers polling the same table risk duplicate sends without heavy locking. Redis ZSETs give millisecond-accurate delayed pops with built-in worker locking and retries.',
      },
      {
        q: 'What is the Transactional Outbox pattern and why did you need it?',
        a: 'If you write to PostgreSQL and then call Redis in two separate steps, a crash or network blip in between leaves inconsistent state (orphaned DB rows or phantom Redis jobs). Writing both the email and an outbox event in one PostgreSQL ACID transaction guarantees zero lost jobs.',
      },
      {
        q: 'Why use a Redis Lua script for rate limiting instead of a normal GET followed by INCR?',
        a: 'GET + check + INCR across multiple concurrent workers has a classic check-then-act race condition where two workers both see count=99 and both send. Redis executes a Lua script atomically on its single thread, making the check-and-increment race-free.',
      },
    ],
  },
  {
    id: 'proj-book-reselling',
    title: 'Project 3: Book Reselling & Exchange Platform (MERN + JWT)',
    tag: 'Frequently Asked',
    concept:
      'A full-stack circular marketplace built with React (Vite), Tailwind CSS, React Context, Node.js, Express (5 modular routers), MongoDB Atlas, Mongoose, JWT authentication, and Cloudinary image uploads, deployed live on Netlify. Core backend highlights include role-based JWT auth middleware, structured Mongoose schemas (Users, Books, Exchanges, Transactions), auto-imported metadata for reselling, a 5% platform fee calculation, and user credit wallets.',
    codeLanguage: 'text',
    code: `React (Vite) + Tailwind + React Context (Auth State)
   │  Axios + Authorization: Bearer <JWT>
   ▼
Express Server (5 Modular Routers + JWT Auth Middleware)
   ├── /api/auth         -> Signup / Login (bcryptjs + JWT)
   ├── /api/books        -> Multer -> Cloudinary Image Upload + Listings
   ├── /api/exchanges    -> Book Swap / Resell Workflow + 5% Fee Logic
   └── /api/transactions -> Credit Wallet Ledger Updates
   ▼
MongoDB Atlas (Users, Books, Exchanges, Transactions Collections)`,
    spokenScript:
      'My Book Reselling and Exchange Platform is a full-stack MERN marketplace deployed on Netlify that enables users to buy, resell, and exchange books using an internal credit wallet. On the frontend, I built a responsive single-page app in React with Vite, Tailwind CSS, React Router, and React Context to share authentication state across routes, communicating via Axios. On the backend, I structured Node.js and Express into five modular routers covering auth, books, exchanges, transactions, and admin operations. Authentication uses bcryptjs for password hashing and stateless JWT middleware to protect routes. One neat domain feature is one-click book reselling, which auto-imports prior book metadata, applies a 5% platform fee in backend logic—never trusting client-side totals—and pipes uploaded cover images directly to Cloudinary via Multer while tracking wallet ledger entries in MongoDB.',
    followUps: [
      {
        q: 'Why calculate the 5% platform fee and wallet updates on the backend instead of sending the final price from React?',
        a: 'Anything sent from the client can be tampered with via Postman or DevTools. The server must always remain the single source of truth for pricing, fee calculations, and wallet balance checks.',
      },
      {
        q: 'How did you handle image uploads without bloating your Node.js server disk?',
        a: 'I used Multer middleware to stream uploaded image files to Cloudinary CDN and stored only the returned secure URL inside MongoDB, keeping the Express server stateless and lightweight.',
      },
      {
        q: 'If you rebuilt this marketplace using PostgreSQL and Spring Boot today, what would you improve?',
        a: 'I would wrap the credit wallet debit/credit and exchange status update inside a strict SQL @Transactional block with SELECT FOR UPDATE row locking so concurrent buyers could never double-spend wallet credits.',
      },
    ],
  },
];
