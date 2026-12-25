import { LegalPage } from "@/features/legal/LegalPage";
import { privacy } from "@/features/legal/data/privacy";

export const metadata = {
    title: "Privacy Policy",
    description: "What EduWay knows about you, why, and who else receives it.",
};

export default function Privacy() {
    return <LegalPage document={privacy} />;
}
