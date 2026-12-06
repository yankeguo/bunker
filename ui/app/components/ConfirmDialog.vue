<script setup lang="ts">
const state = useConfirmState();

const isOpen = computed({
  get: () => state.value.open,
  set: (value: boolean) => {
    if (!value) {
      resolveConfirm(false);
    }
  },
});
</script>

<template>
  <UModal
    v-model:open="isOpen"
    :title="state.options.title"
    :description="state.options.description"
    :ui="{ footer: 'justify-end gap-2' }"
  >
    <template #footer>
      <UButton
        variant="ghost"
        color="neutral"
        :label="state.options.cancelLabel || $t('common.cancel')"
        @click="resolveConfirm(false)"
      />
      <UButton
        :color="state.options.confirmColor || 'primary'"
        :label="state.options.confirmLabel || $t('common.confirm')"
        @click="resolveConfirm(true)"
      />
    </template>
  </UModal>
</template>
