import { PageBreadcrumb } from "@/components/shared/PageBreadcrumb";
import { formatDate } from "@/lib/format";
import { LegalDocument } from "./types";

// /terms and /privacy: the same page, the text comes from data/
export function LegalPage({ document }: { document: LegalDocument }) {
    return (
        <div className="container mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <PageBreadcrumb items={[{ label: "Home", href: "/" }, { label: document.title }]} />

            <header className="mt-6 max-w-2xl">
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{document.title}</h1>
                <p className="mt-3 text-sm text-muted-foreground sm:text-base">{document.intro}</p>
                <p className="mt-3 text-xs text-muted-foreground">Last updated: {formatDate(document.updatedAt)}</p>
            </header>

            <div className="mt-10 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-14">
                {/* The sections list: stays on the screen while reading (desktop) */}
                <nav aria-label="On this page" className="self-start lg:sticky lg:top-24">
                    <ol className="space-y-2 text-sm">
                        {document.sections.map((section) => (
                            <li key={section.id}>
                                <a href={`#${section.id}`} className="text-muted-foreground hover:text-primary">
                                    {section.title}
                                </a>
                            </li>
                        ))}
                    </ol>
                </nav>

                <div className="max-w-2xl space-y-10">
                    {document.sections.map((section) => (
                        // scroll-mt → the title isn't hidden under the Navbar after a click on the list
                        <section key={section.id} id={section.id} className="scroll-mt-24 space-y-3">
                            <h2 className="text-xl font-bold tracking-tight">{section.title}</h2>

                            {section.paragraphs.map((paragraph) => (
                                <p key={paragraph} className="leading-relaxed text-muted-foreground">
                                    {paragraph}
                                </p>
                            ))}

                            {section.points && (
                                <ul className="list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground marker:text-primary">
                                    {section.points.map((point) => (
                                        <li key={point}>{point}</li>
                                    ))}
                                </ul>
                            )}

                            {section.links && (
                                <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                                    {section.links.map((link) => (
                                        <li key={link.href}>
                                            <a
                                                href={link.href}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="font-medium text-primary hover:underline"
                                            >
                                                {link.label}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    ))}
                </div>
            </div>
        </div>
    );
}
