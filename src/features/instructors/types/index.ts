import { InstructorProfile, InstructorStats } from "@/features/instructor-details/types";
import { ProfileIdentity } from "@/features/profile/types";
import { instructorsSortValues } from "../schemas/instructorsQuerySchema";

// "students" | "rating" | "courses"
export type InstructorSort = (typeof instructorsSortValues)[number];

// One card on the /instructors page
export type InstructorListItem = ProfileIdentity &
    Pick<InstructorProfile, "headline" | "skills"> & {
        stats: InstructorStats;
    };

export interface GetInstructorsParams {
    q?: string;
    sort?: InstructorSort;
}
