import { Clock, Mail, MapPin, MessageSquare, Phone, User } from "lucide-react";
import { SUPPORT_EMAIL } from "@/constants/contact";
import { ContactFormField, ContactInfoItem } from "../types";

export const contactInfo: ContactInfoItem[] = [
    {
        id: "email",
        title: "Email us",
        value: SUPPORT_EMAIL,
        description: "We reply within 24 hours.",
        href: `mailto:${SUPPORT_EMAIL}`,
        icon: Mail,
    },
    {
        id: "phone",
        title: "Call us",
        value: "+20 100 000 0000",
        description: "Sun – Thu, 9am to 5pm.",
        href: "tel:+201000000000",
        icon: Phone,
    },
    {
        id: "location",
        title: "Visit us",
        value: "Cairo, Egypt",
        description: "Smart Village, Building B12.",
        icon: MapPin,
    },
    {
        id: "hours",
        title: "Working hours",
        value: "9:00 – 17:00",
        description: "Closed on Fridays & Saturdays.",
        icon: Clock,
    },
];

export const contactFormFields: ContactFormField[] = [
    {
        name: "fullName",
        id: "contact-full-name",
        label: "Full name",
        type: "text",
        placeholder: "e.g. Sarah Jenkins",
        icon: User,
        halfWidth: true,
    },
    {
        name: "email",
        id: "contact-email",
        label: "Email",
        type: "email",
        placeholder: "you@example.com",
        icon: Mail,
        halfWidth: true,
    },
    {
        name: "subject",
        id: "contact-subject",
        label: "Subject",
        type: "text",
        placeholder: "How can we help?",
        icon: MessageSquare,
    },
];
