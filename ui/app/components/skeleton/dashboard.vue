<script setup lang="ts">
import type { NavigationMenuItem } from "@nuxt/ui";

const { $t } = useNuxtApp();
defineProps<{
  titleName: string;
  titleIcon: string;
}>();

const { data: user } = await useCurrentUser();

const links = computed<NavigationMenuItem[][]>(() => [
  [
    {
      label: $t("dashboard.title"),
      icon: "i-mdi-view-dashboard",
      to: { name: "dashboard" },
    },
    ...(user.value.user?.is_admin
      ? [
          {
            label: $t("servers.title"),
            icon: "i-mdi-server",
            to: { name: "dashboard-servers" },
          },
          {
            label: $t("users.title"),
            icon: "i-mdi-account-multiple",
            to: { name: "dashboard-users" },
          },
        ]
      : []),
  ],
  [
    {
      label: $t("ssh_keys.title"),
      icon: "i-mdi-key-chain",
      to: { name: "dashboard-profile-keys" },
    },
    {
      label: user.value.user?.id || $t("profile.title"),
      icon: "i-mdi-account-circle",
      to: { name: "dashboard-profile" },
    },
  ],
]);
</script>

<template>
  <div class="flex flex-col my-4 sm:my-6">
    <Head>
      <Title>Bunker - {{ titleName }}</Title>
    </Head>

    <div class="flex items-center gap-3 border-b border-default overflow-x-auto">
      <NuxtLink
        :to="{ name: 'dashboard' }"
        class="hidden sm:flex items-center gap-1.5 pe-3 py-2 text-sm font-bold tracking-tight text-highlighted shrink-0"
      >
        <UIcon name="i-mdi-shield-lock" class="size-5 text-primary" />
        <span>Bunker</span>
      </NuxtLink>
      <UNavigationMenu :items="links" class="w-full min-w-max" />
    </div>

    <div class="flex flex-wrap items-center justify-between gap-3 mt-6 sm:mt-8 px-1">
      <div class="flex flex-row items-center gap-2.5 min-w-0">
        <div class="flex items-center justify-center size-9 rounded-lg bg-primary/10 text-primary shrink-0">
          <UIcon :name="titleIcon" class="size-5" />
        </div>
        <h1 class="text-xl sm:text-2xl font-semibold tracking-tight truncate">{{ titleName }}</h1>
      </div>
      <slot name="actions"></slot>
    </div>

    <div class="flex flex-col lg:flex-row mt-6 sm:mt-8 px-1 gap-6 lg:gap-8">
      <div class="w-full lg:w-84 shrink-0">
        <slot name="left"></slot>
      </div>
      <div class="grow min-w-0">
        <slot></slot>
      </div>
    </div>
  </div>
</template>
