import { LabeledOption } from "@/types";
import { ApplicationStatus } from "../schemas/teacherApplicationsSchemas";

export const applicationStatusTabs: LabeledOption<ApplicationStatus>[] = [
    { value: "waiting", label: "Waiting" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
];
