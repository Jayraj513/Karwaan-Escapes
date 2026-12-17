import { ArrowLeft } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";

export default function NotFound() {
  return (
    <section className="flex min-h-[75vh] items-center bg-charcoal/35 py-32 text-ivory">
      <Container className="max-w-2xl text-center">
        <p className="font-mono text-xs tracking-[0.24em] text-gold uppercase">
          404 — Trail Not Found
        </p>
        <h1 className="mt-4 font-display text-5xl font-medium text-ivory sm:text-6xl">
          This Path Leads Off the Map.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-stone">
          The page or trip preview you are looking for does not exist or may
          have moved.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <ButtonLink href="/" variant="gold">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Return Home
          </ButtonLink>
          <ButtonLink href="/trips" variant="outline-light">
            Explore Trips
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
