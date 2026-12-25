import { SectionHeading } from "@/components/shared/SectionHeading";
import { FaqAccordion } from "@/features/faqs/components/FaqAccordion";
import { contactFaqs } from "@/features/faqs/data";

export function ContactFaqs() {
    return (
        <section className="border-t border-border/50 bg-muted/20 py-14 sm:py-20">
            <div className="container mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
                <SectionHeading
                    title="Frequently asked questions"
                    subtitle="Quick answers before you reach out."
                    actionText="All FAQs"
                    actionHref="/faqs"
                />

                <FaqAccordion faqs={contactFaqs} />
            </div>
        </section>
    );
}
