import { IconInputConfig } from "@/types";
import { ResetPasswordSchemaType } from "../schemas/resetPasswordSchema";

// One input of the reset password form = the app input with an icon + autoComplete
export type ResetPasswordInput = IconInputConfig<keyof ResetPasswordSchemaType> & {
    autoComplete: string;
};
