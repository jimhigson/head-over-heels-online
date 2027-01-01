-- save_campaign_version saves only as the signed-in user: p_created_by
-- defaults to them, and any other value is refused
create or replace function public.save_campaign_version(
  p_name text,
  p_data text,
  p_created_by uuid default auth.uid(),
  p_published boolean default false,
  p_base_version integer default null,
  p_force boolean default false
) returns integer
  language plpgsql security definer
  as $$
declare
  v_latest_version int;
  v_new_version int;
begin
  if p_created_by is distinct from auth.uid() then
    raise exception 'not_owner: campaigns can only be saved as the signed-in user'
      using errcode = '42501';
  end if;

  -- current latest version for this (user, campaign); 0 when none exist yet
  select coalesce(max(version), 0)
  into v_latest_version
  from campaigns
  where name = p_name and created_by = p_created_by;

  -- force-with-lease: unless forced, a supplied base_version must still be the latest
  if not p_force and p_base_version is not null and p_base_version <> v_latest_version then
    raise exception 'stale_base_version: expected latest %, found %', p_base_version, v_latest_version
      using errcode = 'P0001';
  end if;

  v_new_version := v_latest_version + 1;

  insert into campaigns (name, data, version, created_by, published)
  values (p_name, p_data, v_new_version, p_created_by, p_published);

  return v_new_version;
end;
$$;
