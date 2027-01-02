-- Every version of a user's campaign, newest first, without the campaigns
-- themselves. Used by the editor to show a campaign's history. Anyone can read
-- campaigns, so unlike the other loaders this needs no more rights than its
-- caller has.
create function public.get_campaign_versions(
  p_campaign_name text,
  p_user_id uuid
) returns table (
  version integer,
  created_at timestamp with time zone,
  published boolean,
  format_version integer
)
  language sql security invoker stable
  as $$
  select c.version, c.created_at, c.published, c.format_version
  from campaigns c
  where c.name = p_campaign_name
    and c.created_by = p_user_id
  order by c.version desc;
$$;
