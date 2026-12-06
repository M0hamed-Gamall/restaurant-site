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
      { rootMargin: '-120px 0px -60% 0px', threshold: 0 },
    );

    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, [categories]);

  return (
    <nav
      aria-label="أقسام المنيو"
      className="sticky top-16 z-30 border-b border-stone-200 bg-white/95 backdrop-blur sm:top-20"
    >
      <div className="mx-auto flex max-w-6xl gap-1.5 overflow-x-auto px-4 py-2.5 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {categories.map((category) => {
          const isActive = category.slug === active;
          return (
            <a
              key={category.slug}
              href={`#${category.slug}`}
              aria-current={isActive ? 'true' : undefined}
              className={`shrink-0 rounded-lg px-3.5 py-2 text-sm font-extrabold transition ${
                isActive ? 'bg-ink text-white' : 'text-stone-500 hover:bg-stone-100 hover:text-ink'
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
