# Ahuva recipe-source review — 17 December 2026

**Status:** Research candidate only. Not an approved data-source selection or integration.

## Candidate: Forkue Open Kitchen recipe-card dataset

- Publisher/operator: North 173 Limited.
- Dataset: https://forkue.com/developers/recipe-dataset/
- API reference: https://forkue.com/developers/reference/
- Licence stated by publisher: Creative Commons Attribution 4.0 International (CC BY 4.0). The publisher explicitly permits commercial use, subject to attribution and linking each displayed recipe to its source page.
- Dataset page reports 2,672 recipe cards across 171 cuisines. Its Nigerian cuisine page lists 13 Nigerian dishes, including Nigerian Jollof Rice, Egusi Soup and Efo Riro.
- Recipe cards include ingredient lines and quantities, yield/servings, and a recipe URL. The API does not expose the full method steps; the publisher says methods remain on its own pages/embeds.
- The source is free to access without an API key according to its developer documentation. No request or import has been made for this review.

## Quality limitations

Forkue's own editorial policy says recipes are written and edited with help from AI writing tools. It describes more than 40 automated consistency checks and post-publication audits, but explicitly does not claim every recipe has been cooked in its test kitchen. Therefore:
- Treat its quantities as a published reference variant, not a universal or canonical ratio.
- Do not present its recipes as independently kitchen-tested by Ahuva.
- Do not use its nutrition estimates as clinical or dietetic evidence.
- Do not use its safety/storage advice as Ahuva's safety authority.
- Independently review representative recipes and quantities with a qualified local cook/nutrition reviewer before product use.
- Preserve the original recipe URL, attribution, licence, dataset version/build date and any modifications.
- Do not copy the full method into Ahuva from the website. The dataset/API's CC BY 4.0 grant is described for the recipe-card data; the full method is not exposed in the dataset API.

## Other source reviewed

The African Foodways Data repository states a CC BY 4.0 licence and describes African recipe coverage. Its current public repository file listing did not show a populated recipes directory or a verifiable Nigerian recipe corpus, so it is not presently suitable as a quantity dataset without further inspection and confirmation.

## Recommendation for founder decision

Forkue is a plausible no-cost, commercially reusable source for a narrow ingredient-quantity reference pilot, provided the team:
1. Confirms the current licence and attribution requirements at the time of ingestion.
2. Selects a small Nigerian pilot set (for example jollof rice, egusi and efo riro).
3. Independently reviews ingredient identities, amounts, local substitutions and preparation variants.
4. Excludes the provider's nutrition and food-safety claims from Ahuva's guidance.
5. Keeps each recommendation explicitly tied to the named published version and its source URL.

**No integration has been authorised or performed.** This note does not approve an external data source, a deployment, paid service, database migration or AI provider.
