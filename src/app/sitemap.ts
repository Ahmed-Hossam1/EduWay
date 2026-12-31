import type { MetadataRoute } from "next";
import { APP_URL } from "@/constants/api";
import { getPublishedCourseLinks } from "@/features/courses/server/getPublishedCourseLinks";
import { getInstructors } from "@/features/instructors/server/getInstructors";

// The public pages that are always there. A new public page = one more line here
const STATIC_PATHS = ["", "/courses", "/categories", "/instructors", "/about", "/contact", "/faqs", "/terms", "/privacy"];

// GET /sitemap.xml → the list of our public pages, so Google finds them (new courses are added by themselves)
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [courses, instructors] = await Promise.all([getPublishedCourseLinks(), getInstructors({})]);

    return [
        ...STATIC_PATHS.map((path) => ({ url: `${APP_URL}${path}` })),
        ...courses.map((course) => ({ url: `${APP_URL}/courses/${course.slug}`, lastModified: course.updated_at })),
        ...instructors.map((instructor) => ({ url: `${APP_URL}/instructors/${instructor.id}` })),
    ];
}
