<script setup lang="ts">
defineProps<{
  fields: Array<{
    name: string;
    content: string;
  }>;
}>();
</script>

<template>
  <dl class="divide-y divide-default">
    <div v-for="field in fields" :key="field.name" class="py-2.5 first:pt-0 last:pb-0">
      <dt class="text-xs font-medium text-muted">{{ field.name }}</dt>
      <dd class="mt-0.5 text-sm font-medium text-highlighted break-all">{{ field.content || "—" }}</dd>
    </div>
  </dl>
</template>
