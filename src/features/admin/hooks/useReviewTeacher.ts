import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/axios/getErrorMessage";
import { ReviewValues } from "../schemas/teacherApplicationsSchemas";
import { reviewTeacherService } from "../services/reviewTeacher";

/**
 * The admin's decision about a teacher. On success: a toast, then back to the waiting list.
 *
 *   const { mutate: review, isPending } = useReviewTeacher(teacher.id);
 *   review({ decision: "approve" });
 *   review({ decision: "reject", reason: "Please add a longer bio" });
 */
export const useReviewTeacher = (teacherId: string) => {
    const router = useRouter();

    return useMutation({
        mutationFn: (values: ReviewValues) => reviewTeacherService(teacherId, values),

        onSuccess: ({ message }) => {
            toast.success(message);
            router.push("/admin/applications");
            router.refresh(); // the lists changed → don't show the old ones
        },

        onError: (error) => {
            console.error(error);
            toast.error(getErrorMessage(error, "Couldn't save your decision"));
        },
    });
};
