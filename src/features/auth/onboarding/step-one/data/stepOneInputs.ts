import { Briefcase, User } from "lucide-react";
import { TeacherFormField } from "../../types";

// Used by onboarding step 1 and by the teacher profile
export const stepOneFields: TeacherFormField[] = [
    {
        name: "firstName",
        id: "teacher-first-name",
        label: "First Name",
        placeholder: "e.g. Sarah",
        type: "text",
        icon: User,
        helperText: "Your legal or preferred given name",
    },
    {
        name: "lastName",
        id: "teacher-last-name",
        label: "Last Name",
        placeholder: "e.g. Jenkins",
        type: "text",
        icon: User,
        helperText: "Your family or surname",
    },
    {
        name: "headline",
        id: "teacher-headline",
        label: "Professional Title",
        placeholder: "e.g. Senior Frontend Developer",
        type: "text",
        icon: Briefcase,
        helperText: "Your headline or current job title shown on course pages",
        isFullRow: true,
    },
    {
        name: "bio",
        id: "teacher-bio",
        label: "Short Bio",
        placeholder:
            "Introduce yourself to prospective students. Share your background, what you love about teaching, and what students will gain from your courses...",
        type: "text",
        helperText: "Provide a brief summary of your expertise (recommended: 2-4 sentences).",
        isMultiline: true,
        isFullRow: true,
    },
];
