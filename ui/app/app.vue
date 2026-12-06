<template>
  <UApp :toaster="{ position: 'top-right', class: 'top-20' }">
    <NuxtLoadingIndicator color="#06b6d4" />
    <UContainer class="pb-24">
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
    </UContainer>
    <Footer />
    <ConfirmDialog />
  </UApp>
</template>
