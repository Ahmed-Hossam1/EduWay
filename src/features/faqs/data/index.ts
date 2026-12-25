import { Faq, FaqGroup } from "../types";

// Every question of the site lives here. The contact page shows some of them.

const learningFaqs: Faq[] = [
    {
        id: "try-first",
        question: "Can I try a course before I buy it?",
        answer: "Yes. Many courses have a short preview video, and instructors can open some lessons as free previews. You can also read the reviews and the full list of lessons first.",
    },
    {
        id: "ask-questions",
        question: "Can I ask the instructor a question?",
        answer: "Yes. Every lesson has its own comments, and every course has a questions page. The instructor gets a notification when you ask.",
    },
    {
        id: "progress",
        question: "How do I continue where I stopped?",
        answer: "Open My learning and choose the course. We save the lessons you finished and take you to the next one.",
    },
    {
        id: "certificate",
        question: "Do I get a certificate?",
        answer: "Not yet. You can follow your progress in every course, but EduWay doesn't give certificates today.",
    },
];

const paymentFaqs: Faq[] = [
    {
        id: "subscription",
        question: "Is there a monthly subscription?",
        answer: "No. You buy each course on its own with one payment. Nothing renews by itself.",
    },
    {
        id: "access",
        question: "How long can I watch a course I bought?",
        answer: "There is no end date. The course stays in My learning, and you can come back to it any time.",
    },
    {
        id: "payment-security",
        question: "How do I pay, and is it safe?",
        answer: "You pay by card on a secure Stripe page. EduWay never sees or saves your card number.",
    },
    {
        id: "refund",
        question: "Can I get a refund for a course?",
        answer: "Yes, you can request a refund within 14 days of purchase if you have watched less than 30% of the course.",
    },
];

const teachingFaqs: Faq[] = [
    {
        id: "become-instructor",
        question: "How do I become an instructor?",
        answer: "Create an account, choose the teacher role and complete the onboarding steps. Our team reviews every application.",
    },
    {
        id: "not-approved",
        question: "What if my application isn't approved?",
        answer: "You will see the reason on your application page. Your answers are saved, so you can fix them and apply again.",
    },
    {
        id: "course-price",
        question: "Who sets the price of a course?",
        answer: "The instructor does. A course can be free or paid, and the price can be changed later.",
    },
];

const accountFaqs: Faq[] = [
    {
        id: "sign-in",
        question: "How can I sign in?",
        answer: "With your email and a password, or with your Google or GitHub account.",
    },
    {
        id: "forgot-password",
        question: "I forgot my password. What do I do?",
        answer: 'Choose "Forgot password" on the login page. We email you a link to set a new one.',
    },
];

export const faqGroups: FaqGroup[] = [
    { id: "learning", title: "Learning", faqs: learningFaqs },
    { id: "payments", title: "Payments and refunds", faqs: paymentFaqs },
    { id: "teaching", title: "Teaching", faqs: teachingFaqs },
    { id: "account", title: "Your account", faqs: accountFaqs },
];

// The short list on the contact page
const CONTACT_FAQ_IDS = ["become-instructor", "refund", "certificate"];

export const contactFaqs: Faq[] = faqGroups
    .flatMap((group) => group.faqs)
    .filter((faq) => CONTACT_FAQ_IDS.includes(faq.id));
