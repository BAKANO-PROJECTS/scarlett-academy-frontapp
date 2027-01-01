<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue'
import academy, { type AcademyCourse, type AcademyPage } from '@/services/academyService'
import wallet from '@/services/walletService'
import CourseEditor from './CourseEditor.vue'

const credits = ref(false)
const unavailable = ref(false)
const editing = ref(false)
const current = ref<AcademyCourse>()
const search = ref('')
const query = ref('')
const page = ref(1)
const result = ref<AcademyPage>({ items: [], total: 0 })
const loading = ref(true)
const error = ref('')
const notice = ref('')
const heading = ref<HTMLHeadingElement>()
const size = 12
let request = 0

async function load(number = 1, filter = query.value) {
  const pending = ++request
  loading.value = true
  error.value = ''
  query.value = filter.trim()
  search.value = query.value
  page.value = number
  try {
    const data = await academy.list(number, query.value, true)
    if (pending === request) result.value = data
  } catch {
    if (pending === request) error.value = 'No se pudieron cargar los cursos.'
  } finally {
    if (pending === request) loading.value = false
  }
}

async function edit(id?: string) {
  notice.value = ''
  error.value = ''
  loading.value = true
  ++request
  try {
    current.value = id ? await academy.read(id, true) : undefined
    editing.value = true
  } catch {
    error.value = 'No se pudo abrir el curso. Actualiza la lista e inténtalo de nuevo.'
  } finally {
    loading.value = false
  }
}

function goTo(number: number) {
  notice.value = ''
  heading.value?.focus()
  load(number)
}

function close(saved?: AcademyCourse) {
  editing.value = false
  if (saved) {
    notice.value = saved.published ? 'Curso publicado.' : 'Borrador guardado. Solo el equipo administrador puede verlo.'
    load(1, '')
  } else load(page.value)
  nextTick(() => heading.value?.focus())
}

onMounted(async () => {
  try {
    credits.value = (await wallet.read()).enabled
  } catch {
    unavailable.value = true
  }
})
onMounted(() => load())
</script>

<template>
  <section class="academy-admin">
    <CourseEditor v-if="editing" :course="current" :credits="credits" :unavailable="unavailable" @close="close" />
    <template v-else>
      <header class="spread">
        <div>
          <p class="eyebrow">Lett’s by Scarlett Córdova</p>
          <h2 ref="heading" class="display-md" tabindex="-1">Cursos</h2>
        </div>
        <button type="button" class="primary" :disabled="loading" @click="edit()">
          <i class="fa-solid fa-plus" aria-hidden="true" />Nuevo curso
        </button>
      </header>
      <p v-if="notice" class="feedback" role="status">{{ notice }}</p>
      <form role="search" class="spread" @submit.prevent="notice = ''; load(1, search)">
        <label class="grow">Buscar por título o categoría
          <input v-model="search" maxlength="120" :disabled="loading" type="search" autocomplete="off" />
        </label>
        <button type="submit" :disabled="loading">Buscar</button>
        <button v-if="query" type="button" :disabled="loading" @click="load(1, '')">Limpiar</button>
      </form>
      <div v-if="loading" class="stack" aria-busy="true" aria-label="Cargando cursos">
        <div v-for="n in 3" :key="n" class="surface skeleton" />
      </div>
      <div v-else-if="error" class="surface spread">
        <p role="alert">{{ error }}</p>
        <button @click="load(page)">Actualizar lista</button>
      </div>
      <div v-else-if="!result.items.length" class="surface stack">
        <h3>{{ query ? 'Sin resultados' : 'Todavía no hay cursos' }}</h3>
        <p>{{ query ? 'Prueba con otro título o categoría.' : 'Crea tu primer curso. Puedes guardar un borrador y agregar las clases después.' }}</p>
      </div>
      <template v-else>
        <p role="status">{{ result.total }} {{ result.total === 1 ? 'curso' : 'cursos' }}</p>
        <ul class="catalog">
          <li v-for="item in result.items" :key="item.id" class="surface spread">
            <div class="grow">
              <h3>{{ item.title }}</h3>
              <p>{{ item.category ? item.category + ' · ' : '' }}{{ item.total }} {{ item.total === 1 ? 'clase' : 'clases' }}
                <span v-if="credits"> · {{ item.cost ? item.cost + (item.cost === 1 ? ' crédito' : ' créditos') : 'Incluido' }}</span>
              </p>
            </div>
            <span class="status" :class="{ live: item.published }">{{ item.published ? 'Publicado' : 'Borrador' }}</span>
            <button :aria-label="'Editar ' + item.title" @click="edit(item.id)">
              <i class="fa-solid fa-pen" aria-hidden="true" />Editar
            </button>
          </li>
        </ul>
        <nav v-if="result.total > size" class="spread" aria-label="Páginas de cursos">
          <button :disabled="page <= 1" @click="goTo(page - 1)">Anterior</button>
          <span>{{ page }} de {{ Math.ceil(result.total / size) }}</span>
          <button :disabled="page * size >= result.total" @click="goTo(page + 1)">Siguiente</button>
        </nav>
      </template>
    </template>
  </section>
</template>

<style lang="scss">
@use './courses';
</style>
