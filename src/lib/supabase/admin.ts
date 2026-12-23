import "server-only";
import { createClient } from "@supabase/supabase-js";

/* Supabase Admin Client (secret key)

 RLS does NOT apply to it => it can write anything.
 Use it ONLY on the server, and only after checking the user yourself.

 Used ONLY for what a user must never do himself (these can be called by the server only):
   - Stripe webhook → fulfill_order / fail_order                     (a user can never mark his order as paid)
   - YouTube videos → attach_lesson_video / finish_youtube_video...  (a teacher can never mark his video as ready)
   - YouTube channel connection → the youtube_connections table      (the encrypted token)
 Everything else in the app uses the normal client: the database rules (RLS) protect the data.

 "server-only" => the build fails if a client component imports this file,
 so the secret key can never reach the browser.
*/

export function createSupabaseAdminClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SECRET_KEY!,
        {
            // no user session here: it's the server itself, not a logged-in user
            auth: { persistSession: false, autoRefreshToken: false },
        }
    );
}
