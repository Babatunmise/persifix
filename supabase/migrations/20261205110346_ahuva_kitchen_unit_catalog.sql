INSERT INTO public.ahuva_unit_definitions
  (unit_code,unit_name,dimension,system,to_base_factor,base_unit_code,ambiguity_note)
VALUES
  ('g','gram','mass','metric',1,'g',NULL),
  ('kg','kilogram','mass','metric',1000,'g',NULL),
  ('mg','milligram','mass','metric',0.001,'g',NULL),
  ('ml','millilitre','volume','metric',1,'ml',NULL),
  ('l','litre','volume','metric',1000,'ml',NULL),
  ('tsp_us','US teaspoon','volume','us_customary',4.92892,'ml','US customary teaspoon; not a universal spoon size'),
  ('tbsp_us','US tablespoon','volume','us_customary',14.7868,'ml','US customary tablespoon; not a universal spoon size'),
  ('cup_us','US cup','volume','us_customary',236.588,'ml','US customary cup; not a universal cup size'),
  ('each','each','count','nonstandard',NULL,'each',NULL),
  ('piece','piece','count','nonstandard',NULL,'piece','Piece size varies by food')
ON CONFLICT (unit_code) DO NOTHING;

INSERT INTO public.ahuva_unit_aliases (unit_code,alias,locale)
VALUES
  ('g','gram',NULL),('g','grams',NULL),('g','g',NULL),
  ('kg','kilogram',NULL),('kg','kilograms',NULL),
  ('mg','milligram',NULL),('mg','milligrams',NULL),
  ('ml','millilitre',NULL),('ml','milliliter',NULL),
  ('l','litre',NULL),('l','liter',NULL),
  ('tsp_us','teaspoon','en-US'),('tbsp_us','tablespoon','en-US'),
  ('cup_us','cup','en-US'),('each','each',NULL),('piece','piece',NULL)
ON CONFLICT DO NOTHING;

INSERT INTO public.ahuva_unit_conversions (from_unit,to_unit,factor,conversion_basis,source_or_standard)
VALUES
  ('kg','g',1000,'mass','SI metric prefix'),
  ('g','kg',0.001,'mass','SI metric prefix'),
  ('mg','g',0.001,'mass','SI metric prefix'),
  ('l','ml',1000,'volume','SI metric prefix'),
  ('ml','l',0.001,'volume','SI metric prefix'),
  ('tsp_us','ml',4.92892,'volume','US customary teaspoon definition'),
  ('tbsp_us','ml',14.7868,'volume','US customary tablespoon definition'),
  ('cup_us','ml',236.588,'volume','US customary cup definition')
ON CONFLICT (from_unit,to_unit) DO NOTHING;
