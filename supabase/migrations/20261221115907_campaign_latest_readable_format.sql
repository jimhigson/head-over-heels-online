-- ---------------------------------------------------------------------------
-- campaign loaders return the latest version a client can read: one at or
-- below the format it passes. Clients that pass no format (v27 and earlier)
-- read format 1, or versions saved before formats were recorded. Editors pass
-- p_any_format, to see every version and refuse ones too new for them.
-- ---------------------------------------------------------------------------

-- ---------------------------------------------------------------------------
-- get_latest_campaign
-- ---------------------------------------------------------------------------
drop function public.get_latest_campaign(text, uuid, integer, integer);

create function public.get_latest_campaign(
  p_campaign_name text,
  p_user_id uuid default null,
  p_version integer default null,
  p_format_version integer default null,
  p_any_format boolean default false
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
    and (
      p_any_format
      or format_version <= p_format_version
      -- clients from before formats were passed read format 1, and older:
      or (p_format_version is null and (format_version is null or format_version <= 1))
    )
  order by version desc
  limit 1;

  return v_campaign;
end;
$$;

-- ---------------------------------------------------------------------------
-- get_all_users_latest_campaigns
-- ---------------------------------------------------------------------------
drop function public.get_all_users_latest_campaigns(boolean, integer);

create function public.get_all_users_latest_campaigns(
  p_published_only boolean default false,
  p_format_version integer default null,
  p_any_format boolean default false
) returns json
  language plpgsql security definer
  as $$
declare
  result json;
  v_current_user uuid;
begin
  v_current_user := auth.uid();

  with latest_campaigns as (
    -- the latest readable version of each campaign per user
    select distinct on (created_by, name)
      name,
      version,
      created_by,
      created_at
    from campaigns
    where (not p_published_only or published = true)
      and (
        p_any_format
        or format_version <= p_format_version
        -- clients from before formats were passed read format 1, and older:
        or (p_format_version is null and (format_version is null or format_version <= 1))
      )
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
