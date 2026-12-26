# News items

Use one JSON file per development. A photo of new seats backstage can be news. A confirmed change to the passenger trains belongs in the attraction’s history.

Give each item an immutable `id`, a `date` for the observation or report at the precision the evidence supports (YYYY-MM-DD, YYYY-MM or YYYY), a short `description` and at least one named HTTP(S) source in `sources`. A `title` and a licensed OADB `imageId` are optional.

Set exactly one ID in `subject`, for example `"subject": { "attractionId": "epic-universe-stardust" }`. Other supported subjects are parks, park regions, resorts (`destinationId`), organizations, ride models, shows and events. Only published items with a public subject page appear on the site.
