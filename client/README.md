# Ruthi — Role-Based Issue Tracker (MERN)

## Features
- JWT Authentication (Admin, Developer, User)
- Issue CRUD with roles
- Comments (threaded)
- Audit trail (status changes, assignments)
- React + Tailwind frontend


### Backend
1. `cd server`
2. `cp .env.example .env` and fill `MONGO_URI` & `JWT_SECRET`
3. `npm install`
4. `npm run seed`  # creates sample users and one issue
5. `npm run dev`   # or `npm start`

### Frontend
1. `cd client`
2. `npm install`
3. create file `.env` with `VITE_API_URL=http://localhost:5000/api` 
4. `npm run dev`

Open `http://localhost:5173` (vite default) and login using seeded credentials:
- admin@example.com / admin123
- dev@example.com / dev12345
- user@example.com / user12345
