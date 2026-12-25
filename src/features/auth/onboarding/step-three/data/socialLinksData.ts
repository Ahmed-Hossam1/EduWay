import { Globe } from "lucide-react";
import { IconBrandGithub, IconBrandLinkedin, IconBrandX } from "@tabler/icons-react";
import { TeacherFormField } from "../../types";

// Used by onboarding step 3 and by the teacher profile
export const socialLinksFields: TeacherFormField[] = [
    {
        id: "social-linkedin",
        name: "linkedinUrl",
        type: "url",
        icon: IconBrandLinkedin,
        label: "LinkedIn (Optional)",
        placeholder: "https://linkedin.com/in/username",
        helperText: "Your public LinkedIn profile URL to verify professional experience",
    },
    {
        id: "social-portfolio",
        name: "websiteUrl",
        type: "url",
        icon: Globe,
        label: "Portfolio / Website (Optional)",
        placeholder: "https://yourportfolio.com",
        helperText: "Personal portfolio, blog, or project showcase",
    },
    {
        id: "social-github",
        name: "githubUrl",
        type: "url",
        icon: IconBrandGithub,
        label: "GitHub Profile (Optional)",
        placeholder: "https://github.com/username",
        helperText: "Recommended for software engineering and technical instructors",
    },
    {
        id: "social-twitter",
        name: "twitterUrl",
        type: "url",
        icon: IconBrandX,
        label: "X / Twitter (Optional)",
        placeholder: "https://x.com/username",
        helperText: "Where students can follow your tech updates and thoughts",
    },
];
