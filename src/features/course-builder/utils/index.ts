import {
    COURSE_LANGUAGES,
    COURSE_THUMBNAIL_FOLDER,
    LESSON_POSTER_FOLDER,
    LESSON_VIDEO_FORMATS,
    MAX_VIDEO_SIZE,
} from "../constants";
import { EDIT_TABS, EditTab } from "../data/editTabs";
import { CourseDetailsValues } from "../schemas/courseDetailsSchema";
import { CourseForEdit } from "../types";

// "/teacher/courses/abc/edit" + "/pricing"
export const getEditHref = (courseId: string, tab: EditTab = "details") => {
    const path = EDIT_TABS.find((item) => item.tab === tab)?.path ?? "";
    return `/teacher/courses/${courseId}/edit${path}`;
};

/**
 * Get the default values for the form
 * @param course The course to get the default values from
 * @returns The default values for the form
 */
export const getDefaultValues = (course: CourseForEdit): CourseDetailsValues => ({
    title: course.title,
    shortDescription: course.short_description ?? "",
    description: course.description ?? "",
    thumbnailUrl: course.thumbnail_url ?? "",
    language: COURSE_LANGUAGES.find((language) => language === course.language) ?? "English",
    level: course.level,
    learningOutcomes: course.learning_outcomes,
    requirements: course.requirements,
    categoryIds: course.categoryIds,
    tags: course.tags,
    prerequisiteIds: course.prerequisites.map((prerequisite) => prerequisite.id),
});

/**
 * Move one item of a list to another place → a NEW list (the old one doesn't change).
 * Used after a drag in the Curriculum tab.
 *   moveItem(["a", "b", "c"], 0, 2) → ["b", "c", "a"]
 */
export const moveItem = <T,>(list: T[], fromIndex: number, toIndex: number): T[] => {
    const updated = [...list];
    const [movedItem] = updated.splice(fromIndex, 1); // take it out
    updated.splice(toIndex, 0, movedItem); // put it in its new place
    return updated;
};

// The Cloudinary public_id of a lesson poster: one fixed name per lesson too
//   getLessonPosterPublicId("abc") → "eduway/lesson-posters/abc"
export const getLessonPosterPublicId = (lessonId: string) => `${LESSON_POSTER_FOLDER}/${lessonId}`;

// The Cloudinary public_id of a NEW course image (a new name every upload, see COURSE_THUMBNAIL_FOLDER)
//   getCourseThumbnailPublicId("abc") → "eduway/course-thumbnails/abc-1793468535123"
export const getCourseThumbnailPublicId = (courseId: string) => `${COURSE_THUMBNAIL_FOLDER}/${courseId}-${Date.now()}`;

// A quick check of a picked video before the upload (the server checks it again) → the problem, or null
//   getVideoFileError(file) → "The video must be 2 GB or less" | null
export const getVideoFileError = (file: File) => {
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!LESSON_VIDEO_FORMATS.includes(extension)) {
        return `Please select a supported video format: ${LESSON_VIDEO_FORMATS.join(", ").toUpperCase()}`;
    }
    if (file.size > MAX_VIDEO_SIZE) {
        return `The video must be ${MAX_VIDEO_SIZE / 1_000_000_000} GB or less`;
    }
    return null;
};
