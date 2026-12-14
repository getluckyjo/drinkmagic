import Image, { type StaticImageData } from "next/image";
import { label, SectionHead, wrap } from "@/components/ui";
import portrait0055 from "@/public/images/we-have-a-dream/0055.jpg";
import signs0264 from "@/public/images/we-have-a-dream/0264.jpg";
import embrace0451 from "@/public/images/we-have-a-dream/0451.jpg";
import immune0479 from "@/public/images/we-have-a-dream/0479.jpg";
import standing0525 from "@/public/images/we-have-a-dream/0525.jpg";
import imagine0665 from "@/public/images/we-have-a-dream/0665.jpg";
import bubbles0765 from "@/public/images/we-have-a-dream/0765.jpg";

/** Stills from Stefan Marcel Gerard's film "We Have a Dream", the same film as the homepage hero. */
export const CREDIT = "Photos: Stefan Marcel Gerard, from the film We Have a Dream.";

/** position: CSS object-position for crops, when the subject is off centre. */
type Photo = { src: StaticImageData; alt: string; position?: string };

export const photos = {
  signs: {
    src: signs0264,
    alt: "Three people hold up hand-painted signs reading Immune to Fear, Love is Infectious and an Epidemic of Hugs in front of a grand old building at sunset.",
  },
  portrait: {
    src: portrait0055,
    alt: "Profile of a young woman with long hair and a red patterned headband, looking upward against a dark background.",
  },
  immune: {
    src: immune0479,
    alt: "Black and white: in a crowded street, a woman with her head thrown back beside a sign that reads Immune to Fear.",
  },
  imagine: {
    src: imagine0665,
    alt: "A man raises a sign reading Imagine as pigeons take off around him in front of a stone palace.",
  },
  embrace: {
    src: embrace0451,
    alt: "Black and white: two people hug tightly in the middle of a crowd on a city street.",
  },
  standing: {
    src: standing0525,
    alt: "A man in a suit stands on a street-side box with his arms spread wide, while photographers point cameras at him.",
  },
  bubbles: {
    src: bubbles0765,
    alt: "A smiling woman with curly hair and round glasses blows soap bubbles in warm, hazy light.",
    position: "50% 25%",
  },
} satisfies Record<string, Photo>;

function Tile({ photo, className, sizes, ratio }: { photo: Photo; className?: string; sizes: string; ratio: string }) {
  return (
    <li className={`relative overflow-hidden border-2 border-ink bg-ink ${ratio} ${className ?? ""}`}>
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes={sizes}
        placeholder="blur"
        className="object-cover"
        style={photo.position ? { objectPosition: photo.position } : undefined}
      />
    </li>
  );
}

/** Homepage photo band: five stills on the 12-column grid. */
export function CampaignPhotos() {
  return (
    <section className={`${wrap} pt-16 sm:pt-24`} aria-labelledby="photos-heading">
      <SectionHead id="photos-heading" eyebrow="We have a dream" title="Ordinary people, out loud." />
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
        <Tile
          photo={photos.signs}
          ratio="aspect-[3/2]"
          className="sm:col-span-2 lg:col-span-8"
          sizes="(min-width: 1024px) 66vw, 100vw"
        />
        <Tile
          photo={photos.portrait}
          ratio="aspect-[4/5] lg:aspect-auto"
          className="sm:col-span-1 lg:col-span-4"
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        />
        <Tile
          photo={photos.immune}
          ratio="aspect-[3/2] sm:aspect-[4/5] lg:aspect-[3/2]"
          className="sm:col-span-1 lg:col-span-4"
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        />
        <Tile
          photo={photos.imagine}
          ratio="aspect-[3/2]"
          className="lg:col-span-4"
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        />
        <Tile
          photo={photos.embrace}
          ratio="aspect-[3/2]"
          className="lg:col-span-4"
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        />
      </ul>
      <p className={`${label} mt-4 text-muted`}>{CREDIT}</p>
    </section>
  );
}

/** Two portrait stills side by side, for long-form pages. */
export function PhotoPair({ left, right }: { left: Photo; right: Photo }) {
  return (
    <figure className={`${wrap} pb-12`}>
      <ul className="grid grid-cols-2 gap-4">
        <Tile photo={left} ratio="aspect-[4/5] lg:aspect-[4/3]" sizes="(min-width: 1320px) 640px, 50vw" />
        <Tile photo={right} ratio="aspect-[4/5] lg:aspect-[4/3]" sizes="(min-width: 1320px) 640px, 50vw" />
      </ul>
      <figcaption className={`${label} mt-4 text-muted`}>{CREDIT}</figcaption>
    </figure>
  );
}
