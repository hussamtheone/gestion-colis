import { createRouter, createWebHistory } from 'vue-router';
import { useAuth } from '../stores/auth';
import Login from '../views/Login.vue';
import AdminDashboard from '../views/AdminDashboard.vue';
import UserDashboard from '../views/UserDashboard.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/dashboard' },
    { path: '/login', component: Login },
    { path: '/admin', component: AdminDashboard, meta: { auth: true, admin: true } },
    { path: '/dashboard', component: UserDashboard, meta: { auth: true } },
  ],
});

router.beforeEach((to) => {
  const a = useAuth();
  if (to.meta.auth && !a.token) return '/login';
  if (to.meta.admin && !a.isAdmin) return '/dashboard';
  if (to.path === '/dashboard' && a.isAdmin) return '/admin';
  if (to.path === '/login' && a.token) return a.isAdmin ? '/admin' : '/dashboard';
});

export default router;
