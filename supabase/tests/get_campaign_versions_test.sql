-- Behavioural tests for get_campaign_versions(p_campaign_name, p_user_id): the
-- editor's list of a campaign's history, as a json array.
begin;
select plan(4);

insert into auth.users (id) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),  -- alice
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');  -- bob

insert into campaigns (created_by, name, version, data, published, format_version, created_at) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'castle', 2, '{}', true, 3, '2026-02-02T00:00:00Z'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'castle', 1, '{}', false, null, '2026-01-01T00:00:00Z'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'castle', 3, '{}', false, 4, '2026-03-03T00:00:00Z'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'dungeon', 1, '{}', true, 4, '2026-04-04T00:00:00Z'),
  -- bob has a campaign of the same name:
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'castle', 9, '{}', true, 4, '2026-05-05T00:00:00Z');

select results_eq(
  $$ select * from json_to_recordset(
      get_campaign_versions('castle', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa')
    ) as v(version integer, created_at timestamptz, published boolean, format_version integer) $$,
  $$ values
    (3, '2026-03-03T00:00:00Z'::timestamptz, false, 4),
    (2, '2026-02-02T00:00:00Z'::timestamptz, true, 3),
    (1, '2026-01-01T00:00:00Z'::timestamptz, false, null::integer) $$,
  'gives every version of that campaign of that user, in any format, newest first'
);

select is(
  get_campaign_versions('no such campaign', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa')::jsonb,
  '[]'::jsonb,
  'gives an empty list for a campaign the user does not have'
);

select is(
  get_campaign_versions('castle', 'cccccccc-cccc-cccc-cccc-cccccccccccc')::jsonb,
  '[]'::jsonb,
  'gives an empty list for an unknown user'
);

set local role anon;
select results_eq(
  $$ select version from json_to_recordset(
      get_campaign_versions('castle', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa')
    ) as v(version integer) $$,
  $$ values (3), (2), (1) $$,
  'somebody not logged in can see the versions, unpublished ones included'
);
reset role;

select * from finish();
rollback;
