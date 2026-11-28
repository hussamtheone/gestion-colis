<script setup>
import { ref, onMounted } from 'vue';
import { useData } from '../stores/data';
import { errMsg } from '../services/api';

const d = useData();
const tab = ref('stats');
const empty = () => ({ city: '', region: '', delayDays: 2, available: true });
const dest = ref(empty());
const editId = ref(null);
const error = ref('');
const OS = ['pending', 'validated', 'shipped', 'delivered', 'cancelled'];
const PS = ['preparing', 'in_transit', 'delivered', 'returned'];

onMounted(() => d.refresh());

async function run(fn) {
  error.value = '';
  try { await fn(); await d.refresh(); } catch (e) { error.value = errMsg(e); }
}
const saveDest = () => run(async () => {
  await d.save('destinations', dest.value, editId.value);
  dest.value = empty();
  editId.value = null;
});
function edit(x) {
  editId.value = x._id;
  dest.value = { city: x.city, region: x.region, delayDays: x.delayDays, available: x.available };
}
const patch = (key, id, body) => run(() => d.save(key, body, id));
const del = (key, id) => confirm('Supprimer ?') && run(() => d.remove(key, id));
</script>

<template>
  <h2>Dashboard administrateur</h2>
  <div class="tabs">
    <button v-for="t in ['stats', 'orders', 'parcels', 'destinations', 'users']" :key="t"
            :class="{ on: tab === t }" @click="tab = t">{{ t }}</button>
  </div>
  <p v-if="error" class="err">{{ error }}</p>

  <section v-if="tab === 'stats'">
    <div class="grid">
      <div class="stat">Utilisateurs<b>{{ d.stats.users ?? 0 }}</b></div>
      <div class="stat">Commandes<b>{{ d.stats.orders ?? 0 }}</b></div>
      <div class="stat gold">Colis en transit<b>{{ d.stats.inTransit ?? 0 }}</b></div>
      <div class="stat">Colis livres<b>{{ d.stats.delivered ?? 0 }}</b></div>
      <div class="stat red">Colis annules<b>{{ d.stats.cancelled ?? 0 }}</b></div>
    </div>
    <div class="card">
      <h3>Destinations les plus demandees</h3>
      <p v-if="!d.stats.topDestinations?.length" class="empty">Pas encore de donnees.</p>
      <div v-for="t in d.stats.topDestinations" :key="t.name" style="padding:6px 0">
        {{ t.name }} — <b>{{ t.count }}</b> commande(s)
      </div>
    </div>
  </section>

  <section v-if="tab === 'orders'" class="card table-wrap">
    <p v-if="!d.orders.length" class="empty">Aucune commande.</p>
    <table v-else>
      <tr><th>Client</th><th>Destinataire</th><th>Ville</th><th>Colis</th><th>Statut</th><th></th></tr>
      <tr v-for="o in d.orders" :key="o._id">
        <td>{{ o.user?.name }}</td>
        <td>{{ o.recipientName }}<br /><small>{{ o.recipientPhone }} — {{ o.address }}</small></td>
        <td>{{ o.destination?.city }}</td>
        <td>{{ o.parcels.length }}</td>
        <td>
          <select :value="o.status" @change="patch('orders', o._id, { status: $event.target.value })">
            <option v-for="s in OS" :key="s">{{ s }}</option>
          </select>
        </td>
        <td><button class="btn red" @click="del('orders', o._id)">Supprimer</button></td>
      </tr>
    </table>
  </section>

  <section v-if="tab === 'parcels'" class="card table-wrap">
    <p v-if="!d.parcels.length" class="empty">Aucun colis.</p>
    <table v-else>
      <tr><th>Suivi</th><th>Client</th><th>Description</th><th>Ville</th><th>Disponibilite</th><th>Statut</th><th></th></tr>
      <tr v-for="p in d.parcels" :key="p._id">
        <td><b>{{ p.trackingNumber }}</b></td>
        <td>{{ p.order?.user?.name }}</td>
        <td>{{ p.description }}</td>
        <td>{{ p.order?.destination?.city }}</td>
        <td>
          <button :class="['toggle', p.available ? 'on' : 'off']"
                  :title="p.available ? 'Cliquer pour annuler' : 'Cliquer pour reactiver'"
                  @click="patch('parcels', p._id, { available: !p.available })">
            {{ p.available ? '✔ Kayna' : '✖ Annule' }}
          </button>
        </td>
        <td>
          <select :value="p.status" :disabled="!p.available"
                  @change="patch('parcels', p._id, { status: $event.target.value })">
            <option v-for="s in PS" :key="s">{{ s }}</option>
          </select>
        </td>
        <td><button class="btn red" @click="del('parcels', p._id)">Supprimer</button></td>
      </tr>
    </table>
  </section>

  <section v-if="tab === 'destinations'">
    <div class="card">
      <h3>{{ editId ? 'Modifier la destination' : 'Ajouter une destination' }}</h3>
      <div class="row">
        <input v-model="dest.city" placeholder="Ville" />
        <input v-model="dest.region" placeholder="Region" />
        <input v-model.number="dest.delayDays" type="number" min="1" placeholder="Delai (jours)" style="max-width:130px" />
        <select v-model="dest.available">
          <option :value="true">Disponible</option>
          <option :value="false">Non disponible</option>
        </select>
        <button class="btn" style="margin-bottom:8px" @click="saveDest">{{ editId ? 'Mettre a jour' : 'Ajouter' }}</button>
      </div>
    </div>
    <div class="card table-wrap">
      <table>
        <tr><th>Ville</th><th>Region</th><th>Delai</th><th>Disponibilite</th><th></th></tr>
        <tr v-for="x in d.destinations" :key="x._id">
          <td><b>{{ x.city }}</b></td><td>{{ x.region }}</td><td>{{ x.delayDays }} j</td>
          <td>
            <button :class="['toggle', x.available ? 'on' : 'off']"
                    @click="patch('destinations', x._id, { available: !x.available })">
              {{ x.available ? '✔ Kayna' : '✖ Annulee' }}
            </button>
          </td>
          <td class="actions">
            <button class="btn sm" @click="edit(x)">Modifier</button>
            <button class="btn red" @click="del('destinations', x._id)">Supprimer</button>
          </td>
        </tr>
      </table>
    </div>
  </section>

  <section v-if="tab === 'users'" class="card table-wrap">
    <table>
      <tr><th>Nom</th><th>Email</th><th>Role</th><th></th></tr>
      <tr v-for="u in d.users" :key="u._id">
        <td>{{ u.name }}</td><td>{{ u.email }}</td>
        <td><span :class="['badge', u.role === 'admin' ? 'validated' : '']">{{ u.role }}</span></td>
        <td><button class="btn red" @click="del('users', u._id)">Supprimer</button></td>
      </tr>
    </table>
  </section>
</template>
