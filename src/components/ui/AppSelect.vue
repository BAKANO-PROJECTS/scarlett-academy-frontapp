<script setup lang="ts">
import { ref, computed, watch, nextTick, onUnmounted, useId } from 'vue'

export interface AppSelectOption {
  value: string | number
  label: string
  raw?: unknown
  flag?: string
  hint?: string
}

interface Props {
  modelValue: string | number
  options: AppSelectOption[]
  placeholder?: string
  id?: string
  editable?: boolean
  autocomplete?: string
  required?: boolean
  maxlength?: number
  disabled?: boolean
  searchableThreshold?: number
  remote?: boolean
  searchFn?: (query: string) => Promise<AppSelectOption[]> | AppSelectOption[]
  remoteMinLength?: number
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Seleccionar…',
  disabled: false,
  searchableThreshold: 5,
  remote: false,
  remoteMinLength: 2,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number): void
  (e: 'change', value: string | number): void
  (e: 'search', query: string): void
}>()

const isOpen = ref(false)
const search = ref('')
const searchInput = ref<HTMLInputElement | null>(null)
const triggerRef = ref<HTMLButtonElement | HTMLInputElement | null>(null)
const listId = useId()
const activeIndex = ref(-1)
const sheet = ref(false)
const above = ref(false)
const selected = ref<AppSelectOption>()
const dropdownRef = ref<HTMLDivElement | null>(null)
const remoteLoading = ref(false)
const remoteOptions = ref<AppSelectOption[]>([])
const searchTimeout = ref<ReturnType<typeof setTimeout> | null>(null)

const dropdownStyle = ref<Record<string, string>>({})

function updateDropdownPosition() {
  if (!triggerRef.value || !isOpen.value) return
  const rect = triggerRef.value.getBoundingClientRect()
  const viewport = window.visualViewport
  const top = viewport?.offsetTop ?? 0
  const height = viewport?.height ?? window.innerHeight
  const width = viewport?.width ?? window.innerWidth
  const bottom = top + height
  const spaceBelow = bottom - rect.bottom - 14
  const spaceAbove = rect.top - top - 14
  sheet.value = width <= 600 && !props.editable
  above.value = !sheet.value && spaceBelow < 300 && spaceAbove > spaceBelow
  const maxHeight = sheet.value ? Math.min(height * .78, 540) : Math.min(350, above.value ? spaceAbove : spaceBelow)
  const panelWidth = Math.min(width - 24, Math.max(rect.width, 240))
  dropdownStyle.value = {
    maxHeight: Math.max(90, maxHeight) + 'px',
    width: sheet.value ? '100%' : panelWidth + 'px',
    left: sheet.value ? '0' : Math.max(12, Math.min(rect.left, width - panelWidth - 12)) + 'px',
    top: sheet.value || above.value ? 'auto' : rect.bottom + 6 + 'px',
    bottom: sheet.value ? window.innerHeight - bottom + 'px' : above.value ? window.innerHeight - rect.top + 6 + 'px' : 'auto',
  }
}

const selection = computed(() => {
  const options = props.remote ? remoteOptions.value : props.options
  return options.find(o => o.value === props.modelValue) ?? (selected.value?.value === props.modelValue ? selected.value : undefined)
})

const isSearchable = computed(() => {
  if (props.editable) return false
  if (props.remote) return true
  return props.options.length > props.searchableThreshold
})

const filteredOptions = computed(() => {
  if (props.remote) return remoteOptions.value
  const normalize = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const query = normalize((props.editable ? String(props.modelValue) : search.value).trim())
  if (!query) return props.options
  return props.options.filter(o => normalize(o.label + ' ' + (o.hint ?? '')).includes(query))
})

const hasValue = computed(() => props.modelValue !== undefined && props.modelValue !== '')
const activeId = computed(() => filteredOptions.value[activeIndex.value] ? listId + '-' + activeIndex.value : undefined)

function open() {
  if (props.disabled || isOpen.value) return
  search.value = ''
  isOpen.value = true
  activeIndex.value = props.editable ? -1 : filteredOptions.value.findIndex(o => o.value === props.modelValue)
  if (activeIndex.value < 0 && !props.editable) activeIndex.value = 0
  updateDropdownPosition()
  nextTick(() => {
    if (!isOpen.value) return
    if (!props.editable) {
      const target = searchInput.value ?? dropdownRef.value?.querySelector<HTMLElement>('[role=listbox]')
      target?.focus({ preventScroll: true })
    }
    showActive()
  })
}

function showActive() {
  const list = dropdownRef.value?.querySelector<HTMLElement>('[role=listbox]')
  const option = list?.querySelectorAll<HTMLElement>('[role=option]')[activeIndex.value]
  if (!list || !option) return
  if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop
  if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) {
    list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight
  }
}

function edit(event: Event) {
  emit('update:modelValue', (event.target as HTMLInputElement).value)
  activeIndex.value = -1
  open()
  nextTick(() => {
    const list = dropdownRef.value?.querySelector<HTMLElement>('[role=listbox]')
    if (list) list.scrollTop = 0
  })
}

async function runRemoteSearch(query: string) {
  if (!props.searchFn) return
  if (query.trim().length < props.remoteMinLength) {
    remoteOptions.value = []
    return
  }
  remoteLoading.value = true
  try {
    const result = await props.searchFn(query.trim())
    if (isOpen.value && query.trim() === search.value.trim()) remoteOptions.value = result
  } catch {
    remoteOptions.value = []
  } finally {
    remoteLoading.value = false
  }
}

function debouncedRemoteSearch(query: string) {
  if (searchTimeout.value) clearTimeout(searchTimeout.value)
  if (query.trim().length < props.remoteMinLength) {
    remoteOptions.value = []
    remoteLoading.value = false
    return
  }
  searchTimeout.value = setTimeout(() => {
    runRemoteSearch(query)
  }, 300)
}

watch(search, (query) => {
  activeIndex.value = query ? 0 : -1
  emit('search', query)
  if (props.remote) {
    debouncedRemoteSearch(query)
  }
})

function select(option: AppSelectOption) {
  selected.value = option
  emit('update:modelValue', option.value)
  emit('change', option.value)
  close()
  triggerRef.value?.focus({ preventScroll: true })
}

function close() {
  isOpen.value = false
  search.value = ''
  activeIndex.value = -1
  if (props.remote) remoteOptions.value = []
}

function onClickOutside(event: MouseEvent) {
  const target = event.target as Node
  if (
    dropdownRef.value?.contains(target) ||
    triggerRef.value?.contains(target)
  ) {
    return
  }
  close()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && isOpen.value) {
    event.preventDefault()
    event.stopPropagation()
    close()
    triggerRef.value?.focus({ preventScroll: true })
    return
  }
  if (event.key === 'Tab' && isOpen.value) {
    close()
    if (!props.editable) triggerRef.value?.focus({ preventScroll: true })
    return
  }
  if (event.key === 'Enter' && isOpen.value && !(event.target instanceof HTMLButtonElement)) {
    const option = filteredOptions.value[activeIndex.value]
    if (!option) return
    event.preventDefault()
    select(option)
    return
  }
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
  if (['Home', 'End'].includes(event.key) && (props.editable || event.target === searchInput.value)) return
  event.preventDefault()
  if (!isOpen.value) { open(); return }
  const last = filteredOptions.value.length - 1
  if (event.key === 'Home') activeIndex.value = 0
  else if (event.key === 'End') activeIndex.value = last
  else activeIndex.value = Math.max(0, Math.min(last, activeIndex.value + (event.key === 'ArrowDown' ? 1 : -1)))
  nextTick(showActive)
}

watch(isOpen, (active, _, cleanup) => {
  if (!active) return
  const viewport = window.visualViewport
  window.addEventListener('resize', updateDropdownPosition)
  window.addEventListener('scroll', updateDropdownPosition, true)
  viewport?.addEventListener('resize', updateDropdownPosition)
  viewport?.addEventListener('scroll', updateDropdownPosition)
  document.addEventListener('pointerdown', onClickOutside, true)
  const root = document.documentElement
  const previous = root.style.overflow
  const locked = sheet.value
  if (locked) root.style.overflow = 'hidden'
  cleanup(() => {
    window.removeEventListener('resize', updateDropdownPosition)
    window.removeEventListener('scroll', updateDropdownPosition, true)
    viewport?.removeEventListener('resize', updateDropdownPosition)
    viewport?.removeEventListener('scroll', updateDropdownPosition)
    document.removeEventListener('pointerdown', onClickOutside, true)
    if (locked) root.style.overflow = previous
  })
})
watch(() => props.disabled, disabled => { if (disabled) close() })
onUnmounted(() => { if (searchTimeout.value) clearTimeout(searchTimeout.value) })
</script>

<template>
  <div class="app-select" :class="{ 'app-select--open': isOpen, 'app-select--disabled': disabled }">
    <input v-if="editable" :id="id" ref="triggerRef" class="app-select__trigger app-select__input"
      type="text" :value="modelValue" :disabled="disabled" :placeholder="placeholder" :required="required"
      :autocomplete="autocomplete" :maxlength="maxlength" role="combobox" aria-autocomplete="list"
      :aria-expanded="isOpen" :aria-controls="isOpen ? listId : undefined" :aria-activedescendant="activeId"
      @keydown="onKeydown" @click="open" @input="edit"
      @blur="close" />
    <button v-else :id="id" ref="triggerRef" type="button" class="app-select__trigger" :disabled="disabled"
      :aria-expanded="isOpen" aria-haspopup="listbox" :aria-controls="isOpen ? listId : undefined"
      @click="isOpen ? close() : open()" @keydown="onKeydown">
      <span :key="modelValue" class="app-select__label" :class="{ 'app-select__label--placeholder': !hasValue && !selection }">
        <span v-if="selection?.flag" aria-hidden="true">{{ selection.flag }}</span>
        {{ selection?.label || placeholder }}
        <small v-if="selection?.hint">{{ selection.hint }}</small>
      </span>
      <span class="app-select__arrow" aria-hidden="true"><i class="fa-solid fa-chevron-down" /></span>
    </button>

    <Teleport to="body">
      <Transition name="app-select-dropdown">
        <div v-if="isOpen && sheet" class="app-select__shade" aria-hidden="true" @pointerdown.prevent="close(); triggerRef?.focus()" />
      </Transition>
      <Transition name="app-select-dropdown">
        <div
          v-if="isOpen"
          ref="dropdownRef"
          class="app-select__dropdown app-select__dropdown--teleported"
          :class="{ sheet, above }" @keydown="onKeydown"
          :style="dropdownStyle"
        >
          <div v-if="sheet" class="app-select__handle">
            <button type="button" @click="close(); triggerRef?.focus()">Cerrar <i class="fa-solid fa-xmark" aria-hidden="true" /></button>
          </div>
          <div v-if="isSearchable" class="app-select__search">
            <i class="fa-solid fa-magnifying-glass app-select__search-icon" />
            <input
              ref="searchInput"
              v-model="search"
              type="text"
              class="app-select__search-input"
              :placeholder="remote ? 'Escribe para buscar…' : 'Buscar…'"
              aria-label="Buscar opciones" role="combobox" aria-expanded="true" :aria-controls="listId" :aria-activedescendant="activeId"
            />
            <i v-if="remoteLoading" class="fa-solid fa-circle-notch fa-spin app-select__search-loading" />
          </div>

          <ul :id="listId" class="app-select__list" role="listbox" aria-label="Opciones"
            :tabindex="isSearchable || editable ? -1 : 0" :aria-activedescendant="activeId" @mousedown.prevent>
            <li
              v-for="(option, index) in filteredOptions"
              :id="listId + '-' + index"
              :key="option.value"
              class="app-select__option"
              :class="{ 'app-select__option--selected': option.value === modelValue, 'is-active': index === activeIndex }"
              role="option"
              :aria-selected="option.value === modelValue"
              @click.stop.prevent="select(option)"
            >
              <span v-if="option.flag" class="flag" aria-hidden="true">{{ option.flag }}</span>
              <span class="app-select__option-label">{{ option.label }}</span>
              <small v-if="option.hint">{{ option.hint }}</small>
              <i v-if="option.value === modelValue" class="fa-solid fa-check app-select__check" />
            </li>
            <li v-if="remote && search.trim().length < remoteMinLength" class="app-select__hint">
              Escribe al menos {{ remoteMinLength }} caracteres para buscar
            </li>
            <li v-else-if="remoteLoading" class="app-select__hint">
              Buscando…
            </li>
            <li v-else-if="filteredOptions.length === 0" class="app-select__empty">
              {{ editable ? 'Puedes escribir tu ciudad' : 'No se encontraron opciones' }}
            </li>
          </ul>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style lang="scss" scoped>
@use './_app-select.scss';
</style>
