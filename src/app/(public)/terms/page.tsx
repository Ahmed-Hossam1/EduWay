import { LegalPage } from "@/features/legal/LegalPage";
import { terms } from "@/features/legal/data/terms";

export const metadata = {
    title: "Terms of Service",
    description: "The rules for learning, teaching and buying courses on EduWay.",
};

export default function Terms() {
    return <LegalPage document={terms} />;
}
