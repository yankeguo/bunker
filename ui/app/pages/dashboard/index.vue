<script setup lang="ts">
import type { TableColumn } from "@nuxt/ui";
import { copyText } from "~/utils/clipboard";

const { $t } = useNuxtApp();

definePageMeta({
  middleware: ["auth"],
});

const { data: items } = await useGrantedItems();
const { data: uiOptions } = await useUIOptions();

const search = ref("");
const copiedKey = ref("");
let copiedTimer: ReturnType<typeof setTimeout> | undefined;

const filteredItems = computed(() => {
  const q = search.value.trim().toLowerCase();
  const list = items.value.granted_items || [];
  if (!q) return list;
  return list.filter(
    (item) =>
      item.server_id.toLowerCase().includes(q) ||
      item.server_user.toLowerCase().includes(q),
  );
});

const bunkerAddress = computed(() => {
  if (!uiOptions.value.ssh_host) return "";
  return uiOptions.value.ssh_port && uiOptions.value.ssh_port !== "22"
    ? `${uiOptions.value.ssh_host}:${uiOptions.value.ssh_port}`
    : uiOptions.value.ssh_host;
});

function exampleUser(pattern: string) {
  if (pattern === "*") {
    return "root";
  }
  if (pattern.includes("*") || pattern.includes("?")) {
    return "<user>";
  }
  return pattern;
}

function sshCommand(row: { server_user: string; server_id: string }) {
  const host = uiOptions.value.ssh_host || "BUNKER_ADDRESS";
  const destination = `${exampleUser(row.server_user)}@${row.server_id}@${host}`;
  const port = uiOptions.value.ssh_port;
  if (port && port !== "22") {
    return `ssh -p ${port} ${destination}`;
  }
  return `ssh ${destination}`;
}

function rowKey(row: { server_user: string; server_id: string }) {
  return `${row.server_user}@${row.server_id}`;
}

async function copyCommand(command: string, key?: string) {
  await copyText(command);
  if (key) {
    copiedKey.value = key;
    if (copiedTimer) clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => {
      copiedKey.value = "";
    }, 1500);
  }
  useToast().add({ title: $t("common.copied"), color: "success" });
}

onUnmounted(() => {
  if (copiedTimer) clearTimeout(copiedTimer);
});

const columns: TableColumn<BGrantedItem>[] = [
  {
    accessorKey: "server_user",
    header: $t("common.server_user"),
  },
  {
    accessorKey: "server_id",
    header: $t("common.server_id"),
  },
  {
    id: "example",
    header: $t("dashboard.command_example"),
  },
];
</script>

<template>
  <SkeletonDashboard :title-name="$t('dashboard.title')" title-icon="i-mdi-view-dashboard">
    <template #left>
      <UCard :ui="uiCard">
        <div v-if="bunkerAddress" class="mb-4 pb-4 border-b border-default">
          <div class="text-xs font-medium text-muted mb-1.5">{{ $t("dashboard.ssh_address") }}</div>
          <div class="flex items-center justify-between gap-2">
            <code class="font-mono text-sm font-semibold text-highlighted break-all">{{ bunkerAddress }}</code>
            <UButton
              size="xs"
              variant="ghost"
              color="neutral"
              :icon="copiedKey === '__host__' ? 'i-mdi-check' : 'i-mdi-content-copy'"
              :aria-label="$t('dashboard.copy')"
              square
              @click="copyCommand(bunkerAddress, '__host__')"
            />
          </div>
        </div>
        <p v-else class="text-xs text-muted mb-4 pb-4 border-b border-default">
          {{ $t("dashboard.ssh_address_hint") }}
        </p>
        <article class="prose prose-sm dark:prose-invert max-w-none" v-html="$t('dashboard.intro')"></article>
      </UCard>
    </template>

    <div class="space-y-4">
      <div v-if="(items.granted_items || []).length > 0" class="flex items-center justify-between gap-3">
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
          {{ filteredItems.length }}
        </UBadge>
      </div>

      <UCard :ui="uiTableCard">
        <UTable :data="filteredItems" :columns="columns">
          <template #server_user-cell="{ row }">
            <code class="font-mono text-xs px-1.5 py-0.5 rounded bg-elevated">{{ row.original.server_user }}</code>
          </template>
          <template #server_id-cell="{ row }">
            <span class="font-medium text-highlighted">{{ row.original.server_id }}</span>
          </template>
          <template #example-cell="{ row }">
            <div class="flex items-center justify-between gap-2">
              <code class="font-mono text-xs px-2 py-1 rounded bg-elevated break-all">
                {{ sshCommand(row.original) }}
              </code>
              <UButton
                size="xs"
                variant="ghost"
                :color="copiedKey === rowKey(row.original) ? 'success' : 'neutral'"
                :icon="copiedKey === rowKey(row.original) ? 'i-mdi-check' : 'i-mdi-content-copy'"
                :aria-label="$t('dashboard.copy')"
                square
                @click="copyCommand(sshCommand(row.original), rowKey(row.original))"
              />
            </div>
          </template>
          <template #empty>
            <div class="py-8 text-center text-sm text-muted">
              {{ (items.granted_items || []).length > 0 ? $t("common.no_matches") : $t("common.empty") }}
            </div>
          </template>
        </UTable>
      </UCard>
    </div>
  </SkeletonDashboard>
</template>
