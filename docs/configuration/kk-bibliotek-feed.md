# Københavns Biblioteker Feed

The KkBibliotekFeedType reads events from Københavns Biblioteker
(`https://bibliotek.kk.dk/api/v1/events`) and delivers them as events to the KK Event and KK
Event-liste templates, the same as the BrugByen feed.

## Secrets

The feed source needs no login or key. It has two values:

* `host`: default `https://bibliotek.kk.dk`.
* `api_path`: default `/api/v1/events`.

## Environment variables

```dotenv
KK_BIBLIOTEK_CACHE_EXPIRE_SECONDS=900
KK_EVENT_ENABLED=true
```

* `KK_BIBLIOTEK_CACHE_EXPIRE_SECONDS`: cache lifetime of the library payload. Default 900 (15 minutes).
* `KK_EVENT_ENABLED`: `false` switches the feed off. It then returns no data and makes no request.

See [`kk-event-settings.md`](kk-event-settings.md) for all KK Event variables.

## Slide filters

Set on the feed, not on the slide:

* `branch` (Bibliotek), `category` (Kategori), `audience` (Målgruppe), `screenName` (Skærmnavn):
  multiselects built from the events the library API returns. Skærmnavn keeps only events marked
  for the chosen screens.
* `searchTerm` (Søgeord): keep events whose title contains the text.
* `daysAhead` (Dage frem): default 30.
* `maxItems` (Maks. antal begivenheder): default 10.
* `onlyWithImage` (Kun begivenheder med billede): default off.

## KK-specific defaults

* The library API returns every event in one list and cannot filter, so the whole list is cached
  for 15 minutes per feed source and each feed filters its own view. Option lists are cached for
  1 hour.
* When the API cannot be reached, the last data fetched successfully is shown. With none, the error
  is passed on: OS2 logs it and serves an empty feed for 30 seconds.
* Create the feed source with `bin/console app:feed:create-feed-source`.
* A change reaches a screen in about 30 minutes with the default 10-minute screen pull.
