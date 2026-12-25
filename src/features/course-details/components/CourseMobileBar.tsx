import { CourseMobileAction } from "./CourseMobileAction";
import { formatPrice } from "@/features/courses/utils/format";
import { CoursePurchaseInfo } from "@/features/enrollments/types";

type CourseMobileBarProps = CoursePurchaseInfo & {
    currency: string;
};

// Small screens: price + Enroll always visible at the bottom
export function CourseMobileBar({ courseId, courseSlug, price, currency, instructorId }: CourseMobileBarProps) {
    return (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-4 py-3 backdrop-blur-md lg:hidden">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
                <p className="text-xl font-black text-foreground">{formatPrice(price, currency)}</p>
                <CourseMobileAction courseId={courseId} courseSlug={courseSlug} price={price} instructorId={instructorId} />
            </div>
        </div>
    );
}
