import { Lock, Mail } from "lucide-react";
import { LoginSchemaType } from "../schemas/loginSchema";
import { IconInputConfig } from "@/types";

export const loginInputs: IconInputConfig<keyof LoginSchemaType>[] = [
    {
        name: "email",
        id: "login-email",
        type: "email",
        placeholder: "Email address",
        icon: Mail,
    },
    {
        name: "password",
        id: "login-password",
        type: "password",
        placeholder: "Password",
        icon: Lock,
    },
];
