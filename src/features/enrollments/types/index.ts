import { CourseCard } from "@/features/courses/types";

// Same values as the Postgres enum enrollment_status
export type EnrollmentStatus = "active" | "completed" | "refunded";

// The course + its teacher, as props of the buy buttons (price card, mobile bar)
export type CoursePurchaseInfo = {
    courseId: string;
    courseSlug: string; // "Go to course" → /learn/<slug>
    price: number;
    instructorId: string; // to know if the user is the teacher of this course
};

// One course on the "My courses" page
export interface EnrolledCourse {
    course: CourseCard;
    status: EnrollmentStatus;
    enrolledAt: string;
    completedLessons: number;
    progressPercent: number; // 0 → 100
}
