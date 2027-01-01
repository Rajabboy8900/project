# RajabboyDev

Backend dasturchi portfoliosi: ikki tilli sayt (o‘zbekcha va inglizcha), admin panel va API.

Bosh sahifadagi ism WebGL bilan chizilgan: sayt ochilganda va kursor tekkanda suyuqlikdek to‘lqinlanadi. Ranglar ikkita: `#141414` va `#2BEE34`, qolgan tuslar shulardan hosil qilinadi (`src/styles/site.css` boshida).

| Qism | Texnologiya | Joyi |
|---|---|---|
| Frontend | React 18, Vite, Framer Motion, WebGL | Vercel |
| Backend | Express, TypeScript, Prisma, Zod, JWT | Render |
| Baza | PostgreSQL | `DATABASE_URL` |

## Lokal ishga tushirish

```bash
# Backend: http://localhost:5000
cd server
cp .env.example .env      # qiymatlarni to‘ldiring
npm install
npm run db:push           # jadvallarni yaratadi
npm run seed              # admin va boshlang‘ich ma’lumotlar
npm run dev

# Frontend: http://localhost:5173 (boshqa terminalda)
npm install
npm run dev
```

Admin panel: `http://localhost:5173/#admin`

## Render sozlamalari

| Maydon | Qiymat |
|---|---|
| Root Directory | `server` |
| Build Command | `npm install` |
| Start Command | `npm run start:prod` |
| Health Check Path | `/api/health` |

`start:prod` avval jadvallarni sxemaga moslaydi, keyin serverni ishga tushiradi. Ma’lumot yo‘qoladigan o‘zgarish bo‘lsa, Prisma to‘xtaydi.

Majburiy o‘zgaruvchilar: `DATABASE_URL`, `JWT_SECRET` (kamida 16 belgi). Ular bo‘lmasa server ishga tushmaydi. Qolganlari [server/.env.example](server/.env.example) faylida.

## Admin parolini almashtirish

`server/.env` ga `ADMIN_USERNAME` va `ADMIN_PASSWORD` ni yozing, `DATABASE_URL` kerakli bazaga qarab turganini tekshiring va bajaring:

```bash
cd server && npm run seed
```

Seed hech narsani o‘chirmaydi: faqat bo‘sh jadvallarni to‘ldiradi va admin parolini yangilaydi.

## Testlar

```bash
cd server
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/portfolio npm test
```

Testlar bazaga yozadi, shuning uchun faqat lokal bazada ishlaydi. GitHub Actions ularni har bir pull requestda yuritadi.
