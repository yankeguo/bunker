<script setup lang="ts">
const colorMode = useColorMode();

const isDark = computed({
  get() {
    return colorMode.value === "dark";
  },
  set() {
    colorMode.preference = colorMode.value === "dark" ? "light" : "dark";
  },
});

function setLanguage(lang: string) {
  document.cookie = `lang=${lang};path=/;max-age=31536000;samesite=lax`;
  location.reload();
}
</script>

<template>
  <footer class="fixed bottom-0 inset-x-0 z-20 border-t border-default bg-default/80 backdrop-blur">
    <UContainer class="py-2 flex flex-row justify-between items-center gap-4">
      <UButton
        to="https://github.com/yankeguo/bunker"
        target="_blank"
        variant="link"
        size="sm"
        color="neutral"
        icon="i-simple-icons-github"
        label="yankeguo/bunker"
      />

      <div class="flex flex-row items-center gap-2">
        <ClientOnly>
          <div class="flex flex-row items-center gap-1.5">
            <template v-for="(item, idx) in $langs" :key="item">
              <span v-if="idx > 0" class="text-muted text-xs select-none">·</span>
              <button
                type="button"
                class="text-xs px-1.5 py-0.5 rounded transition-colors cursor-pointer"
                :class="
                  $lang === item
                    ? 'font-semibold text-highlighted underline underline-offset-4'
                    : 'text-muted hover:text-default'
                "
                @click="setLanguage(item)"
              >
                {{ $langNames[item] }}
              </button>
            </template>
          </div>

          <USeparator orientation="vertical" class="h-4" />

          <UButton
            :icon="isDark ? 'i-heroicons-moon-20-solid' : 'i-heroicons-sun-20-solid'"
            size="xs"
            color="neutral"
            variant="ghost"
            aria-label="Toggle color mode"
            square
            @click="isDark = !isDark"
          />

          <template #fallback>
            <div class="w-8 h-6"></div>
          </template>
        </ClientOnly>
      </div>
    </UContainer>
  </footer>
</template>
