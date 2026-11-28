<script setup>
import { useRouter } from 'vue-router';
import { useAuth } from './stores/auth';

const auth = useAuth();
const router = useRouter();
function logout() { auth.logout(); router.push('/login'); }
</script>

<template>
  <header v-if="auth.token" class="nav">
    <span class="brand">📦 Colis<i>Maroc</i></span>
    <span class="who">{{ auth.user.name }}<span class="role-tag">{{ auth.user.role }}</span></span>
    <button class="btn out sm" @click="logout">Deconnexion</button>
  </header>
  <main :class="{ container: auth.token }"><router-view /></main>
</template>
