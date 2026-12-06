export const handleError = (e: any) => {
  const status = e?.statusCode ?? e?.response?.status;
  const toast = useToast();

  if (status === 401) {
    const { $t } = useNuxtApp();
    clearNuxtData("current-user");
    toast.add({
      id: "session-expired",
      title: $t("auth.session_expired"),
      color: "error",
    });
    navigateTo({ name: "index" });
    return;
  }

  toast.add({
    title: e?.data?.message || e?.statusMessage || e?.message || "An error occurred",
    color: "error",
  });
};

export async function guardWorking<T>(counter: Ref<number>, fn: () => Promise<T>) {
  counter.value++;

  try {
    return await fn();
  } catch (e: any) {
    handleError(e);
  } finally {
    counter.value--;
  }
}
