export const uiCard = {
  header: "px-4 py-3",
  body: "p-4",
  footer: "px-4 py-3",
};

export const uiTableCard = {
  body: "p-0 sm:p-0",
};

export const useUIOptions = () => {
  return useAsyncData<BUIOptions>(
    "ui-options",
    () => $fetch("/backend/ui_options"),
    {
      default() {
        return { ssh_host: "", ssh_port: "" };
      },
    },
  );
};
