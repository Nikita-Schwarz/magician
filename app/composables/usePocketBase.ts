import PocketBase from 'pocketbase';

export const usePocketBase = () => {
  const config = useRuntimeConfig();

  // На сервере (SSR) стучимся напрямую в контейнер, в браузере — на внешний домен
  const baseUrl = import.meta.server
    ? config.pbInternalUrl || 'http://pocketbase:8090'
    : config.public.pbUrl;

  const pb = new PocketBase(baseUrl);

  // Хелпер для генерации URL картинки с автоматическим ресайзом (например, '800x0')
  const getFileUrl = (record: any, filename: string, thumb?: string) => {
    if (!record || !filename) return '';

    const url = pb.files.getURL(record, filename, thumb ? { thumb } : undefined);

    // Если рендерим на сервере, подменяем внутренний адрес контейнера на публичный домен
    if (import.meta.server && config.pbInternalUrl) {
      return url.replace(config.pbInternalUrl, config.public.pbUrl);
    }

    return url;
  };

  return { pb, getFileUrl };
};
