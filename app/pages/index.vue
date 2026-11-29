<script setup lang="ts">
const { pb, getFileUrl } = usePocketBase();
const requestUrl = useRequestURL();

const { data: seo } = await useAsyncData('seo', async () => {
  try {
    return await pb.collection('seo').getFirstListItem('');
  } catch {
    return null;
  }
});

// Подтягиваем контакты и FAQ для микроразметки Schema.org
const { data: contacts } = await useAsyncData('contacts-seo', () =>
  pb
    .collection('contacts')
    .getFullList()
    .catch(() => []),
);
const { data: faqList } = await useAsyncData('faq-seo', () =>
  pb
    .collection('faq')
    .getFullList()
    .catch(() => []),
);

const title = computed(
  () => seo.value?.title || 'Фокусник-иллюзионист на праздник — шоу и магия на мероприятие',
);
const description = computed(
  () =>
    seo.value?.description ||
    'Интерактивное шоу фокусника на свадьбу, корпоратив, день рождения и юбилей. Яркие эмоции, ловкость рук и чтение мыслей.',
);
const ogImage = computed(() =>
  seo.value?.og_image
    ? getFileUrl(seo.value, seo.value.og_image)
    : `${requestUrl.origin}/images/hero_img.jpg`,
);

// 1. Основные мета-теги и Open Graph (для Telegram / VK / Поиска)
useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogImage,
  ogType: 'website',
  ogLocale: 'ru_RU',
  twitterCard: 'summary_large_image',
});

// 2. Язык страницы, canonical и микроразметка Schema.org (JSON-LD)
useHead({
  htmlAttrs: { lang: 'ru' },
  meta: [
    {
      name: 'keywords',
      content: () =>
        seo.value?.keywords ||
        'фокусник на праздник, иллюзионист, шоу на корпоратив, фокусы на свадьбу',
    },
  ],
  link: [{ rel: 'canonical', href: requestUrl.origin + requestUrl.pathname }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: computed(() => {
        const phone = contacts.value?.find((c) => c.type === 'phone')?.label || '';
        const socialLinks = (contacts.value || [])
          .filter((c) => c.type !== 'phone' && c.href)
          .map((c) => c.href);

        const citiesList = (seo.value?.city || 'Екатеринбург')
          .split(',')
          .map((c: string) => c.trim())
          .filter(Boolean);

        const graph: any[] = [
          {
            '@type': 'PerformingGroup',
            name: title.value,
            description: description.value,
            url: requestUrl.origin,
            image: ogImage.value,
            telephone: phone || undefined,
            areaServed:
              citiesList.length > 1
                ? citiesList.map((name: string) => ({ '@type': 'City', name }))
                : citiesList[0],
            sameAs: socialLinks,
          },
        ];

        // Если есть FAQ — добавляем разметку FAQPage (помогает занять больше места в выдаче)
        if (faqList.value?.length) {
          graph.push({
            '@type': 'FAQPage',
            mainEntity: faqList.value.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: item.answer.replace(/<[^>]*>/g, ' ').trim(),
              },
            })),
          });
        }

        return JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': graph,
        });
      }),
    },
  ],
});
</script>

<template>
  <AppHeader />
  <Hero />
  <ImagesBlock />
  <Reviews />
  <FAQ />
  <Contacts />
  <AppFooter />
</template>
