# JobFindr (NestJS + React + MongoDB)

Projet full‑stack simple inspiré des captures: **NestJS** (Swagger, DTO/Validation, Upload CV) + **MongoDB (Mongoose)** + **React + Vite + TailwindCSS**.

## Démarrage rapide

### 1) Backend (NestJS)
```bash
cd server
cp .env.example .env         # Ajustez MONGODB_URI et JWT_SECRET
npm i
npm run start:dev
```
- Swagger: http://localhost:4000/api
- Fichiers upload (CV): exposés via http://localhost:4000/uploads/<nom_du_fichier>

### 2) Frontend (React + Vite)
```bash
cd web
cp .env.example .env         # VITE_API_URL=http://localhost:4000
npm i
npm run dev
```
- Front: http://localhost:5173

## Fonctions
- Authentification JWT (inscription/connexion).
- Poster un job (employer).
- Lister / rechercher les jobs (public).
- Détails d’un job + candidater avec **CV (PDF/DOCX)**.
- Page *Find Work*, *My Jobs*, *Post a Job* (wizard multi‑étapes), design Tailwind proche des captures.
