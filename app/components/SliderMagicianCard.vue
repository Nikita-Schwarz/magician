<script setup lang="ts">
const props = defineProps<{
  media: string;
  title: string;
  description: string;
}>();

const isVideo = computed(() => /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(props.media));
</script>

<template>
  <div
    class="relative mx-auto aspect-3/4 max-h-130 cursor-pointer overflow-hidden rounded-2xl bg-zinc-950"
  >
    <div class="absolute inset-0">
      <video
        v-if="isVideo"
        :src="media"
        autoplay
        muted
        loop
        playsinline
        class="h-full w-full object-cover"
      />
      <img v-else :src="media" :alt="title" loading="lazy" class="h-full w-full object-cover" />
    </div>

    <!-- Небольшой значок видео в углу, чтобы посетитель понимал, что ролик можно открыть со звуком -->
    <div
      v-if="isVideo"
      class="text-primary absolute top-4 right-4 z-10 flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold backdrop-blur-xs"
    >
      <LucidePlay class="fill-primary size-3" />
      <span>Видео</span>
    </div>

    <div
      class="pointer-events-none absolute bottom-0 z-10 w-full bg-linear-to-t from-black/90 via-black/70 to-transparent p-6 text-center text-white"
    >
      <h3 class="text-xl font-bold">{{ title }}</h3>
      <p class="mt-1 text-sm text-zinc-300 italic">{{ description }}</p>
    </div>
  </div>
</template>
