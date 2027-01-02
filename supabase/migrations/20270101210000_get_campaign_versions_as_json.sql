-- Every version of a user's campaign, newest first, as a single json array. The
-- api gives at most 1,000 rows, so as rows the oldest versions would be lost
-- from a longer history.

-- what a function returns can't be changed by replacing it:
drop function public.get_campaign_versions(text, uuid);

create function public.get_campaign_versions(
  p_campaign_name text,
  p_user_id uuid
) returns json
  language sql security invoker stable
  as $$
  select coalesce(
    json_agg(
      json_build_object(
        'version', c.version,
        'created_at', c.created_at,
        'published', c.published,
        'format_version', c.format_version
      )
      order by c.version desc
    ),
    '[]'::json
  )
  from campaigns c
  where c.name = p_campaign_name
    and c.created_by = p_user_id;
$$;
