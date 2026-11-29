-- Owner-only query in Lovable Cloud SQL. No public read grants.
-- Segment by first exposure device. Do not compare raw orders without denominators.
select variant, device,
 count(*) filter (where event='exposure') as measured_visitors,
 count(*) filter (where event='hero_click') as hero_click_visitors,
 count(*) filter (where event='add_to_cart') as add_to_cart_visitors,
 count(*) filter (where event='checkout') as checkout_visitors,
 round(100.0 * count(*) filter(where event='checkout') / nullif(count(*) filter(where event='exposure'),0),2) as checkout_rate_percent
from public.hero_experiment_events
where experiment='xmas-hero-2026-v1'
group by variant,device order by variant,device;
-- Purchases/revenue: Shopify order custom attributes foquz_experiment,
-- foquz_hero_variant, foquz_hero_participant. Count distinct paid, non-test orders
-- and distinct converting participants; account for refunds/cancellations.
-- No frontend event or return visit is treated as a completed order.
