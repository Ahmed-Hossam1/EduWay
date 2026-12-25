import { SUPPORT_EMAIL } from "@/constants/contact";
import { LegalDocument } from "../types";

// Keep it true: a new tool that receives user data (analytics, emails...) must be added here
export const privacy: LegalDocument = {
    title: "Privacy Policy",
    intro: "This page explains what EduWay knows about you, why, and who else receives it. We don't sell your data and we don't show ads.",
    updatedAt: "2026-12-25",
    sections: [
        {
            id: "what-we-collect",
            title: "What we collect",
            paragraphs: ["We keep only what the site needs to work:"],
            points: [
                "Your account: name, email, photo and role (student or teacher). Your password is stored as a one-way hash, so we can't read it.",
                "If you sign in with Google or GitHub: the name, email and photo they send us.",
                "Your learning: courses you own, lessons you finished, wishlist and cart.",
                "What you write: comments, questions, answers and reviews.",
                "Your orders: courses, prices and dates. We never receive your card number.",
                "If you apply to teach: your bio, experience, skills, certifications and links.",
            ],
        },
        {
            id: "why",
            title: "How we use it",
            paragraphs: ["We use this data to:"],
            points: [
                "Open your account and show your courses and progress.",
                "Take payments and handle refunds.",
                "Review teacher applications.",
                "Send you notifications, and emails about your account such as a password reset.",
                "Keep the site safe and fix problems.",
            ],
        },
        {
            id: "public",
            title: "What other people can see",
            paragraphs: [
                "Your name and photo appear next to your comments, questions and reviews. Instructors can see who enrolled in their courses.",
                "The profile of an approved teacher is public, including the bio, skills, certifications and links. The email is not shown.",
            ],
        },
        {
            id: "services",
            title: "Companies that help us",
            paragraphs: [
                "These services receive some of your data to do their part. Each one has its own privacy policy.",
                "Lesson videos play through YouTube API Services. When you watch one, Google may receive information such as your IP address and set its own cookies. By watching the videos you also accept the YouTube Terms of Service.",
            ],
            points: [
                "Supabase: the database, the accounts and the images.",
                "Stripe: the payments.",
                "Vercel: the hosting of the site.",
                "YouTube (Google): the videos.",
                "Gmail (Google): the emails about your account.",
                "Google and GitHub: only if you use them to sign in.",
            ],
            links: [
                { label: "Google Privacy Policy", href: "https://policies.google.com/privacy" },
                { label: "YouTube Terms of Service", href: "https://www.youtube.com/t/terms" },
                { label: "Stripe Privacy Policy", href: "https://stripe.com/privacy" },
                { label: "Supabase Privacy Policy", href: "https://supabase.com/privacy" },
            ],
        },
        {
            id: "cookies",
            title: "Cookies",
            paragraphs: [
                "Our own cookies keep you signed in, and your browser remembers small choices such as dark mode. We don't use advertising or tracking cookies.",
            ],
        },
        {
            id: "your-rights",
            title: "Your choices",
            paragraphs: [
                `You can ask for a copy of your data, correct it, or ask us to delete your account. Write to ${SUPPORT_EMAIL} from the email of your account.`,
                "We keep your data while your account is open. After you delete it, we may keep the order records that the law asks us to keep.",
            ],
        },
        {
            id: "changes",
            title: "Changes to this policy",
            paragraphs: ["If we change how we use your data, we update this page and the date at the top."],
        },
    ],
};
