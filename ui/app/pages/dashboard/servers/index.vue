<script setup lang="ts">
import type { FormError, FormSubmitEvent, TableColumn } from "@nuxt/ui";
import { guardWorking } from "~/composables/error";
import { copyText } from "~/utils/clipboard";
import { fill } from "~/utils/format";

const { $t } = useNuxtApp();

definePageMeta({
  middleware: ["auth", "admin"],
});

const { data: servers, refresh: refreshServers } = await useServers();
const { data: hostKeys, refresh: refreshHostKeys } = await useHostKeys();

const search = ref("");

const filteredServers = computed(() => {
  const q = search.value.trim().toLowerCase();
  const list = servers.value.servers || [];
  if (!q) return list;
  return list.filter(
    (item) =>
      item.id.toLowerCase().includes(q) ||
      item.address.toLowerCase().includes(q),
  );
});

const hostKeysByServer = computed(() => {
  const grouped: Record<string, BHostKey[]> = {};
  for (const key of hostKeys.value.host_keys || []) {
    (grouped[key.server_id] ||= []).push(key);
  }
  return grouped;
});

const columns: TableColumn<BServer>[] = [
  {
    accessorKey: "id",
    header: $t("common.server_id"),
  },
  {
    accessorKey: "address",
    header: $t("common.server_address"),
  },
  {
    id: "host_key",
    header: $t("servers.host_key"),
  },
  {
    id: "actions",
  },
];

const state = reactive<{
  id: string;
  address: string;
}>({
  id: "",
  address: "",
});

const editingId = ref("");

const validate = (formState: typeof state): FormError[] => {
  const errors: FormError[] = [];
  if (!formState.id.trim()) errors.push({ name: "id", message: $t("common.required") });
  if (!formState.address.trim()) errors.push({ name: "address", message: $t("common.required") });
  return errors;
};

const working = ref(0);

function resetForm() {
  state.id = "";
  state.address = "";
  editingId.value = "";
}

async function onSubmit(event: FormSubmitEvent<typeof state>) {
  await guardWorking(working, async () => {
    await $fetch("/backend/servers/create", {
      method: "POST",
      body: {
        id: event.data.id.trim(),
        address: event.data.address.trim(),
      },
    });

    resetForm();
    await refreshServers();
    useToast().add({ title: $t("servers.saved"), color: "success" });
  });
}

function editServer({ id, address }: BServer) {
  state.id = id;
  state.address = address;
  editingId.value = id;
}

async function deleteServer(id: string) {
  const ok = await useConfirm({
    title: $t("common.delete"),
    description: fill($t("servers.confirm_delete"), { id }),
    confirmLabel: $t("common.delete"),
    confirmColor: "error",
  });
  if (!ok) return;

  await guardWorking(working, async () => {
    await $fetch("/backend/servers/delete", {
      method: "POST",
      body: { id },
    });

    if (editingId.value === id) {
      resetForm();
    }
    await refreshServers();
    await refreshHostKeys();
    useToast().add({ title: $t("servers.deleted"), color: "success" });
  });
}

async function resetHostKeys(id: string) {
  const ok = await useConfirm({
    title: $t("servers.reset_host_key"),
    description: fill($t("servers.confirm_reset_host_key"), { id }),
    confirmLabel: $t("servers.reset_host_key"),
    confirmColor: "error",
  });
  if (!ok) return;

  await guardWorking(working, async () => {
    await $fetch("/backend/host_keys/delete", {
      method: "POST",
      body: { server_id: id },
    });
    await refreshHostKeys();
    useToast().add({ title: $t("servers.host_key_reset"), color: "success" });
  });
}

const authKeysModalOpen = ref(false);
const authKeysLoading = ref(false);
const authorizedKeys = ref("");

async function openAuthorizedKeys() {
  authKeysModalOpen.value = true;
  if (authorizedKeys.value) return;
  authKeysLoading.value = true;
  try {
    authorizedKeys.value = await $fetch<string>("/backend/authorized_keys", {
      responseType: "text",
    });
  } catch (e: any) {
    handleError(e);
  } finally {
    authKeysLoading.value = false;
  }
}

async function copyAuthorizedKeys() {
  if (!authorizedKeys.value) return;
  await copyText(authorizedKeys.value);
  useToast().add({ title: $t("common.copied"), color: "success" });
}
</script>

<template>
  <SkeletonDashboard :title-name="$t('servers.title')" title-icon="i-mdi-server">
    <template #left>
      <div class="space-y-6">
        <UCard :ui="uiCard">
          <template #header>
            <div class="flex flex-row items-center justify-between gap-2">
              <div class="flex flex-row items-center gap-1.5 font-medium">
                <UIcon name="i-mdi-server-plus" class="size-4" />
                <span>{{ $t("servers.add_update_server") }}</span>
              </div>
              <UBadge v-if="editingId" variant="subtle" color="info" size="xs">
                {{ fill($t("servers.editing"), { id: editingId }) }}
              </UBadge>
            </div>
          </template>
          <UForm :validate="validate" :state="state" class="space-y-4" @submit="onSubmit">
            <UFormField :label="$t('common.server_id')" name="id">
              <UInput
                v-model="state.id"
                :placeholder="$t('servers.input_server_id')"
                autocapitalize="off"
                spellcheck="false"
              />
            </UFormField>

            <UFormField :label="$t('common.server_address')" name="address">
              <UInput
                v-model="state.address"
                :placeholder="$t('servers.input_server_address')"
                autocapitalize="off"
                spellcheck="false"
              />
            </UFormField>

            <div class="flex items-center gap-2">
              <UButton
                type="submit"
                icon="i-mdi-check-circle"
                :label="$t('common.submit')"
                :loading="!!working"
                :disabled="!!working"
              />
              <UButton
                v-if="state.id || state.address"
                type="button"
                variant="ghost"
                color="neutral"
                :label="$t('common.clear')"
                :disabled="!!working"
                @click="resetForm"
              />
            </div>
          </UForm>
        </UCard>

        <UCard :ui="uiCard">
          <article class="prose prose-sm dark:prose-invert max-w-none" v-html="$t('servers.intro_authorized_keys')"></article>
          <template #footer>
            <UButton
              variant="subtle"
              color="primary"
              icon="i-mdi-key-variant"
              :label="$t('servers.view_authorized_keys')"
              @click="openAuthorizedKeys"
            />
          </template>
        </UCard>
      </div>
    </template>

    <div class="space-y-4">
      <div v-if="(servers.servers || []).length > 0" class="flex items-center justify-between gap-3">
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
          {{ filteredServers.length }}
        </UBadge>
      </div>

      <UCard :ui="uiTableCard">
        <UTable :data="filteredServers" :columns="columns">
          <template #id-cell="{ row }">
            <span class="font-medium text-highlighted">{{ row.original.id }}</span>
          </template>
          <template #address-cell="{ row }">
            <code class="font-mono text-xs px-1.5 py-0.5 rounded bg-elevated">{{ row.original.address }}</code>
          </template>
          <template #host_key-cell="{ row }">
            <div v-if="hostKeysByServer[row.original.id]?.length" class="space-y-1">
              <div v-for="key in hostKeysByServer[row.original.id]" :key="key.id" class="font-mono text-xs break-all">
                {{ key.key_type }} {{ key.fingerprint }}
              </div>
              <UButton
                size="xs"
                variant="ghost"
                color="error"
                icon="i-mdi-lock-reset"
                :label="$t('servers.reset_host_key')"
                :disabled="!!working"
                @click="resetHostKeys(row.original.id)"
              />
            </div>
            <span v-else class="text-xs text-muted">{{ $t("servers.host_key_empty") }}</span>
          </template>

          <template #actions-cell="{ row }">
            <div class="flex items-center justify-end gap-1">
              <UButton
                size="xs"
                variant="ghost"
                color="info"
                icon="i-mdi-edit"
                :label="$t('common.edit')"
                :disabled="!!working"
                @click="editServer(row.original)"
              />

              <UButton
                size="xs"
                variant="ghost"
                color="error"
                icon="i-mdi-trash"
                :label="$t('common.delete')"
                :disabled="!!working"
                @click="deleteServer(row.original.id)"
              />
            </div>
          </template>
          <template #empty>
            <div class="py-8 text-center text-sm text-muted">
              {{ (servers.servers || []).length > 0 ? $t("common.no_matches") : $t("common.empty") }}
            </div>
          </template>
        </UTable>
      </UCard>
    </div>

    <UModal
      v-model:open="authKeysModalOpen"
      :title="$t('servers.authorized_keys_title')"
      :ui="{ content: 'sm:max-w-2xl', footer: 'justify-between gap-2' }"
    >
      <template #body>
        <div v-if="authKeysLoading" class="py-6 text-center text-sm text-muted">
          <UIcon name="i-mdi-loading" class="size-5 animate-spin" />
        </div>
        <pre v-else class="p-3 rounded-lg bg-elevated font-mono text-xs overflow-x-auto whitespace-pre-wrap break-all select-all">{{ authorizedKeys }}</pre>
      </template>
      <template #footer>
        <UButton
          variant="link"
          color="neutral"
          size="sm"
          to="/backend/authorized_keys"
          target="_blank"
          icon="i-mdi-open-in-new"
          :label="$t('servers.open_raw')"
        />
        <div class="flex items-center gap-2">
          <UButton
            variant="ghost"
            color="neutral"
            :label="$t('common.close')"
            @click="authKeysModalOpen = false"
          />
          <UButton
            icon="i-mdi-content-copy"
            :label="$t('dashboard.copy')"
            :disabled="!authorizedKeys"
            @click="copyAuthorizedKeys"
          />
        </div>
      </template>
    </UModal>
  </SkeletonDashboard>
</template>
