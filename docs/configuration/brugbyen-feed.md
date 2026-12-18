# BrugByen Feed

The BrugByenFeedType reads upcoming events from BrugByen (`https://brugbyen.kk.dk`), or from any
culture house's own site with the same API, and delivers them as events to the KK Event and KK
Event-liste templates.

## Secrets

The feed source needs no login or key. It has two values:

* `host`: the site to call, with scheme and without trailing slash. Default `https://brugbyen.kk.dk`.
* `api_path`: the path that lists events. Default `/api/event`.

## Environment variables

```dotenv
BRUGBYEN_CACHE_EXPIRE_SECONDS=900
KK_EVENT_ENABLED=true
```

* `BRUGBYEN_CACHE_EXPIRE_SECONDS`: cache lifetime of the feed payload. Default 900 (15 minutes).
* `KK_EVENT_ENABLED`: `false` switches the feed off. It then returns no data and makes no request.

See [`kk-event-settings.md`](kk-event-settings.md) for all KK Event variables.

## Slide filters

Set on the feed, not on the slide:

* `eventIds` (Udvalgte begivenheder): pick single events, in display order. When set, the filters
  below are ignored.
* `district` (Distrikt), `category` (Kategori), `targetGroup` (Målgruppe): multiselects loaded from
  BrugByen. Values within one filter widen the selection; different filters narrow it.
* `searchTerm` (Søgeord): keep events whose title contains the text.
* `daysAhead` (Dage frem): default 30. Does not apply to picked events.
* `maxItems` (Maks. antal begivenheder): default 10.
* `maxOccurrencesPerEvent` (Maks. forekomster pr. begivenhed): default 1.
* `onlyWithImage` (Kun begivenheder med billede): default off.

## KK-specific defaults

* Cache: the payload is cached for 15 minutes (`BRUGBYEN_CACHE_EXPIRE_SECONDS`), taxonomy lists for 1
  hour and the event picker for 5 minutes. Editing the feed or its feed source starts a new cache
  entry, so a host change never serves the old source's data.
* When BrugByen cannot be reached, the last data fetched successfully is shown. It is kept apart
  from the cache above, so it outlives both the cache lifetime and an edit. With none, the error is
  passed on: OS2 logs it and serves an empty feed for 30 seconds, and the slide moves on.
* A change on BrugByen reaches a screen in about 30 minutes with the default 10-minute screen pull.
