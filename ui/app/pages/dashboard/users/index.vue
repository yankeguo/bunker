<script setup lang="ts">
import type { FormError, FormSubmitEvent, TableColumn } from "@nuxt/ui";
import { guardWorking } from "~/composables/error";
import { fill, formatTime } from "~/utils/format";

const { $t } = useNuxtApp();

definePageMeta({
  middleware: ["auth", "admin"],
});

const { data: users, refresh: refreshUsers } = await useUsers();
const { data: currentUser } = await useCurrentUser();

const search = ref("");

const filteredUsers = computed(() => {
  const q = search.value.trim().toLowerCase();
  const list = users.value.users || [];
  if (!q) return list;
  return list.filter((item) => item.id.toLowerCase().includes(q));
});

const columns: TableColumn<BUser>[] = [
  {
    accessorKey: "id",
    header: $t("common.user_id"),
  },
  {
    id: "role",
    header: $t("common.user_role"),
  },
  {
    id: "visited_at",
    header: $t("users.last_active"),
  },
  {
    id: "actions",
  },
];

const state = reactive<{
  id: string;
  password: string;
}>({
  id: "",
  password: "",
});

const validate = (formState: typeof state): FormError[] => {
  const errors: FormError[] = [];
  if (!formState.id.trim()) errors.push({ name: "id", message: $t("common.required") });
  if (!formState.password) errors.push({ name: "password", message: $t("common.required") });
  else if (formState.password.length < 6) errors.push({ name: "password", message: $t("profile.password_too_short") });
  return errors;
};

const working = ref(0);

async function onSubmit(event: FormSubmitEvent<typeof state>) {
  await guardWorking(working, async () => {
    await $fetch("/backend/users/create", {
      method: "POST",
      body: {
        id: event.data.id.trim(),
        password: event.data.password,
      },
    });

    state.id = "";
    state.password = "";
    await refreshUsers();
    useToast().add({ title: $t("users.saved"), color: "success" });
  });
}

async function updateUser(id: string, { is_admin, is_blocked }: { is_admin?: boolean; is_blocked?: boolean }) {
  const actions: string[] = [];

  if (typeof is_admin === "boolean") {
    actions.push(is_admin ? $t("users.assign_admin") : $t("users.revoke_admin"));
  }

  if (typeof is_blocked === "boolean") {
    actions.push(is_blocked ? $t("users.disable") : $t("users.enable"));
  }

  const ok = await useConfirm({
    title: actions.join(", "),
    description: fill($t("users.confirm_update"), { actions: actions.join(", "), id }),
    confirmLabel: $t("common.confirm"),
    confirmColor: is_blocked || is_admin === false ? "error" : "primary",
  });
  if (!ok) return;

  await guardWorking(working, async () => {
    await $fetch("/backend/users/update", {
      method: "POST",
      body: { id, is_admin, is_blocked },
    });

    await refreshUsers();
    useToast().add({ title: $t("users.updated"), color: "success" });
  });
}
</script>

<template>
  <SkeletonDashboard :title-name="$t('users.title')" title-icon="i-mdi-account-multiple">
    <template #left>
      <UCard :ui="uiCard">
        <template #header>
          <div class="flex flex-row items-center gap-1.5 font-medium">
            <UIcon name="i-mdi-user-plus" class="size-4" />
            <span>{{ $t("users.add_update_user") }}</span>
          </div>
        </template>
        <UForm :validate="validate" :state="state" class="space-y-4" @submit="onSubmit">
          <UFormField :label="$t('common.user_id')" name="id">
            <UInput
              v-model="state.id"
              :placeholder="$t('users.input_user_id')"
              autocapitalize="off"
              spellcheck="false"
            />
          </UFormField>

          <UFormField :label="$t('common.password')" name="password" :hint="$t('users.password_rule')">
            <UInput
              v-model="state.password"
              type="password"
              autocomplete="new-password"
              :placeholder="$t('users.input_password')"
            />
          </UFormField>

          <UButton
            type="submit"
            icon="i-mdi-check-circle"
            :label="$t('common.submit')"
            :loading="!!working"
            :disabled="!!working"
          />
        </UForm>
      </UCard>
    </template>

    <div class="space-y-4">
      <div v-if="(users.users || []).length > 0" class="flex items-center justify-between gap-3">
        <UInput
          v-model="search"
          icon="i-mdi-magnify"
          :placeholder="$t('common.search')"
          class="max-w-xs"
        >
          <template v-if="search" #trailing>
            <UButton
              color="neutral"
              variant="link"
              size="xs"
              icon="i-mdi-close"
              :aria-label="$t('common.clear')"
              @click="search = ''"
            />
          </template>
        </UInput>
        <UBadge variant="subtle" color="neutral">
          {{ filteredUsers.length }}
        </UBadge>
      </div>

      <UCard :ui="uiTableCard">
        <UTable :data="filteredUsers" :columns="columns">
          <template #id-cell="{ row }">
            <div class="flex items-center gap-1.5">
              <UButton
                class="font-semibold px-0"
                variant="link"
                :to="{ name: 'dashboard-users-detail', query: { user_id: row.original.id } }"
                :label="row.original.id"
              />
              <UBadge v-if="row.original.id === currentUser.user?.id" variant="subtle" color="neutral" size="xs">
                {{ $t("users.current") }}
              </UBadge>
            </div>
          </template>
          <template #role-cell="{ row }">
            <UBadge color="error" v-if="row.original.is_blocked">{{ $t("common.user_role_disabled") }}</UBadge>
            <UBadge variant="outline" color="success" v-else-if="row.original.is_admin">{{
              $t("common.user_role_admin")
            }}</UBadge>
            <UBadge variant="outline" color="neutral" v-else>{{ $t("common.user_role_standard") }}</UBadge>
          </template>
          <template #visited_at-cell="{ row }">
            <span class="text-xs text-muted">{{ formatTime(row.original.visited_at) || "—" }}</span>
          </template>
          <template #actions-cell="{ row }">
            <div class="flex flex-wrap items-center justify-end gap-1">
              <UButton
                size="xs"
                variant="ghost"
                color="primary"
                icon="i-mdi-server-shield"
                :to="{ name: 'dashboard-users-detail', query: { user_id: row.original.id } }"
                :label="$t('users.grants')"
              />

              <template v-if="row.original.id !== currentUser.user?.id">
                <template v-if="!row.original.is_blocked">
                  <UButton
                    v-if="row.original.is_admin"
                    size="xs"
                    variant="ghost"
                    color="error"
                    icon="i-mdi-account-tie-voice-off"
                    :label="$t('users.revoke_admin')"
                    :disabled="!!working"
                    @click="updateUser(row.original.id, { is_admin: false })"
                  />
                  <UButton
                    v-else
                    size="xs"
                    variant="ghost"
                    color="success"
                    icon="i-mdi-account-tie-voice"
                    :label="$t('users.assign_admin')"
                    :disabled="!!working"
                    @click="updateUser(row.original.id, { is_admin: true })"
                  />
                </template>

                <UButton
                  v-if="row.original.is_blocked"
                  size="xs"
                  variant="ghost"
                  color="success"
                  icon="i-mdi-account-check"
                  :label="$t('users.enable')"
                  :disabled="!!working"
                  @click="updateUser(row.original.id, { is_blocked: false })"
                />
                <UButton
                  v-else
                  size="xs"
                  variant="ghost"
                  color="error"
                  icon="i-mdi-account-cancel"
                  :label="$t('users.disable')"
                  :disabled="!!working"
                  @click="updateUser(row.original.id, { is_blocked: true })"
                />
              </template>
            </div>
          </template>
          <template #empty>
            <div class="py-8 text-center text-sm text-muted">
              {{ (users.users || []).length > 0 ? $t("common.no_matches") : $t("common.empty") }}
            </div>
          </template>
        </UTable>
      </UCard>
    </div>
  </SkeletonDashboard>
</template>
