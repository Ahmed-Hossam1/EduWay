import { SUPPORT_EMAIL } from "@/constants/contact";
import { LegalDocument } from "../types";

export const terms: LegalDocument = {
    title: "Terms of Service",
    intro: "These terms are the agreement between you and EduWay. By creating an account or using the site, you accept them.",
    updatedAt: "2026-12-25",
    sections: [
        {
            id: "account",
            title: "Your account",
            paragraphs: [
                "Give correct information when you sign up, and keep your password private. You are responsible for what happens on your account.",
                "An account is for one person. If you are under 18, use EduWay with the permission of a parent or guardian.",
            ],
        },
        {
            id: "courses",
            title: "Buying and watching courses",
            paragraphs: [
                "Each course is sold on its own with one payment. There is no subscription. The price you pay is the one shown at checkout.",
                "When you enroll, you can watch the course for your own personal learning. There is no end date, unless the course has to be removed for a legal or safety reason.",
            ],
            points: [
                "Don't share your account so other people can watch.",
                "Don't download, copy, sell or publish the lessons.",
            ],
        },
        {
            id: "refunds",
            title: "Refunds",
            paragraphs: [
                "You can request a refund within 14 days of purchase if you have watched less than 30% of the course. After a refund, the course leaves your account.",
                `To ask for one, write to ${SUPPORT_EMAIL} from the email of your account, with the name of the course.`,
            ],
        },
        {
            id: "instructors",
            title: "Instructors",
            paragraphs: [
                "We review every teacher application, and we can approve or reject it. You own the courses you create. You allow EduWay to host them, show them and sell them on the site.",
            ],
            points: [
                "Publish only content that you made or have the right to use.",
                "Describe your course honestly: what it teaches, its level and its requirements.",
                "Your lesson videos are stored on YouTube as unlisted videos, so YouTube's rules apply to them too.",
            ],
        },
        {
            id: "behavior",
            title: "Comments, questions and reviews",
            paragraphs: [
                "You are responsible for what you write. We can remove content or close an account that breaks these rules.",
            ],
            points: [
                "No insults, threats, hate or spam.",
                "No fake reviews. Review only a course you took.",
                "No attempts to break the site or to reach other people's data.",
            ],
        },
        {
            id: "responsibility",
            title: "What we can and can't promise",
            paragraphs: [
                "We work to keep EduWay available and the courses useful, but we can't promise that the site never stops, or that a course leads to a job or a certain result.",
                "Nothing in these terms removes a right that the law gives you.",
            ],
        },
        {
            id: "changes",
            title: "Changes to these terms",
            paragraphs: [
                "We may update these terms. The date at the top shows the last change. If you keep using EduWay after a change, the new terms apply.",
                `Questions? Write to ${SUPPORT_EMAIL}.`,
            ],
        },
    ],
};
