import Link from "next/link";
import { PageBreadcrumb } from "@/components/shared/PageBreadcrumb";
import { FaqAccordion } from "./components/FaqAccordion";
import { faqGroups } from "./data";

export function FaqsPage() {
    return (
        <div className="container mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <PageBreadcrumb items={[{ label: "Home", href: "/" }, { label: "FAQs" }]} />

            <h1 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">Frequently asked questions</h1>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
                Can&apos;t find your answer?{" "}
                <Link href="/contact" className="font-medium text-primary hover:underline">
                    Contact us
                </Link>
                .
            </p>

            <div className="mt-10 space-y-10">
                {faqGroups.map((group) => (
                    <section key={group.id} aria-labelledby={`faqs-${group.id}`}>
                        <h2 id={`faqs-${group.id}`} className="mb-4 text-xl font-bold tracking-tight">
                            {group.title}
                        </h2>
                        <FaqAccordion faqs={group.faqs} />
                    </section>
                ))}
            </div>
        </div>
    );
}
