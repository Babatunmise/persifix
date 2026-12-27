-- Add explicit metric household-volume units for food-specific portion records.
-- These units describe volume only. They do not imply a generic volume-to-mass
-- conversion; mass must still come from a verified food-specific portion row.

insert into public.ahuva_unit_definitions (
  unit_code,
  unit_name,
  dimension,
  system,
  to_base_factor,
  base_unit_code,
  ambiguity_note
)
values
  (
    'cup_metric',
    'Metric cup (250 mL)',
    'volume',
    'metric',
    250,
    'ml',
    '250 mL metric household cup; confirm that this matches the measure used.'
  ),
  (
    'tbsp_metric',
    'Metric tablespoon (15 mL)',
    'volume',
    'metric',
    15,
    'ml',
    '15 mL metric tablespoon; confirm that this matches the measure used.'
  ),
  (
    'tsp_metric',
    'Metric teaspoon (5 mL)',
    'volume',
    'metric',
    5,
    'ml',
    '5 mL metric teaspoon; confirm that this matches the measure used.'
  )
on conflict (unit_code) do nothing;
