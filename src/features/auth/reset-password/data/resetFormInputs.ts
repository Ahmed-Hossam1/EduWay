import { Lock } from "lucide-react";
import { ResetPasswordInput } from "../types";


export const resetPasswordFormInputs: ResetPasswordInput[] = [
    {
        id: "password",
        name: "password",
        type: "password",
        label: "New password",
        placeholder: "New password",
        icon: Lock,
        autoComplete: "new-password",
    },
    {
        id: "confirmPassword",
        type: "password",
        name: "confirmPassword",
        label: "Confirm new password",
        placeholder: "Confirm new password",
        icon: Lock,
        autoComplete: "new-password",
    },
];