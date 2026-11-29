# Ahuva Global Food Coverage Probe — v0.1

**Purpose:** A research-only seed corpus for testing food identity, regional coverage, preparation-state coverage and nutrient completeness across candidate food-composition datasets.  
**Status:** Draft probe, not a statistically representative global diet sample and not a production catalogue.  
**Rule:** A named food is not considered matched solely because an English label looks similar. Confirm species/variety, edible part, processing, preparation and nutrient basis.

The seed corpus deliberately includes cross-region staples and foods often underrepresented in North American/European datasets. It must be refined against published dietary surveys and regional food-composition references before being used for final acceptance decisions.

## Probe records

| ID | Region tags (non-exclusive) | Food identity to match | Category | States/forms to probe | Identity cautions |
|---|---|---|---|---|---|
| F001 | Global; East Asia; South Asia; Southeast Asia; Africa; Latin America | Rice, white polished, long-grain | Cereal | Dry/raw; boiled; steamed; enriched/fortified | Keep variety and enrichment separate; cooked water uptake changes per-100-g values. |
| F002 | Global; South Asia; Africa; Latin America | Rice, parboiled | Cereal | Dry/raw; boiled | Do not merge with ordinary polished rice. |
| F003 | Global; Americas; Africa; Europe | Maize/corn grain | Cereal | Whole raw/dried; boiled; roasted; ground meal | Distinguish sweet corn from mature field maize and meal/flour. |
| F004 | West/Central Africa; East Africa; South Asia | Sorghum grain | Cereal | Whole dry; boiled porridge; fermented batter/flour | Species/variety and decortication matter. |
| F005 | South Asia; East Africa; West Africa | Pearl millet grain | Cereal | Whole dry; cooked porridge; flour/flatbread | Do not substitute finger millet or foxtail millet. |
| F006 | Horn of Africa; East Africa | Teff grain | Cereal | Whole dry; flour; fermented injera | Injera is a recipe/prepared food, not equivalent to dry teff. |
| F007 | Global; Europe; North America; West Asia | Wheat grain, whole | Cereal | Whole dry; boiled; flour | Separate whole grain from refined flour and bulgur. |
| F008 | Europe; North America; global | Oats, rolled/whole | Cereal | Dry; cooked porridge | Distinguish oat bran, steel-cut, rolled and instant products. |
| F009 | West/Central Africa; South America; Caribbean; Southeast Asia | Cassava root | Root/tuber | Raw; boiled; roasted; fermented/dried products | Cyanogenic processing is safety-critical; gari/flour/fufu are separate processed identities. |
| F010 | Global; Africa; Asia; Americas | Sweet potato | Root/tuber | Raw; boiled; steamed; baked/roasted; fried | Record flesh colour/variety where available. |
| F011 | West/Central Africa; Caribbean; South Asia; Pacific | Yam, Dioscorea spp. | Root/tuber | Raw; boiled; roasted; pounded/prepared | Do not equate Dioscorea yam with sweet potato or taro. |
| F012 | West/Central Africa; Caribbean; Latin America; Southeast Asia | Plantain | Fruit/starchy staple | Green boiled; ripe boiled; roasted; fried; dried flour | Ripeness changes composition; distinguish cooking banana from dessert banana. |
| F013 | Global; Europe; Americas; Asia | Potato | Root/tuber | Raw; boiled; baked; roasted; fried; mashed | Include skin-on/off and cooking medium where known. |
| F014 | South Asia; Middle East; Mediterranean; global | Chickpea | Legume | Dry; soaked; boiled; roasted; canned/drained | Canned drained vs liquid-inclusive values differ. |
| F015 | South Asia; Europe; Middle East; Africa | Lentil | Legume | Dry; boiled; sprouted | Record red/brown/green/black varieties separately where possible. |
| F016 | Latin America; Caribbean; North America | Black turtle bean (Phaseolus vulgaris) | Legume | Dry; boiled; canned/drained | Do not confuse with black gram/urad (Vigna mungo). |
| F017 | West/Central Africa; East Africa; South Asia | Cowpea / black-eyed pea (Vigna unguiculata) | Legume | Dry; boiled; fermented products | Distinguish seed type and fresh green pod/seed. |
| F018 | South Asia; East Asia; global | Soybean | Legume | Dry; boiled; fermented | Tofu, soy milk, tempeh and soy sauce are distinct products. |
| F019 | South Asia; West Africa; East Africa; global | Groundnut/peanut | Nut/seed | Raw; roasted; boiled; peanut paste | Oil extraction and added salt/sugar change identity. |
| F020 | Middle East; East Africa; South Asia; global | Sesame seed | Nut/seed | Raw; roasted; tahini/sesame paste | Seed and paste are distinct; husked/unhulled matters. |
| F021 | Global; Europe; Asia; Africa | Spinach | Vegetable/leafy green | Raw; boiled; steamed; frozen | Fresh, frozen and cooked states must remain distinct. |
| F022 | West/Central Africa; East Africa; South Asia; Caribbean | Amaranth leaves | Vegetable/leafy green | Raw; boiled; steamed; dried leaves | Species and local leaf names need resolution; not grain amaranth. |
| F023 | Global; Europe; Asia; Africa; Americas | Cabbage | Vegetable | Raw; boiled; fermented | Sauerkraut/kimchi are separate fermented products/recipes. |
| F024 | West/Central Africa; South Asia; Middle East; Caribbean | Okra | Vegetable | Raw; boiled; stewed; dried | Fresh pods and dried powder differ. |
| F025 | Global | Tomato | Vegetable/fruit | Raw; cooked; canned; paste | Tomato paste/concentrate is not fresh tomato. |
| F026 | Global | Onion | Vegetable | Raw; sautéed/fried; boiled; dried | Added oil and caramelisation must not be inferred. |
| F027 | East Asia; South Asia; Mediterranean; Latin America | Eggplant/aubergine | Vegetable | Raw; roasted; grilled; fried | Absorbed oil can materially change nutrient density. |
| F028 | Global; South Asia; East Asia; Latin America; Africa | Chili pepper | Vegetable/condiment | Fresh; dried; ground | Species, heat variety and fresh/dried forms differ. |
| F029 | Global; Africa; Asia; Latin America; Caribbean | Banana | Fruit | Raw ripe; green cooking banana; dried | Dessert banana and plantain/cooking banana must not be conflated. |
| F030 | South Asia; Southeast Asia; Africa; Latin America | Mango | Fruit | Raw edible portion; dried | Variety and ripeness matter. |
| F031 | Latin America; Africa; global | Avocado | Fruit | Raw edible portion | Varieties differ substantially in fat content. |
| F032 | Global; Mediterranean; MENA; Americas | Orange/citrus | Fruit | Raw edible portion; juice | Whole fruit and juice are distinct; specify species where possible. |
| F033 | MENA; North Africa; South Asia | Dates | Fruit | Fresh; dried | Fresh dates and dried dates have different water content. |
| F034 | Southeast Asia; Pacific; South Asia; Caribbean | Coconut | Fruit/nut | Fresh flesh; dried/desiccated; coconut milk | Flesh, water, milk and oil are separate food identities. |
| F035 | Global | Chicken, meat only | Meat/poultry | Raw; roasted; boiled; grilled; fried | Cut, skin, bone and cooked yield matter. |
| F036 | Global; Europe; Americas; Africa; Asia | Beef, lean edible portion | Meat | Raw; braised/boiled; grilled/roasted; minced | Cut and visible fat must be specified. |
| F037 | West/Central Africa; East Africa; South Asia; Middle East | Goat meat | Meat | Raw; stewed/braised; roasted | Avoid substituting lamb or mutton. |
| F038 | Global | Hen egg | Egg | Raw; boiled; poached; fried | Whole egg vs white/yolk; frying fat is separate. |
| F039 | Global; Mediterranean; East Asia; West Africa; South Asia | Sardine | Fish/seafood | Raw; grilled; canned in water/oil; drained | Species, canning medium and drained state matter. |
| F040 | Africa; South/Southeast Asia; Latin America | Tilapia | Fish/seafood | Raw; grilled; steamed; fried | Species and aquaculture/wild origin where known. |
| F041 | North Atlantic; Europe; North America; global | Salmon | Fish/seafood | Raw; baked; grilled; smoked | Species and wild/farmed distinction matter. |
| F042 | Global | Cow's milk | Dairy | Whole; semi-skimmed; skimmed; fortified | Fat level and fortification must be explicit. |
| F043 | Global; South Asia; Europe; Middle East | Plain yogurt | Dairy/fermented | Whole-milk; low-fat; strained/Greek | Added sugar/flavouring and straining alter values. |
| F044 | Mediterranean; Europe; global | Olive oil | Oil/fat | Extra virgin; refined | Oil type/grade and serving quantity are separate. |
| F045 | West/Central Africa; Southeast Asia; global | Palm oil | Oil/fat | Red/unrefined; refined | Red palm oil and refined palm oil are not interchangeable. |
| F046 | East Asia; Southeast Asia; global | Soy sauce | Condiment | Regular; reduced-sodium | Fermentation/type and sodium concentration vary. |
| F047 | Southeast Asia; East Asia | Fish sauce | Condiment | Standard; reduced-sodium | Brand and fermentation differences; sodium is key. |
| F048 | Global; West/Central Africa; South Asia; East Asia | Bouillon/stock cube | Condiment | Chicken/beef/vegetable; standard/reduced-sodium | Brand recipes vary; label-derived data must be identified as such. |
| F049 | South Asia; East Asia; Southeast Asia | Fermented soybean paste (miso/doubanjiang family) | Fermented condiment | Different named products separately | Miso, doenjang and doubanjiang are not one interchangeable food. |
| F050 | West Africa; global diaspora | Jollof rice (recipe-defined) | Mixed dish | Recipe-specific prepared dish | Recipe ingredients, oil, stock/bouillon, salt, yield and serving size must be explicit; not a single universal composition. |
| F051 | South Asia; global diaspora | Dal (recipe-defined) | Mixed dish | Recipe-specific cooked dish | Lentil type, water, oil/ghee, salt and tempering ingredients vary. |
| F052 | Horn of Africa; East Africa | Injera (recipe-defined) | Mixed dish/staple | Fermented cooked flatbread | Teff-only and mixed-grain formulations differ. |
| F053 | East Asia | Kimchi (recipe-defined product family) | Fermented dish | Fermented cabbage/vegetable variants | Recipe, fermentation, brine and sodium vary. |
| F054 | Latin America; Caribbean | Black bean stew (recipe-defined) | Mixed dish | Recipe-specific cooked dish | Bean type, added meat/fat/salt and serving liquid matter. |
| F055 | North Africa; Middle East | Couscous, prepared | Mixed staple | Dry semolina; steamed prepared | Dry product and cooked hydrated form must not be conflated. |

## Nutrients to probe for every exact food-state match

- Energy and unit/basis.
- Protein.
- Carbohydrate, preserving source definition (total vs available).
- Total sugars.
- Dietary fibre.
- Total fat and saturated fat.
- Sodium and potassium.

Record secondary nutrients when present. For every value, preserve whether it is analysed, calculated, imputed/borrowed, label-derived, trace/below detection, not analysed, not reported, not applicable or unknown.

## How to use this probe

1. Match each identity against each candidate dataset using original identifiers and synonyms.
2. Mark each match as exact, close-but-not-equivalent, or absent.
3. For each exact identity, assess every listed state separately.
4. Compare nutrient completeness only after identity and state match.
5. Record source, release, method, edible-portion basis, units and missingness.
6. Do not calculate an overall global coverage percentage from this draft corpus. First validate the corpus against regional dietary evidence and add underrepresented foods identified by regional experts.
