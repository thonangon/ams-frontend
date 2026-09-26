<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  stock: { type: Number, required: true },
  showLabel: Boolean,
})
const { t, n } = useI18n()

const CELLS = 10
const FULL_SHELF = 100 // units that fill every cell

const state = computed(() => (props.stock <= 0 ? 'out' : props.stock <= 10 ? 'low' : 'in'))
const filled = computed(() =>
  props.stock <= 0 ? 0 : Math.max(1, Math.round((Math.min(props.stock, FULL_SHELF) / FULL_SHELF) * CELLS)),
)
const label = computed(() => `${t(`stock.${state.value}`)}. ${t('stock.units', { n: props.stock })}`)
</script>

<template>
  <span class="meter" :class="`meter--${state}`">
    <span class="meter__cells" role="img" :aria-label="label">
      <i v-for="i in CELLS" :key="i" class="meter__cell" :class="{ 'is-on': i <= filled }" />
    </span>
    <span class="meter__num" aria-hidden="true">{{ n(stock, 'decimal0') }}</span>
    <span v-if="showLabel" class="meter__label">{{ t(`stock.${state}`) }}</span>
  </span>
</template>
