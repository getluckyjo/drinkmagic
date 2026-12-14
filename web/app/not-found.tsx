import { ButtonLink, PageHeader, wrap } from "@/components/ui";

export default function NotFound() {
  return (
    <main id="main" className="flex-1">
      <PageHeader eyebrow="404" title="Nothing here." intro="This page doesn’t exist, or the campaign isn’t public yet." />
      <div className={`${wrap} pb-24`}>
        <ButtonLink href="/campaigns">See the campaigns</ButtonLink>
      </div>
    </main>
  );
}
