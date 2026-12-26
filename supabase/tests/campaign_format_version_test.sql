-- Behavioural tests for p_format_version and p_any_format, of get_latest_campaign and
-- get_all_users_latest_campaigns: a client is given the latest version saved in exactly
-- the format it passes.
begin;
select plan(9);

-- get_all_users_latest_campaigns returns every user, so isolate from any existing rows;
-- rolled back with the txn. campaigns first to satisfy the created_by foreign key.
delete from campaigns;
delete from user_details;
delete from auth.users;

-- The repeated letter names the user: aaaa… = alice.
insert into auth.users (id) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa');
select set_config('request.jwt.claims', '{"sub":"aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"}', true);

-- 'Alice rooms': saved in each format in turn, then backported to format 2
select save_campaign_version('Alice rooms', 'v1data', p_published => true);
select save_campaign_version('Alice rooms', 'v2data', p_published => true, p_format_version => 2);
select save_campaign_version('Alice rooms', 'v3data', p_published => true, p_format_version => 3);
select save_campaign_version('Alice rooms', 'v4data', p_published => true, p_format_version => 2);
-- 'Alice old rooms': never saved in format 3
select save_campaign_version('Alice old rooms', '{}', p_published => true, p_format_version => 2);

-- get_latest_campaign
select is(
  (get_latest_campaign('Alice rooms', p_format_version => 3)).version,
  3,
  'a version backported later to an older format is not served to a newer client'
);
select is(
  (get_latest_campaign('Alice rooms', p_format_version => 2)).version,
  4,
  'the backport is served to clients of its format, as the latest'
);
select is(
  (get_latest_campaign('Alice old rooms', p_format_version => 3)).id,
  null::integer,
  'a campaign with no version in the client''s format returns a null record'
);
select is(
  (get_latest_campaign('Alice rooms')).version,
  1,
  'a client passing no format is served a version saved before formats were recorded'
);
select is(
  (get_latest_campaign('Alice rooms', p_format_version => 3, p_any_format => true)).version,
  4,
  'any format: the latest version, whatever its format'
);

-- get_all_users_latest_campaigns
select is(
  (get_all_users_latest_campaigns(true, 3) -> 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa' -> 'campaigns' -> 'Alice rooms' ->> 'version')::int,
  3,
  'the list gives the latest version in the client''s format, not a later backport'
);
select ok(
  (get_all_users_latest_campaigns(true, 3) -> 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa' -> 'campaigns' -> 'Alice old rooms') is null,
  'the list leaves out a campaign with no version in the client''s format'
);
select is(
  (get_all_users_latest_campaigns(true) -> 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa' -> 'campaigns' -> 'Alice rooms' ->> 'version')::int,
  1,
  'the list gives a client passing no format a version from before formats were recorded'
);
select is(
  (get_all_users_latest_campaigns(true, 3, true) -> 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa' -> 'campaigns' -> 'Alice rooms' ->> 'version')::int,
  4,
  'any format: the list gives the latest version, whatever its format'
);

select * from finish();
rollback;
