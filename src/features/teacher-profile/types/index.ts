import { SavedOnboardingAnswers } from "@/features/auth/onboarding/types";
import { ProfileIdentity } from "@/features/profile/types";

// The teacher's name + photo (profiles) and his saved answers (instructor_profiles + certifications)
export type TeacherFullProfile = ProfileIdentity & SavedOnboardingAnswers;
