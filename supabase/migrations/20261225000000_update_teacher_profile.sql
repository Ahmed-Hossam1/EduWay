-- =====================================================================
-- update_teacher_profile(data) → the "Save profile" button of /teacher/profile
-- Saves: name + photo (profiles), the teacher details (instructor_profiles), the certifications.
-- All or nothing (one transaction): an error in one part saves nothing.
--
-- data = the profile form (already checked by zod in the API):
--   { firstName, lastName, avatarUrl, headline, bio, experienceLevel, skills[], teachingLanguages[],
--     university, company, linkedinUrl, websiteUrl, githubUrl, twitterUrl,
--     certifications: [{ name, issuer, year }] }
-- → the OLD photo link (the API deletes the old file when the photo changed)
-- Error: NOT_APPROVED_TEACHER
--
-- It only adds a function: no table and no saved data is changed. Safe to run again.
-- =====================================================================
create or replace function public.update_teacher_profile(p_data jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_role text;
  v_status text;
  v_old_avatar text;
begin
  -- "for update" → two saves at the same time wait for each other
  select role, status, avatar_url into v_role, v_status, v_old_avatar
  from public.profiles
  where id = v_user
  for update;

  if v_role is distinct from 'teacher' or v_status is distinct from 'approved' then
    raise exception 'NOT_APPROVED_TEACHER';
  end if;

  -- 1- name + photo (the role and the status are never touched here)
  update public.profiles
  set first_name = p_data ->> 'firstName',
      last_name = p_data ->> 'lastName',
      avatar_url = nullif(p_data ->> 'avatarUrl', ''),
      updated_at = now()
  where id = v_user;

  -- 2- the teacher details (category_id is not in this form → it keeps its value)
  insert into public.instructor_profiles (
    profile_id, headline, bio, experience_level, skills, teaching_languages,
    university, company, linkedin_url, website_url, github_url, twitter_url
  )
  values (
    v_user,
    p_data ->> 'headline',
    p_data ->> 'bio',
    (p_data ->> 'experienceLevel')::public.instructor_experience,
    array(select jsonb_array_elements_text(p_data -> 'skills')),
    array(select jsonb_array_elements_text(p_data -> 'teachingLanguages')),
    nullif(p_data ->> 'university', ''),
    nullif(p_data ->> 'company', ''),
    nullif(p_data ->> 'linkedinUrl', ''),
    nullif(p_data ->> 'websiteUrl', ''),
    nullif(p_data ->> 'githubUrl', ''),
    nullif(p_data ->> 'twitterUrl', '')
  )
  on conflict (profile_id) do update set
    headline = excluded.headline,
    bio = excluded.bio,
    experience_level = excluded.experience_level,
    skills = excluded.skills,
    teaching_languages = excluded.teaching_languages,
    university = excluded.university,
    company = excluded.company,
    linkedin_url = excluded.linkedin_url,
    website_url = excluded.website_url,
    github_url = excluded.github_url,
    twitter_url = excluded.twitter_url,
    updated_at = now();

  -- 3- the certifications: the new list replaces the old one
  delete from public.instructor_certifications where profile_id = v_user;

  insert into public.instructor_certifications (profile_id, name, issuer, year)
  select v_user,
         cert ->> 'name',
         nullif(cert ->> 'issuer', ''),
         nullif(cert ->> 'year', '')::integer        -- "2024" → 2024, "" → null
  from jsonb_array_elements(coalesce(p_data -> 'certifications', '[]'::jsonb)) as cert;

  return v_old_avatar;
end;
$$;

revoke execute on function public.update_teacher_profile(jsonb) from public, anon;
grant execute on function public.update_teacher_profile(jsonb) to authenticated;
