"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { useReviewTeacher } from "../hooks/useReviewTeacher";
import { RejectTeacherDialog } from "./RejectTeacherDialog";

type ReviewActionsProps = {
    teacherId: string;
    teacherName: string;
};

// The 2 buttons of a waiting teacher. Each one asks first (the decision sends him a notification)
export function ReviewActions({ teacherId, teacherName }: ReviewActionsProps) {
    const [openDialog, setOpenDialog] = useState<"approve" | "reject" | null>(null);
    const { mutate: review, isPending } = useReviewTeacher(teacherId);

    const closeDialog = () => setOpenDialog(null);

    return (
        <div className="flex gap-2">
            <Button variant="outline" onClick={() => setOpenDialog("reject")}>
                <X />
                Reject
            </Button>
            <Button onClick={() => setOpenDialog("approve")}>
                <Check />
                Approve
            </Button>

            <ConfirmDialog
                open={openDialog === "approve"}
                onOpenChange={closeDialog}
                title={`Approve ${teacherName}?`}
                description="The profile becomes public, and the teacher can create and publish courses."
                confirmLabel="Approve"
                onConfirm={() => review({ decision: "approve" })}
                isPending={isPending}
            />

            <RejectTeacherDialog
                open={openDialog === "reject"}
                onOpenChange={closeDialog}
                teacherName={teacherName}
                onReject={({ reason }) => review({ decision: "reject", reason })}
                isPending={isPending}
            />
        </div>
    );
}
