"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { rejectSchema, RejectValues } from "../schemas/teacherApplicationsSchemas";

type RejectTeacherDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    teacherName: string;
    onReject: (values: RejectValues) => void;
    isPending: boolean;
};

// Reject = a reason is required: the teacher reads it, fixes his profile and applies again
export function RejectTeacherDialog({
    open,
    onOpenChange,
    teacherName,
    onReject,
    isPending,
}: RejectTeacherDialogProps) {
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<RejectValues>({ resolver: zodResolver(rejectSchema), defaultValues: { reason: "" } });

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <form onSubmit={handleSubmit(onReject)} className="space-y-4" noValidate>
                    <DialogHeader>
                        <DialogTitle>Reject {teacherName}?</DialogTitle>
                        <DialogDescription>
                            The teacher will read this reason, and can fix the profile and apply again.
                        </DialogDescription>
                    </DialogHeader>

                    <Textarea
                        id="reject-reason"
                        label="Reason"
                        placeholder="e.g. Please write a longer bio and add your work experience."
                        errorText={errors.reason?.message}
                        {...register("reason")}
                    />

                    <DialogFooter>
                        <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="destructive" isLoading={isPending}>
                            Reject
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
