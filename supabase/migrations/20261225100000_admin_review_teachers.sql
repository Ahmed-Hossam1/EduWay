-- =====================================================================
-- The admin reviews the teachers (/admin/applications)
--
--   is_admin()                                         → is the logged-in user an admin?
--   get_teacher_applications(status, page, page_size)  → one page of the list + how many in each tab
--   get_teacher_application(teacher_id)                → everything about one teacher
--   review_teacher_application(teacher_id, decision, reason) → approve / reject
--
-- profiles.status decides what a teacher can open: waiting → approved / rejected.
-- instructor_applications keeps the history (one row for every time he applied).
--
-- The only table change: profiles.role can also be 'admin' (part 0). No saved data is changed. Safe to run again.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 0- profiles.role: 'admin' is allowed too (the old check knows only student and teacher)
--    We look for the check on the role column by itself, because we don't know its name.
-- ---------------------------------------------------------------------
do $$
declare
  v_check record;
begin
  for v_check in
    select c.conname
    from pg_catalog.pg_constraint c
    join pg_catalog.pg_attribute a on a.attrelid = c.conrelid and a.attname = 'role'
    where c.conrelid = 'public.profiles'::regclass
      and c.contype = 'c'
      and c.conkey = array[a.attnum]   -- a check on the role column only
  loop
    execute format('alter table public.profiles drop constraint %I', v_check.conname);
  end loop;

  alter table public.profiles
    add constraint profiles_role_check check (role in ('student', 'teacher', 'admin'));
end;
$$;


-- ---------------------------------------------------------------------
-- 1- is_admin()
-- ---------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'
  );
$$;


-- ---------------------------------------------------------------------
-- 2- get_teacher_applications('waiting', 1, 10)
--    → { teachers: [...], totalCount, counts: { waiting, approved, rejected } }
--    waiting = the oldest first (he waited the most), the others = the last reviewed first
--    Error: NOT_ADMIN
-- ---------------------------------------------------------------------
create or replace function public.get_teacher_applications(
  p_status text default 'waiting',
  p_page integer default 1,
  p_page_size integer default 10
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_size integer := least(greatest(p_page_size, 1), 50);
  v_teachers jsonb;
  v_counts jsonb;
begin
  if not public.is_admin() then
    raise exception 'NOT_ADMIN';
  end if;

  select jsonb_build_object(
    'waiting', count(*) filter (where status = 'waiting'),
    'approved', count(*) filter (where status = 'approved'),
    'rejected', count(*) filter (where status = 'rejected')
  )
  into v_counts
  from public.profiles
  where role = 'teacher';

  select coalesce(jsonb_agg(to_jsonb(t) - 'sort_date' order by
           case when p_status = 'waiting' then t.sort_date end asc,
           case when p_status <> 'waiting' then t.sort_date end desc,
           t.id), '[]'::jsonb)
  into v_teachers
  from (
    select p.id, p.first_name, p.last_name, p.avatar_url,
           ip.headline,
           c.name as "categoryName",
           a.submitted_at as "submittedAt",
           a.reviewed_at as "reviewedAt",
           case when p_status = 'waiting'
                then coalesce(a.submitted_at, p.updated_at)
                else coalesce(a.reviewed_at, p.updated_at)
           end as sort_date
    from public.profiles p
    left join public.instructor_profiles ip on ip.profile_id = p.id
    left join public.categories c on c.id = ip.category_id
    -- his LAST application
    left join lateral (
      select submitted_at, reviewed_at
      from public.instructor_applications
      where profile_id = p.id
      order by submitted_at desc
      limit 1
    ) a on true
    where p.role = 'teacher' and p.status = p_status
    order by
      case when p_status = 'waiting' then coalesce(a.submitted_at, p.updated_at) end asc,
      case when p_status <> 'waiting' then coalesce(a.reviewed_at, p.updated_at) end desc,
      p.id
    limit v_size
    offset (greatest(p_page, 1) - 1) * v_size
  ) t;

  return jsonb_build_object(
    'teachers', v_teachers,
    'totalCount', coalesce((v_counts ->> p_status)::integer, 0),
    'counts', v_counts
  );
end;
$$;


-- ---------------------------------------------------------------------
-- 3- get_teacher_application(teacher_id)
--    → his name, email, details, certifications and every time he applied (the newest first)
--    → null when he is not a teacher who sent the onboarding
--    Error: NOT_ADMIN
-- ---------------------------------------------------------------------
create or replace function public.get_teacher_application(p_teacher_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'NOT_ADMIN';
  end if;

  return (
    select jsonb_build_object(
      'id', p.id,
      'first_name', p.first_name,
      'last_name', p.last_name,
      'avatar_url', p.avatar_url,
      'status', p.status,
      'email', (select u.email from auth.users u where u.id = p.id),
      'categoryName', (select c.name from public.categories c where c.id = ip.category_id),
      'profile', case when ip.profile_id is null then null else jsonb_build_object(
        'headline', ip.headline,
        'bio', ip.bio,
        'category_id', ip.category_id,
        'experience_level', ip.experience_level,
        'skills', ip.skills,
        'teaching_languages', ip.teaching_languages,
        'university', ip.university,
        'company', ip.company,
        'linkedin_url', ip.linkedin_url,
        'website_url', ip.website_url,
        'github_url', ip.github_url,
        'twitter_url', ip.twitter_url,
        'certifications', coalesce((
          select jsonb_agg(jsonb_build_object('id', ic.id, 'name', ic.name, 'issuer', ic.issuer, 'year', ic.year)
                           order by ic.year desc nulls last, ic.name)
          from public.instructor_certifications ic
          where ic.profile_id = p.id
        ), '[]'::jsonb)
      ) end,
      'applications', coalesce((
        select jsonb_agg(jsonb_build_object(
                 'status', a.status,
                 'reason', a.reason,
                 'submitted_at', a.submitted_at,
                 'reviewed_at', a.reviewed_at
               ) order by a.submitted_at desc)
        from public.instructor_applications a
        where a.profile_id = p.id
      ), '[]'::jsonb)
    )
    from public.profiles p
    left join public.instructor_profiles ip on ip.profile_id = p.id
    where p.id = p_teacher_id
      and p.role = 'teacher'
      and p.status in ('waiting', 'approved', 'rejected')
  );
end;
$$;


-- ---------------------------------------------------------------------
-- 4- review_teacher_application(teacher_id, 'approve' | 'reject', reason)
--    All or nothing: the application + the teacher's status + a notification for him.
--    Errors: NOT_ADMIN | INVALID_DECISION | REASON_REQUIRED (reject) | NOT_WAITING (already reviewed)
-- ---------------------------------------------------------------------
create or replace function public.review_teacher_application(
  p_teacher_id uuid,
  p_decision text,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin uuid := (select auth.uid());
  v_reason text := nullif(trim(p_reason), '');
  v_new_status text;
  v_application uuid;
  v_teacher_status text;
begin
  if not public.is_admin() then
    raise exception 'NOT_ADMIN';
  end if;

  v_new_status := case p_decision when 'approve' then 'approved' when 'reject' then 'rejected' end;
  if v_new_status is null then
    raise exception 'INVALID_DECISION';
  end if;

  if v_new_status = 'rejected' and v_reason is null then
    raise exception 'REASON_REQUIRED';
  end if;

  -- "for update" → two admins at the same time: the second one waits, then gets NOT_WAITING
  select status into v_teacher_status
  from public.profiles
  where id = p_teacher_id and role = 'teacher'
  for update;

  if v_teacher_status is distinct from 'waiting' then
    raise exception 'NOT_WAITING';
  end if;

  -- 1- his last application
  select id into v_application
  from public.instructor_applications
  where profile_id = p_teacher_id
  order by submitted_at desc
  limit 1;

  if v_application is null then
    -- a waiting teacher always has one, this is only for old accounts
    insert into public.instructor_applications (profile_id, status, reason, reviewed_by, reviewed_at)
    values (p_teacher_id, v_new_status, case when v_new_status = 'rejected' then v_reason end, v_admin, now());
  else
    update public.instructor_applications
    set status = v_new_status,
        reason = case when v_new_status = 'rejected' then v_reason end,
        reviewed_by = v_admin,
        reviewed_at = now()
    where id = v_application;
  end if;

  -- 2- the teacher
  update public.profiles
  set status = v_new_status, updated_at = now()
  where id = p_teacher_id;

  -- 3- tell him
  insert into public.notifications (user_id, actor_id, type, title, link)
  values (
    p_teacher_id,
    v_admin,
    'application_' || v_new_status,
    case v_new_status
      when 'approved' then 'Your teacher profile is approved. You can create your first course now'
      else 'Your teacher profile needs some changes. Read the reason and apply again'
    end,
    case v_new_status when 'approved' then '/teacher/dashboard' else '/account/rejected' end
  );
end;
$$;


-- ---------------------------------------------------------------------
-- Who can call them: logged-in users only (each function checks the admin by itself)
-- ---------------------------------------------------------------------
revoke execute on function public.is_admin() from public, anon;
revoke execute on function public.get_teacher_applications(text, integer, integer) from public, anon;
revoke execute on function public.get_teacher_application(uuid) from public, anon;
revoke execute on function public.review_teacher_application(uuid, text, text) from public, anon;

grant execute on function public.is_admin() to authenticated;
grant execute on function public.get_teacher_applications(text, integer, integer) to authenticated;
grant execute on function public.get_teacher_application(uuid) to authenticated;
grant execute on function public.review_teacher_application(uuid, text, text) to authenticated;
