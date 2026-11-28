# Gestion des commandes, colis et destinations (livraison au Maroc)
Vue 3 + Pinia + Express + MongoDB

## Prerequis
Node.js 18+ et MongoDB lance en local (mongodb://127.0.0.1:27017) ou une URI MongoDB Atlas dans backend/.env

## Lancer le backend
    cd backend
    npm install
    npm run seed      # cree admin + user de test + destinations
    npm run dev       # http://localhost:5000

## Lancer le frontend (autre terminal)
    cd frontend
    npm install
    npm run dev       # http://localhost:5173

## Comptes de test
- Admin : admin@test.com / admin123  -> /admin
- User  : user@test.com / user123    -> /dashboard
(Inscription libre depuis la page login = role user)

## API
POST /api/auth/login | /register, GET /api/auth/me
GET|POST|PUT|DELETE /api/destinations (ecriture admin)
GET|POST /api/orders, PUT|DELETE /api/orders/:id (admin)
GET /api/parcels, PUT|DELETE /api/parcels/:id (admin)
GET|DELETE /api/users (admin), GET /api/stats
