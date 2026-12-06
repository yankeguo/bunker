<script setup lang="ts">
import type { FormError, FormSubmitEvent, TableColumn } from "@nuxt/ui";
import { guardWorking } from "~/composables/error";
import { copyText } from "~/utils/clipboard";
import { formatTime } from "~/utils/format";

const { $t } = useNuxtApp();

definePageMeta({
  middleware: ["auth"],
});

const columns: TableColumn<BKey>[] = [
  {
    accessorKey: "display_name",
    header: $t("common.ssh_key_display_name"),
  },
  {
    accessorKey: "id",
    header: $t("common.ssh_key_id"),
  },
  {
    id: "created_at",
    header: $t("common.created_at"),
  },
  {
    id: "actions",
  },
];

const { data: keys, refresh: refreshKeys } = await useKeys();

const working = ref(0);

async function deleteKey(id: string) {
  const ok = await useConfirm({
    title: $t("common.delete"),
    description: $t("ssh_keys.confirm_delete"),
    confirmLabel: $t("common.delete"),
    confirmColor: "error",
  });
  if (!ok) return;

  await guardWorking(working, async () => {
    await $fetch("/backend/keys/delete", {
      method: "POST",
      body: { id },
    });
    await refreshKeys();
    useToast().add({ title: $t("ssh_keys.deleted"), color: "success" });
  });
}

async function copyFingerprint(id: string) {
  await copyText(id);
  useToast().add({ title: $t("common.copied"), color: "success" });
}

const state = reactive({
  display_name: "",
  public_key: "",
});

const validate = (formState: typeof state): FormError[] => {
  const errors: FormError[] = [];
  if (!formState.display_name.trim()) errors.push({ name: "display_name", message: $t("common.required") });
  if (!formState.public_key.trim()) errors.push({ name: "public_key", message: $t("common.required") });
  return errors;
};

async function onSubmit(event: FormSubmitEvent<typeof state>) {
  return guardWorking(working, async () => {
    await $fetch("/backend/keys/create", {
      method: "POST",
      body: {
        display_name: event.data.display_name.trim(),
        public_key: event.data.public_key,
      },
    });
    state.display_name = "";
    state.public_key = "";
    await refreshKeys();
    useToast().add({ title: $t("ssh_keys.saved"), color: "success" });
  });
}
</script>

<template>
  <SkeletonDashboard :title-name="$t('ssh_keys.title')" title-icon="i-mdi-key-chain">
    <template #left>
      <UCard :ui="uiCard">
        <template #header>
          <div class="flex flex-row items-center gap-1.5 font-medium">
            <UIcon name="i-mdi-key-plus" class="size-4" />
            <span>{{ $t("ssh_keys.add_ssh_key") }}</span>
          </div>
        </template>
        <UForm :validate="validate" :state="state" class="space-y-4" @submit="onSubmit">
          <UFormField :label="$t('common.ssh_key_display_name')" name="display_name">
            <UInput v-model="state.display_name" :placeholder="$t('ssh_keys.input_display_name')" />
          </UFormField>

          <UFormField :label="$t('ssh_keys.public_key')" name="public_key">
            <UTextarea
              v-model="state.public_key"
              :rows="6"
              class="font-mono text-xs"
              spellcheck="false"
              :placeholder="$t('ssh_keys.input_public_key')"
            />
          </UFormField>

          <UButton
            type="submit"
            :disabled="!!working"
            :loading="!!working"
            icon="i-mdi-check"
            :label="$t('common.submit')"
          />
        </UForm>
      </UCard>
    </template>

    <UCard :ui="uiTableCard">
      <UTable :data="keys.keys" :columns="columns">
        <template #display_name-cell="{ row }">
          <span class="font-medium text-highlighted">{{ row.original.display_name }}</span>
        </template>
        <template #id-cell="{ row }">
          <div class="flex items-center gap-1.5">
            <code class="font-mono text-xs break-all">{{ row.original.id }}</code>
            <UButton
              size="xs"
              variant="ghost"
              color="neutral"
              icon="i-mdi-content-copy"
              :aria-label="$t('ssh_keys.copy_fingerprint')"
              square
              @click="copyFingerprint(row.original.id)"
            />
          </div>
        </template>
        <template #created_at-cell="{ row }">
          <span class="text-xs text-muted">{{ formatTime(row.original.created_at) }}</span>
        </template>
        <template #actions-cell="{ row }">
          <div class="flex justify-end">
            <UButton
              size="xs"
              variant="ghost"
              color="error"
              icon="i-mdi-trash"
              :label="$t('common.delete')"
              :disabled="!!working"
              @click="deleteKey(row.original.id)"
            />
          </div>
        </template>
        <template #empty>
          <div class="py-8 text-center text-sm text-muted">{{ $t("common.empty") }}</div>
        </template>
      </UTable>
    </UCard>
  </SkeletonDashboard>
</template>
