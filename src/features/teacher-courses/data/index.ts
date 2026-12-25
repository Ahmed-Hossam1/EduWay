import { LabeledOption } from "@/types";
import { TeacherCoursesSort, TeacherCoursesStatus } from "../schemas/teacherCoursesQuerySchema";

// The status tabs on top of the list
export const teacherCoursesStatusTabs: LabeledOption<TeacherCoursesStatus>[] = [
    { value: "all", label: "All" },
    { value: "published", label: "Published" },
    { value: "draft", label: "Drafts" },
];

export const teacherCoursesSortOptions: LabeledOption<TeacherCoursesSort>[] = [
    { value: "newest", label: "Newest" },
    { value: "students", label: "Most students" },
    { value: "earnings", label: "Top earning" },
];
