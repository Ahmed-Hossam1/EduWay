import * as z from "zod";
import { stepOneSchema, stepThreeSchema, stepTwoSchema } from "@/features/auth/onboarding/schemas/onboardingSchema";

// The same rules as the onboarding, without:
//   categoryId → can't be changed from the profile
//   confirmed  → the "my information is accurate" checkbox of the last step
export const teacherProfileSchema = z.object({
    ...stepOneSchema.shape,
    ...stepTwoSchema.omit({ categoryId: true }).shape,
    ...stepThreeSchema.omit({ confirmed: true }).shape,
});

export type TeacherProfileValues = z.infer<typeof teacherProfileSchema>;
