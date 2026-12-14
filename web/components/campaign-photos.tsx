import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";
import { display, label, wrap } from "@/components/ui";
import portrait0055 from "@/public/images/we-have-a-dream/0055.jpg";
import signs0264 from "@/public/images/we-have-a-dream/0264.jpg";
import embrace0451 from "@/public/images/we-have-a-dream/0451.jpg";
import immune0479 from "@/public/images/we-have-a-dream/0479.jpg";
import focus0593 from "@/public/images/we-have-a-dream/0593.jpg";
import standing0525 from "@/public/images/we-have-a-dream/0525.jpg";
import imagine0665 from "@/public/images/we-have-a-dream/0665.jpg";
import bubbles0765 from "@/public/images/we-have-a-dream/0765.jpg";

/** Stills from Stefan Marcel Gerard's film "We Have a Dream", the same film as the homepage hero. */
export const CREDIT = "Photo: Stefan Marcel Gerard, We Have a Dream";

/** position: CSS object-position for the crop, when the subject is off centre. */
type Photo = { src: StaticImageData; alt: string; position?: string };

export const photos = {
  signs: {
    src: signs0264,
    alt: "Three people hold up hand-painted signs reading Immune to Fear, Love is Infectious and an Epidemic of Hugs in front of a grand old building at sunset.",
    position: "50% 30%",
  },
  portrait: {
    src: portrait0055,
    alt: "Profile of a young woman with long hair and a red patterned headband, looking upward against a dark background.",
    position: "50% 30%",
  },
  immune: {
    src: immune0479,
    alt: "Black and white: in a crowded street, a woman with her head thrown back beside a sign that reads Immune to Fear.",
    position: "50% 40%",
  },
  imagine: {
    src: imagine0665,
    alt: "A man raises a sign reading Imagine as pigeons take off around him in front of a stone palace.",
    position: "50% 45%",
  },
  embrace: {
    src: embrace0451,
    alt: "Black and white: two people hug tightly in the middle of a crowd on a city street.",
    position: "50% 45%",
  },
  focus: {
    src: focus0593,
    alt: "Black and white: a young man in a dark suit and tie looks ahead with quiet determination, others marching behind him.",
    position: "50% 30%",
  },
  standing: {
    src: standing0525,
    alt: "A man in a suit stands on a street-side box with his arms spread wide, while photographers point cameras at him.",
    position: "50% 40%",
  },
  bubbles: {
    src: bubbles0765,
    alt: "A smiling woman with curly hair and round glasses blows soap bubbles in warm, hazy light.",
    position: "50% 25%",
  },
} satisfies Record<string, Photo>;

/**
 * One photo, edge to edge, with copy laid over it. A dark wash rising from the
 * bottom keeps the paper-coloured text readable on any part of the picture.
 */
export function PhotoBand({
  photo,
  id,
  eyebrow,
  title,
  children,
}: {
  photo: Photo;
  id: string;
  eyebrow?: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="relative isolate flex min-h-[78svh] items-end overflow-hidden bg-ink text-paper lg:min-h-[88svh]"
    >
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes="100vw"
        placeholder="blur"
        className="-z-20 object-cover"
        style={photo.position ? { objectPosition: photo.position } : undefined}
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/90 via-ink/45 to-ink/0" />
      <div className={`${wrap} pt-40 pb-10 sm:pb-14`}>
        {eyebrow && <p className={label}>{eyebrow}</p>}
        <h2 id={id} className={`${display} mt-4 max-w-4xl text-[clamp(48px,8vw,124px)] leading-[0.86]`}>
          {title}
        </h2>
        {children && <div className="mt-6 max-w-xl text-lg leading-[1.55] sm:text-[19px]">{children}</div>}
        <p className={`${label} mt-10 text-paper/75`}>{CREDIT}</p>
      </div>
    </section>
  );
}
