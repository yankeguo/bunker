<script setup lang="ts">
import type { FormError, FormSubmitEvent, TableColumn } from "@nuxt/ui";
import { guardWorking } from "~/composables/error";
import { fill, formatTime } from "~/utils/format";

const { $t } = useNuxtApp();

definePageMeta({
  middleware: ["auth", "admin"],
});

const route = useRoute();
const userId = (route.query.user_id as string) || "";

if (!userId) {
  await navigateTo({ name: "dashboard-users" });
}

const { data: grants, refresh: refreshGrants } = await useGrants(userId);

const columns: TableColumn<BGrant>[] = [
  {
    accessorKey: "server_user",
    header: $t("common.server_user"),
  },
  {
    accessorKey: "server_id",
    header: $t("common.server_id"),
  },
  {
    id: "created_at",
    header: $t("common.created_at"),
  },
  {
    id: "actions",
  },
];

const state = reactive<{
  server_user: string;
  server_id: string;
}>({
  server_user: "*",
  server_id: "*",
});

const validate = (formState: typeof state): FormError[] => {
  const errors: FormError[] = [];
  if (!formState.server_user.trim()) errors.push({ name: "server_user", message: $t("common.required") });
  if (!formState.server_id.trim()) errors.push({ name: "server_id", message: $t("common.required") });
  return errors;
};

const working = ref(0);

async function onSubmit(event: FormSubmitEvent<typeof state>) {
  await guardWorking(working, async () => {
    await $fetch("/backend/grants/create", {
      method: "POST",
      body: {
        user_id: userId,
        server_user: event.data.server_user.trim(),
        server_id: event.data.server_id.trim(),
      },
    });

    await refreshGrants();
    useToast().add({ title: $t("grants.saved"), color: "success" });
  });
}

async function deleteGrant({ id, server_user, server_id }: BGrant) {
  const ok = await useConfirm({
    title: $t("common.delete"),
    description: fill($t("grants.confirm_delete"), { target: `${server_user}@${server_id}` }),
    confirmLabel: $t("common.delete"),
    confirmColor: "error",
  });
  if (!ok) return;

  await guardWorking(working, async () => {
    await $fetch("/backend/grants/delete", {
      method: "POST",
      body: { id },
    });

    await refreshGrants();
    useToast().add({ title: $t("grants.deleted"), color: "success" });
  });
}
</script>

<template>
  <SkeletonDashboard :title-name="$t('grants.title') + ' - ' + userId" title-icon="i-mdi-server-shield">
    <template #actions>
      <UButton
        variant="ghost"
        color="neutral"
        icon="i-mdi-arrow-left"
        :to="{ name: 'dashboard-users' }"
        :label="$t('grants.back_to_users')"
      />
    </template>

    <template #left>
      <UCard :ui="uiCard">
        <template #header>
          <div class="flex flex-row items-center gap-1.5 font-medium">
            <UIcon name="i-mdi-server-plus" class="size-4" />
            <span>{{ $t("grants.add_grant") }}</span>
          </div>
        </template>
        <UForm :validate="validate" :state="state" class="space-y-4" @submit="onSubmit">
          <UFormField :label="$t('common.server_user')" name="server_user">
            <UInput
              v-model="state.server_user"
              :placeholder="$t('grants.server_user_placeholder')"
              autocapitalize="off"
              spellcheck="false"
            />
          </UFormField>

          <UFormField :label="$t('common.server_id')" name="server_id">
            <UInput
              v-model="state.server_id"
              :placeholder="$t('grants.server_id_placeholder')"
              autocapitalize="off"
              spellcheck="false"
            />
          </UFormField>

          <UButton
            type="submit"
            icon="i-mdi-check-circle"
            :label="$t('common.submit')"
            :loading="!!working"
            :disabled="!!working"
          />

          <p class="text-xs text-muted">{{ $t("grants.intro_asterisk") }}</p>
        </UForm>
      </UCard>
    </template>

    <UCard :ui="uiTableCard">
      <UTable :data="grants.grants" :columns="columns">
        <template #server_user-cell="{ row }">
          <code class="font-mono text-xs px-1.5 py-0.5 rounded bg-elevated">{{ row.original.server_user }}</code>
        </template>
        <template #server_id-cell="{ row }">
          <code class="font-mono text-xs px-1.5 py-0.5 rounded bg-elevated">{{ row.original.server_id }}</code>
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
              @click="deleteGrant(row.original)"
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
