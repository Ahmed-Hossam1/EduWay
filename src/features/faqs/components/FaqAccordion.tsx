import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Faq } from "../types";

// A list of questions, a click opens the answer (faqs and contact pages)
export function FaqAccordion({ faqs }: { faqs: Faq[] }) {
    return (
        <Accordion className="space-y-3">
            {faqs.map((faq) => (
                <AccordionItem
                    key={faq.id}
                    value={faq.id}
                    className="rounded-xl border border-border bg-card px-5 data-open:border-primary/40"
                >
                    <AccordionTrigger className="text-sm font-semibold">{faq.question}</AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">{faq.answer}</AccordionContent>
                </AccordionItem>
            ))}
        </Accordion>
    );
}
