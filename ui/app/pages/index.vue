<script setup lang="ts">
import type { FormError, FormSubmitEvent } from "@nuxt/ui";
import { guardWorking } from "~/composables/error";

const { $t } = useNuxtApp();

const state = reactive({
  username: "",
  password: "",
});

const validate = (formState: typeof state): FormError[] => {
  const errors: FormError[] = [];
  if (!formState.username.trim()) errors.push({ name: "username", message: $t("common.required") });
  if (!formState.password) errors.push({ name: "password", message: $t("common.required") });
  return errors;
};

const working = ref(0);

async function onSubmit(event: FormSubmitEvent<typeof state>) {
  return guardWorking(working, async () => {
    await $fetch("/backend/sign_in", {
      method: "POST",
      body: {
        username: event.data.username.trim(),
        password: event.data.password,
      },
    });
    await refreshCurrentUser();
    await navigateTo({ name: "dashboard" });
  });
}

const { data: currentUser, refresh: refreshCurrentUser } = await useCurrentUser();

if (currentUser.value.user) {
  await navigateTo({ name: "dashboard" });
}
</script>

<template>
  <div class="min-h-[calc(100dvh-6rem)] flex flex-col justify-center items-center px-4 py-10">
    <Head>
      <Title>Bunker - {{ $t("common.sign_in") }}</Title>
    </Head>

    <div class="mb-8 text-center flex flex-col items-center">
      <div class="flex items-center justify-center size-14 rounded-2xl bg-primary/10 text-primary mb-4">
        <UIcon name="i-mdi-shield-lock" class="size-8" />
      </div>
      <h1 class="font-semibold text-3xl tracking-tight">Bunker</h1>
      <p class="mt-1.5 text-sm text-muted">{{ $t("auth.subtitle") }}</p>
    </div>

    <UCard class="w-full max-w-sm" :ui="uiCard">
      <UForm :validate="validate" :state="state" class="space-y-4" @submit="onSubmit">
        <UFormField :label="$t('common.username')" name="username">
          <UInput
            v-model="state.username"
            autocomplete="username"
            autocapitalize="off"
            spellcheck="false"
            autofocus
          />
        </UFormField>

        <UFormField :label="$t('common.password')" name="password">
          <UInput
            v-model="state.password"
            type="password"
            autocomplete="current-password"
          />
        </UFormField>

        <UButton
          type="submit"
          block
          icon="i-mdi-login"
          :disabled="!!working"
          :loading="!!working"
          :label="$t('common.sign_in')"
        />
      </UForm>
    </UCard>
  </div>
</template>
