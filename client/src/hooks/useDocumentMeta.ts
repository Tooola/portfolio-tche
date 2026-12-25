import { useEffect } from 'react';

interface MetaOptions {
  title?: string;
  description?: string;
  keywords?: string[];
  ogImage?: string;
}

export function useDocumentMeta({ title, description, keywords, ogImage }: MetaOptions) {
  useEffect(() => {
    if (title) {
      document.title = title;
      updateMeta('property', 'og:title', title);
    }
    if (description) {
      updateMeta('name', 'description', description);
      updateMeta('property', 'og:description', description);
    }
    if (keywords && keywords.length > 0) {
      updateMeta('name', 'keywords', keywords.join(', '));
    }
    if (ogImage) {
      updateMeta('property', 'og:image', ogImage);
    }
  }, [title, description, keywords, ogImage]);
}

function updateMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
}
