<script setup lang="ts">
import type { FormError, FormSubmitEvent } from "@nuxt/ui";
import { guardWorking } from "~/composables/error";
import { formatTime } from "~/utils/format";

definePageMeta({
  middleware: ["auth"],
});

const { $t } = useNuxtApp();

const { data: currentUser } = await useCurrentUser();

const fields = computed(() => [
  {
    name: $t("common.user_id"),
    content: currentUser.value.user?.id || "",
  },
  {
    name: $t("common.user_role"),
    content: currentUser.value.user?.is_admin ? $t("common.user_role_admin") : $t("common.user_role_standard"),
  },
  {
    name: $t("common.created_at"),
    content: formatTime(currentUser.value.user?.created_at),
  },
]);

const sessionFields = computed(() => {
  if (!currentUser.value.token) return [];
  return [
    {
      name: $t("profile.user_agent"),
      content: currentUser.value.token.user_agent || "—",
    },
    {
      name: $t("profile.signed_in_at"),
      content: formatTime(currentUser.value.token.created_at),
    },
  ];
});

const working = ref(0);

async function doSignOut() {
  const ok = await useConfirm({
    title: $t("common.sign_out"),
    description: $t("profile.confirm_sign_out"),
    confirmLabel: $t("common.sign_out"),
    confirmColor: "error",
  });
  if (!ok) return;

  await guardWorking(working, async () => {
    await $fetch("/backend/sign_out", { method: "POST", body: {} });
    // drop the cached current user, otherwise the index page would redirect
    // straight back to the dashboard
    clearNuxtData("current-user");
    await navigateTo({ name: "index" });
  });
}

const state = reactive<{
  old_password: string;
  new_password: string;
  repeat_password: string;
}>({
  old_password: "",
  new_password: "",
  repeat_password: "",
});

const validate = (formState: typeof state): FormError[] => {
  const errors: FormError[] = [];
  if (!formState.old_password) errors.push({ name: "old_password", message: $t("common.required") });
  if (!formState.new_password) errors.push({ name: "new_password", message: $t("common.required") });
  if (!formState.repeat_password) errors.push({ name: "repeat_password", message: $t("common.required") });
  if (formState.new_password && formState.new_password.length < 6)
    errors.push({ name: "new_password", message: $t("profile.password_too_short") });
  if (formState.new_password !== formState.repeat_password)
    errors.push({ name: "repeat_password", message: $t("profile.password_not_match") });
  return errors;
};

async function onSubmit(event: FormSubmitEvent<typeof state>) {
  await guardWorking(working, async () => {
    await $fetch("/backend/update_password", {
      method: "POST",
      body: {
        old_password: event.data.old_password,
        new_password: event.data.new_password,
      },
    });
    state.old_password = "";
    state.new_password = "";
    state.repeat_password = "";
    useToast().add({ title: $t("profile.password_updated"), color: "success" });
  });
}
</script>

<template>
  <SkeletonDashboard :title-name="$t('profile.title')" title-icon="i-mdi-account-circle">
    <template #left>
      <div class="space-y-6">
        <UCard :ui="uiCard">
          <template #header>
            <div class="flex flex-row items-center gap-1.5 font-medium">
              <UIcon name="i-mdi-account-circle" class="size-4" />
              <span>{{ $t("profile.title") }}</span>
            </div>
          </template>
          <SimpleFields :fields="fields" />
          <template #footer>
            <UButton
              icon="i-mdi-logout"
              :label="$t('common.sign_out')"
              color="error"
              variant="soft"
              :disabled="!!working"
              @click="doSignOut"
            />
          </template>
        </UCard>

        <UCard v-if="sessionFields.length" :ui="uiCard">
          <template #header>
            <div class="flex flex-row items-center gap-1.5 font-medium">
              <UIcon name="i-mdi-laptop" class="size-4" />
              <span>{{ $t("profile.session_info") }}</span>
            </div>
          </template>
          <SimpleFields :fields="sessionFields" />
        </UCard>
      </div>
    </template>

    <UCard :ui="uiCard" class="w-full max-w-md">
      <template #header>
        <div class="flex flex-row items-center gap-1.5 font-medium">
          <UIcon name="i-mdi-form-textbox-password" class="size-4" />
          <span>{{ $t("profile.update_password") }}</span>
        </div>
      </template>
      <UForm :validate="validate" :state="state" class="space-y-4" @submit="onSubmit">
        <UFormField :label="$t('profile.old_password')" name="old_password">
          <UInput
            v-model="state.old_password"
            :placeholder="$t('profile.input_old_password')"
            type="password"
            autocomplete="current-password"
          />
        </UFormField>

        <UFormField :label="$t('profile.new_password')" name="new_password">
          <UInput
            v-model="state.new_password"
            type="password"
            autocomplete="new-password"
            :placeholder="$t('profile.input_new_password')"
          />
        </UFormField>

        <UFormField :label="$t('profile.repeat_password')" name="repeat_password">
          <UInput
            v-model="state.repeat_password"
            type="password"
            autocomplete="new-password"
            :placeholder="$t('profile.input_repeat_password')"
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
  </SkeletonDashboard>
</template>
