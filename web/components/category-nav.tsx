'use client';

import { useEffect, useState } from 'react';

type NavCategory = { slug: string; name: string };

/**
 * The sticky strip of categories. It follows the page as you scroll, so a long
 * menu stays one tap away from any section.
 */
export function CategoryNav({ categories }: { categories: NavCategory[] }) {
  const [active, setActive] = useState(categories[0]?.slug ?? '');

  useEffect(() => {
    const sections = categories
      .map((category) => document.getElementById(category.slug))
      .filter((section): section is HTMLElement => section !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const onScreen = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (onScreen[0]) setActive(onScreen[0].target.id);
      },
      // The header is not sticky, so a section counts as current once it reaches
      // just under the nav strip.
      { rootMargin: '-72px 0px -65% 0px', threshold: 0 },
    );

    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, [categories]);

  return (
    <nav
      aria-label="أقسام المنيو"
      className="sticky top-0 z-30 border-b border-stone-200/80 bg-cream/95 backdrop-blur"
    >
      <div className="mx-auto flex max-w-5xl gap-2 overflow-x-auto px-4 py-2.5 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {categories.map((category) => {
          const isActive = category.slug === active;
          return (
            <a
              key={category.slug}
              href={`#${category.slug}`}
              aria-current={isActive ? 'true' : undefined}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-bold transition ${
                isActive
                  ? 'bg-brand text-white shadow-sm'
                  : 'bg-white text-stone-600 ring-1 ring-stone-200 hover:text-brand-dark'
              }`}
            >
              {category.name}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
