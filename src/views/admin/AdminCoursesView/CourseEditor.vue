<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import academy, { type AcademyCourse, type AcademyDraft, type AcademyLesson } from '@/services/academyService'
import CourseConfirm from './CourseConfirm.vue'

const props = defineProps<{ course?: AcademyCourse; credits: boolean; unavailable: boolean }>()
const emit = defineEmits<{ close: [course?: AcademyCourse] }>()
let sequence = 0
function row(lesson: AcademyLesson = { title: '', videoUrl: '', body: '' }) {
  const { id, title, body, videoUrl } = lesson
  return { id, title, body, videoUrl, key: ++sequence }
}

const draft = reactive({
  title: props.course?.title ?? '',
  category: props.course?.category ?? '',
  description: props.course?.description ?? '',
  cost: String(props.course?.cost ?? 0),
  lessons: props.course?.lessons.map(row) ?? [],
})
const original = JSON.stringify(draft)
const dirty = computed(() => JSON.stringify(draft) !== original)
const dialog = ref<InstanceType<typeof CourseConfirm>>()
const expanded = ref<number>()
const saving = ref(false)
const error = ref('')
const conflict = ref(false)
const invalid = ref('')
const form = ref<HTMLFormElement>()

function focus(id: string) {
  nextTick(() => form.value?.querySelector<HTMLElement>('#' + id)?.focus())
}

async function canLeave() {
  return !saving.value && (!dirty.value || !!await dialog.value?.ask(
    'Descartar cambios', 'Los cambios que hiciste desde el último guardado se perderán.',
  ))
}

function beforeUnload(event: BeforeUnloadEvent) {
  if (!dirty.value) return
  event.preventDefault()
  event.returnValue = true
}

onBeforeRouteLeave(canLeave)
onMounted(() => {
  focus('editor-title')
  window.addEventListener('beforeunload', beforeUnload)
})
onBeforeUnmount(() => window.removeEventListener('beforeunload', beforeUnload))

async function back() {
  if (await canLeave()) emit('close')
}

function add() {
  const lesson = row()
  draft.lessons.push(lesson)
  expanded.value = lesson.key
  focus('title-' + lesson.key)
}

function move(index: number, offset: number) {
  const lesson = draft.lessons[index]
  if (!lesson || !draft.lessons[index + offset]) return
  draft.lessons.splice(index, 1)
  draft.lessons.splice(index + offset, 0, lesson)
  focus('toggle-' + lesson.key)
}

async function remove(index: number) {
  if (await dialog.value?.ask('Quitar clase', 'Al guardar, esta clase dejará de formar parte del curso.')) {
    draft.lessons.splice(index, 1)
    const next = draft.lessons[index] ?? draft.lessons[index - 1]
    focus(next ? 'toggle-' + next.key : 'add')
  }
}

function fail(field: string, message: string, key?: number) {
  expanded.value = key
  invalid.value = field
  error.value = message
  focus(field)
}

function clearError() {
  if (conflict.value) return
  error.value = ''
  invalid.value = ''
}

async function save(published: boolean) {
  if (saving.value || conflict.value) return
  clearError()
  if (!draft.title.trim()) return fail('title', 'Escribe el título del curso.')
  if (props.credits && (!/^\d+$/.test(draft.cost) || Number(draft.cost) > 10000)) {
    return fail('cost', 'Indica un número entero entre 0 y 10 000.')
  }
  if (published && !draft.lessons.length) return fail('add', 'Agrega al menos una clase antes de publicar.')
  const lessons: AcademyLesson[] = []
  for (const lesson of draft.lessons) {
    const { key, id } = lesson
    const title = lesson.title.trim()
    const body = lesson.body.trim()
    const videoUrl = lesson.videoUrl.trim()
    if (!title) return fail('title-' + key, 'Escribe el título de la clase.', key)
    if (videoUrl && !/^https:\/\/(?:(?:(?:www|m)\.)?youtube\.com|youtu\.be|(?:(?:www|player)\.)?vimeo\.com|iframe\.mediadelivery\.net)\//i.test(videoUrl)) {
      return fail('video-' + key, 'Usa un enlace HTTPS de YouTube, Vimeo o Bunny Stream.', key)
    }
    if (published && !body && !videoUrl) {
      return fail('body-' + key, 'Cada clase necesita texto o un enlace de video para publicarse.', key)
    }
    lessons.push({ ...(id ? { id } : {}), title, body, videoUrl })
  }
  if (!published && props.course?.published && !await dialog.value?.ask(
    'Volver a borrador', 'El curso dejará de estar disponible para las alumnas hasta que lo publiques de nuevo.',
  )) return

  const payload: AcademyDraft = {
    cost: props.credits ? Number(draft.cost) : props.course?.cost,
    title: draft.title.trim(), category: draft.category.trim(), description: draft.description.trim(), published, lessons,
  }
  saving.value = true
  try {
    emit('close', await academy.save(payload, props.course?.id, props.course?.version))
  } catch (e) {
    const { status, message } = e as { status?: number; message?: string }
    if (status === 400 && message) {
      const index = Number(/^Clase (\d+)\. Usa un enlace/.exec(message)?.[1]) - 1
      const lesson = draft.lessons[index]
      if (lesson) return fail('video-' + lesson.key, message, lesson.key)
    }
    conflict.value = status === 409
    error.value = conflict.value
      ? 'Otra persona guardó cambios. Copia tus ediciones y vuelve a abrir el curso desde la lista para ver la última versión.'
      : status === 400 && message ? message : 'No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.'
    focus('save-error')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <form ref="form" novalidate @submit.prevent @input="clearError">
    <fieldset class="stack" :disabled="saving">
      <div class="spread">
        <h2 id="editor-title" tabindex="-1" class="display-md">{{ course ? 'Editar curso' : 'Nuevo curso' }}</h2>
        <button type="button" @click="back">
          <i class="fa-solid fa-arrow-left" aria-hidden="true" />Volver a cursos
        </button>
      </div>
      <div class="surface stack">
        <label>Título del curso
          <input id="title" v-model="draft.title" maxlength="120" required :aria-invalid="invalid === 'title'" />
          <span v-if="invalid === 'title'" role="alert">{{ error }}</span>
        </label>
        <label>Categoría (opcional)<input v-model="draft.category" maxlength="60" /></label>
        <label v-if="credits">Precio en créditos
          <input id="cost" v-model="draft.cost" inputmode="numeric" required :aria-invalid="invalid === 'cost'" />
          <span v-if="invalid === 'cost'" role="alert">{{ error }}</span>
          <small>Con 0, el curso se incluye en el acceso vigente. De 1 a 10 000, la alumna canjea créditos y conserva el acceso al curso.</small>
        </label>
        <p v-else-if="unavailable" role="status">No se pudo consultar la configuración de créditos. Se conservará el precio actual.</p>
        <label>Descripción (opcional)<textarea v-model="draft.description" rows="3" maxlength="600" /></label>
      </div>
      <h3>Clases ({{ draft.lessons.length }}/100)</h3>
      <div v-for="(lesson, i) in draft.lessons" :key="lesson.key" class="surface stack">
        <div class="spread">
          <button :id="'toggle-' + lesson.key" type="button" class="toggle grow" :aria-expanded="expanded === lesson.key"
            @click="expanded = expanded === lesson.key ? undefined : lesson.key">
            <i class="fa-solid" :class="expanded === lesson.key ? 'fa-chevron-up' : 'fa-chevron-down'" aria-hidden="true" />
            {{ i + 1 }}. {{ lesson.title || 'Nueva clase' }}
          </button>
          <div class="tools">
            <button type="button" :aria-label="'Subir clase ' + (i + 1)" :disabled="i === 0" @click="move(i, -1)">
              <i class="fa-solid fa-arrow-up" aria-hidden="true" />Subir
            </button>
            <button type="button" :aria-label="'Bajar clase ' + (i + 1)" :disabled="i === draft.lessons.length - 1" @click="move(i, 1)">
              <i class="fa-solid fa-arrow-down" aria-hidden="true" />Bajar
            </button>
            <button type="button" :aria-label="'Quitar clase ' + (i + 1)" @click="remove(i)">
              <i class="fa-solid fa-trash-can" aria-hidden="true" />Quitar
            </button>
          </div>
        </div>
        <template v-if="expanded === lesson.key">
          <label>Título de la clase
            <input :id="'title-' + lesson.key" v-model="lesson.title" required maxlength="120" :aria-invalid="invalid === 'title-' + lesson.key" />
            <span v-if="invalid === 'title-' + lesson.key" role="alert">{{ error }}</span>
          </label>
          <label>Texto de la clase
            <textarea :id="'body-' + lesson.key" v-model="lesson.body" rows="5" maxlength="10000" :aria-invalid="invalid === 'body-' + lesson.key" />
            <span v-if="invalid === 'body-' + lesson.key" role="alert">{{ error }}</span>
          </label>
          <label>Enlace de video
            <input :id="'video-' + lesson.key" v-model="lesson.videoUrl" type="url" maxlength="500" :aria-invalid="invalid === 'video-' + lesson.key" />
            <span v-if="invalid === 'video-' + lesson.key" role="alert">{{ error }}</span>
            <small>Usa YouTube, Vimeo o Bunny Stream. El video se abrirá en otra pestaña.</small>
          </label>
        </template>
      </div>
      <button id="add" type="button" :disabled="draft.lessons.length >= 100" @click="clearError(); add()">
        <i class="fa-solid fa-plus" aria-hidden="true" />Agregar clase
      </button>
      <p v-if="invalid === 'add'" role="alert">{{ error }}</p>
      <div class="surface stack">
        <p>El curso aparecerá en el catálogo en cuanto lo publiques. Incluye texto o video en cada clase.</p>
        <p v-if="error && !invalid" id="save-error" tabindex="-1" role="alert">{{ error }}</p>
        <div class="spread">
          <button type="button" :disabled="conflict" @click="save(false)">
            {{ course?.published ? 'Volver a borrador' : 'Guardar borrador' }}
          </button>
          <button type="button" class="primary" :disabled="conflict" @click="save(true)">
            {{ course?.published ? 'Publicar cambios' : 'Publicar curso' }}
          </button>
        </div>
        <p v-if="saving" role="status">Guardando cambios…</p>
      </div>
    </fieldset>
    <CourseConfirm ref="dialog" />
  </form>
</template>
