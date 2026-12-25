export interface Faq {
    id: string;
    question: string;
    answer: string;
}

// One block of the /faqs page
export interface FaqGroup {
    id: string;
    title: string;
    faqs: Faq[];
}
