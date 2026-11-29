<template>
  <div class="min-w-0 flex-1">
    <p class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <NuxtLink
        :to="modulePath(item.module)"
        class="font-medium text-indigo-300 hover:text-indigo-200"
      >
        {{ item.module }}
      </NuxtLink>
      <span class="text-sm text-gray-450">{{ item.repo }}</span>
    </p>
    <p class="mt-1 text-sm text-gray-400">
      {{ qualityReason(item) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import type { QualityItem } from '#shared/types/moonbase-index'

defineProps<{ item: QualityItem }>()
</script>
