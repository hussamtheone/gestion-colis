<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '../stores/auth';
import { errMsg } from '../services/api';

const auth = useAuth();
const router = useRouter();
const mode = ref('login');
const form = ref({ name: '', email: '', password: '' });
const error = ref('');
const loading = ref(false);

async function go() {
  error.value = '';
  loading.value = true;
  try {
    await auth.submit(mode.value, form.value);
    router.push(auth.isAdmin ? '/admin' : '/dashboard');
  } catch (e) { error.value = errMsg(e); }
  loading.value = false;
}
function toggle() { mode.value = mode.value === 'login' ? 'register' : 'login'; error.value = ''; }
</script>

<template>
  <div class="auth">
    <section class="auth-hero">
      <div class="logo">📦</div>
      <h1>Vos colis,<br />partout au Maroc.</h1>
      <p>Passez vos commandes, suivez vos colis et consultez les destinations disponibles en quelques clics.</p>
      <ul>
        <li>Livraison dans les principales villes du Maroc</li>
        <li>Suivi de chaque colis par numero de suivi</li>
        <li>Espace personnel simple et securise</li>
      </ul>
    </section>

    <section class="auth-side">
      <div class="auth-card">
        <h2>{{ mode === 'login' ? 'Bon retour 👋' : 'Creer un compte' }}</h2>
        <p class="sub">{{ mode === 'login' ? 'Connectez-vous pour acceder a votre espace.' : 'Inscrivez-vous pour commander vos colis.' }}</p>

        <div @keyup.enter="go">
          <template v-if="mode === 'register'">
            <label>Nom complet</label>
            <input v-model="form.name" placeholder="Ex : Youssef Alami" />
          </template>
          <label>Email</label>
          <input v-model="form.email" type="email" placeholder="vous@exemple.com" />
          <label>Mot de passe</label>
          <input v-model="form.password" type="password" placeholder="••••••••" />
        </div>

        <p v-if="error" class="err">{{ error }}</p>
        <button class="btn block" :disabled="loading" @click="go">
          {{ loading ? '...' : mode === 'login' ? 'Se connecter' : "S'inscrire" }}
        </button>

        <p class="switch">
          {{ mode === 'login' ? 'Pas encore de compte ?' : 'Deja inscrit ?' }}
          <a @click="toggle">{{ mode === 'login' ? 'Creer un compte' : 'Se connecter' }}</a>
        </p>
        <div class="demo">
          <b>Demo</b><br />Admin : admin@test.com / admin123<br />User : user@test.com / user123
        </div>
      </div>
    </section>
  </div>
</template>
