<script setup>
import { ref, onMounted } from 'vue';
import { useData } from '../stores/data';
import { errMsg } from '../services/api';

const d = useData();
const dest = ref('');
const rows = ref([{ description: '' }]);
const rec = ref({ recipientName: '', recipientPhone: '', address: '' });
const error = ref('');

onMounted(() => d.refresh());

async function create() {
  error.value = '';
  try {
    await d.save('orders', { destination: dest.value, parcels: rows.value, ...rec.value });
    dest.value = '';
    rows.value = [{ description: '' }];
    rec.value = { recipientName: '', recipientPhone: '', address: '' };
    await d.refresh();
  } catch (e) { error.value = errMsg(e); }
}
</script>

<template>
  <h2>Mon tableau de bord</h2>
  <div class="grid">
    <div class="stat">Mes commandes<b>{{ d.stats.orders ?? 0 }}</b></div>
    <div class="stat gold">Colis en transit<b>{{ d.stats.inTransit ?? 0 }}</b></div>
    <div class="stat">Colis livres<b>{{ d.stats.delivered ?? 0 }}</b></div>
    <div class="stat red">Colis annules<b>{{ d.stats.cancelled ?? 0 }}</b></div>
  </div>

  <div class="card">
    <h3>Nouvelle commande</h3>
    <select v-model="dest">
      <option value="" disabled>Choisir une destination...</option>
      <option v-for="x in d.destinations" :key="x._id" :value="x._id" :disabled="!x.available">
        {{ x.city }} ({{ x.region }}) — {{ x.delayDays }} j{{ x.available ? '' : ' — indisponible' }}
      </option>
    </select>
    <div class="row">
      <input v-model="rec.recipientName" placeholder="Nom du destinataire" />
      <input v-model="rec.recipientPhone" placeholder="Telephone (06XXXXXXXX)" />
      <input v-model="rec.address" placeholder="Adresse complete" style="min-width:260px" />
    </div>
    <div v-for="(r, i) in rows" :key="i" class="row">
      <input v-model="r.description" :placeholder="`Colis ${i + 1} : description`" />
      <button v-if="rows.length > 1" class="btn red sm" style="margin-bottom:8px" @click="rows.splice(i, 1)">✕</button>
    </div>
    <p v-if="error" class="err">{{ error }}</p>
    <div class="actions">
      <button class="btn gray" @click="rows.push({ description: '' })">+ Ajouter un colis</button>
      <button class="btn" :disabled="!dest" @click="create">Passer la commande</button>
    </div>
  </div>

  <div class="card">
    <h3>Mes commandes et colis</h3>
    <p v-if="!d.orders.length" class="empty">Aucune commande pour le moment.</p>
    <div v-for="o in d.orders" :key="o._id" class="order">
      <div class="head">
        <b>{{ o.destination?.city }}</b>
        <span :class="['badge', o.status]">{{ o.status }}</span>
        <small>{{ new Date(o.createdAt).toLocaleDateString() }}</small>
      </div>
      <small>{{ o.recipientName }} — {{ o.recipientPhone }} — {{ o.address }}</small>
      <div v-for="p in o.parcels" :key="p._id" :class="['parcel', { gone: !p.available }]">
        <span class="trk">{{ p.trackingNumber }}</span>
        <span>{{ p.description }}</span>
        <span v-if="p.available" :class="['badge', p.status]">{{ p.status }}</span>
        <span v-else class="badge off">Annule / non disponible</span>
      </div>
    </div>
  </div>
</template>
