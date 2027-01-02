-- the campaign json format each campaign version was saved in: the
-- campaignFormatVersion of the build that saved it, or null for versions saved
-- before formats were recorded
alter table public.campaigns add column format_version integer;

-- ---------------------------------------------------------------------------
-- save_campaign_version: records the format the campaign was saved in
-- ---------------------------------------------------------------------------
-- The 6-arg signature is dropped first: keeping it would make a call that omits
-- p_format_version ambiguous against this overload.
drop function public.save_campaign_version(text, text, uuid, boolean, integer, boolean);

create function public.save_campaign_version(
  p_name text,
  p_data text,
  p_created_by uuid default auth.uid(),
  p_published boolean default false,
  p_base_version integer default null,
  p_force boolean default false,
  p_format_version integer default null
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

  insert into campaigns (name, data, version, created_by, published, format_version)
  values (p_name, p_data, v_new_version, p_created_by, p_published, p_format_version);

  return v_new_version;
end;
$$;

-- ---------------------------------------------------------------------------
-- get_latest_campaign: optionally only versions saved in a given format
-- ---------------------------------------------------------------------------
drop function public.get_latest_campaign(text, uuid, integer);

create function public.get_latest_campaign(
  p_campaign_name text,
  p_user_id uuid default null,
  p_version integer default null,
  p_format_version integer default null
) returns public.campaigns
  language plpgsql security definer
  as $$
declare
  v_campaign campaigns;
  v_user_id uuid;
begin
  -- use the provided user or the current user
  v_user_id := coalesce(p_user_id, auth.uid());

  select * into v_campaign
  from campaigns
  where name = p_campaign_name
    and created_by = v_user_id
    and (p_version is null or version = p_version)
    and (p_format_version is null or format_version = p_format_version)
  order by version desc
  limit 1;

  return v_campaign;
end;
$$;

-- ---------------------------------------------------------------------------
-- get_all_users_latest_campaigns: optionally only versions saved in a given format
-- ---------------------------------------------------------------------------
drop function public.get_all_users_latest_campaigns(boolean);

create function public.get_all_users_latest_campaigns(
  p_published_only boolean default false,
  p_format_version integer default null
) returns json
  language plpgsql security definer
  as $$
declare
  result json;
  v_current_user uuid;
begin
  v_current_user := auth.uid();

  with latest_campaigns as (
    -- the latest version of each campaign per user
    select distinct on (created_by, name)
      name,
      version,
      created_by,
      created_at
    from campaigns
    where (not p_published_only or published = true)
      and (p_format_version is null or format_version = p_format_version)
    order by created_by, name, version desc
  ),
  user_data as (
    select
      u.id as user_id,
      coalesce(ud.username, 'anon') as username,
      json_build_object(
        'user', json_build_object(
          'id', u.id,
          'username', coalesce(ud.username, 'anon'),
          'isCurrentUser', (u.id = v_current_user)
        ),
        'campaigns', coalesce(
          json_object_agg(
            lc.name,
            json_build_object(
              'name', lc.name,
              'version', lc.version,
              'created_at', lc.created_at
            )
            order by lc.name
          ) filter (where lc.name is not null),
          '{}'::json
        )
      ) as user_json
    from auth.users u
    left join user_details ud on u.id = ud."userId"
    inner join latest_campaigns lc on u.id = lc.created_by
    group by u.id, ud.username
  )
  select json_object_agg(
    user_id,
    user_json
    order by
      case when user_id = v_current_user then 0 else 1 end,
      case when username = 'anon' then 2 else 1 end,
      username
  ) into result
  from user_data;

  return result;
end;
$$;
