import { z } from "zod";

export const TEACHER_APPLICATIONS_PAGE_SIZE = 10;

// the tabs of /admin/applications (a teacher still in the onboarding didn't send anything → no tab)
export const applicationStatusValues = ["waiting", "approved", "rejected"] as const;
export const DEFAULT_APPLICATION_STATUS = "waiting";

// Validates the search params: ?status=rejected&page=2 (a broken value → the defaults)
export const teacherApplicationsQuerySchema = z.object({
    status: z.enum(applicationStatusValues).default(DEFAULT_APPLICATION_STATUS),
    page: z.coerce.number().int().min(1).default(1),
});

// The reject dialog: the teacher reads this reason on /account/rejected
export const rejectSchema = z.object({
    reason: z
        .string()
        .trim()
        .min(10, "Write at least 10 characters, so the teacher knows what to fix")
        .max(1000, "The reason should be at most 1000 characters long"),
});

// What PATCH /api/admin/applications/:teacherId/review accepts: approve, or reject + a reason
export const reviewSchema = z.discriminatedUnion("decision", [
    z.object({ decision: z.literal("approve") }),
    z.object({ decision: z.literal("reject"), ...rejectSchema.shape }),
]);

export type ApplicationStatus = (typeof applicationStatusValues)[number];
export type TeacherApplicationsQuery = z.infer<typeof teacherApplicationsQuerySchema>;
export type RejectValues = z.infer<typeof rejectSchema>;
export type ReviewValues = z.infer<typeof reviewSchema>;
