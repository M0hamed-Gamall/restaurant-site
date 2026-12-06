import Image from 'next/image';
import type { FoodPhoto } from '@/lib/food-photos';

type Props = {
  photo: FoodPhoto | null;
  /** The dish name, used by the fallback so a missing photo still reads as a dish. */
  name: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

/**
 * A dish photo, or, when there is none, the dish name set like a printed menu
 * on cream paper with a red rule through it. Never an empty grey box.
 */
export function DishPhoto({ photo, name, className = '', sizes = '(max-width: 640px) 100vw, 33vw', priority = false }: Props) {
  if (!photo) {
    return (
      <div className={`tile grid place-items-center px-4 pb-6 text-center ${className}`}>
        <span className="display text-xl leading-tight text-brand-deep-text">{name}</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-surface-3 ${className}`}>
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes={sizes}
        priority={priority}
        // The files are already sized and compressed when they are added, so they
        // are served straight from /public. On the free instance, sending 94 of
        // them through the image optimiser at once is what makes a page crawl.
        unoptimized
        className="object-cover"
      />
    </div>
  );
}
