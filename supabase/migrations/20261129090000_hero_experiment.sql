-- Private first-party experiment measurements. No customer data, URLs or IPs.
create table public.hero_experiment_events (
  experiment text not null default 'xmas-hero-2026-v1' check (experiment = 'xmas-hero-2026-v1'),
  participant uuid not null,
  variant text not null check (variant in ('A','B')),
  event text not null check (event in ('exposure','hero_click','add_to_cart','checkout')),
  device text not null check (device in ('mobile','desktop')),
  created_at timestamptz not null default now(),
  primary key (experiment, participant, event)
);
alter table public.hero_experiment_events enable row level security;
revoke all on public.hero_experiment_events from anon, authenticated;
grant all on public.hero_experiment_events to service_role;

create function public.record_hero_event(p_participant uuid, p_variant text, p_event text, p_device text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_variant not in ('A','B') or p_event not in ('exposure','hero_click','add_to_cart','checkout') or p_device not in ('mobile','desktop') then
    raise exception 'Invalid experiment event';
  end if;
  if p_event = 'exposure' then
    insert into public.hero_experiment_events(participant,variant,event,device)
    values(p_participant,p_variant,p_event,p_device) on conflict do nothing;
  else
    insert into public.hero_experiment_events(participant,variant,event,device)
    select participant,variant,p_event,device from public.hero_experiment_events
    where participant=p_participant and event='exposure' and variant=p_variant
    on conflict do nothing;
  end if;
end $$;
revoke all on function public.record_hero_event(uuid,text,text,text) from public;
grant execute on function public.record_hero_event(uuid,text,text,text) to anon, authenticated;

comment on table public.hero_experiment_events is 'Consent-only Xmas hero test. A gift box / B Santa. One event per participant and stage; checkout is NOT purchase. Private reporting via owner database access.';
