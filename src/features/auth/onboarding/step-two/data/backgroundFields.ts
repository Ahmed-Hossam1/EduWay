import { Building2, GraduationCap } from "lucide-react";
import { TeacherFormField } from "../../types";

// Used by onboarding step 2 and by the teacher profile
export const backgroundFields: TeacherFormField[] = [
    {
        name: "university",
        id: "teacher-university",
        label: "University (Optional)",
        placeholder: "e.g. Cairo University, Harvard University",
        type: "text",
        icon: GraduationCap,
        helperText: "The university or academy you studied at",
    },
    {
        name: "company",
        id: "teacher-company",
        label: "Company (Optional)",
        placeholder: "e.g. Google, Vodafone, or Freelance",
        type: "text",
        icon: Building2,
        helperText: "Your current or last company — shows your real-world industry background",
    },
];
