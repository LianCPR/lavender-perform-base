-- Profile fields for the account surface: public identity, a short bio and
-- profile visibility. Audio and listening data are not affected.

alter table public.profiles
  add column if not exists username text,
  add column if not exists bio text,
  add column if not exists visibility text not null default 'private';

do $$ begin
  alter table public.profiles
    add constraint profiles_username_format
    check (
      username is null
      or (char_length(username) between 3 and 30 and username ~ '^[a-z0-9_.]+$')
    );
exception when duplicate_object then null; end $$;

do $$ begin
  alter table public.profiles
    add constraint profiles_bio_length
    check (bio is null or char_length(bio) <= 280);
exception when duplicate_object then null; end $$;

do $$ begin
  alter table public.profiles
    add constraint profiles_visibility_values
    check (visibility in ('private', 'followers', 'public'));
exception when duplicate_object then null; end $$;

-- Usernames are compared case-insensitively.
create unique index if not exists profiles_username_unique
  on public.profiles (lower(username))
  where username is not null;
