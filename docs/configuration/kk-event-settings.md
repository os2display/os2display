# KK Event settings

Environment variables read by the KK-specific feed types. None is required: an unset or empty
variable uses the default below.

| Variable | Default | Effect |
| --- | --- | --- |
| `KK_EVENT_ENABLED` | `true` | `false` switches the BrugByen and Bibliotek feed types off: feeds return no data and make no request, the admin form and config options are empty. Any other value turns KK Event off and logs a warning; OS2's other feed types keep working. |
| `KK_EVENT_ALLOWED_HOST_SUFFIXES` | `.kk.dk` | Comma-separated host suffixes (each starts with a dot; others are ignored) that the event feeds accept. A host must be `https`, end with one suffix and have no port, path or credentials. |
| `KK_EVENT_HTTP_TIMEOUT` | `10` | Idle timeout in seconds of each request the BrugByen and Bibliotek feed types make. An unset, empty, zero, negative or non-numeric value keeps the default. |
| `KK_EVENT_HTTP_MAX_DURATION` | `30` | Wall-clock ceiling in seconds of each such request. An unset, empty, zero, negative or non-numeric value keeps the default. |
| `BRUGBYEN_CACHE_EXPIRE_SECONDS` | `900` | Cache lifetime of the BrugByen feed payload. |
| `KK_BIBLIOTEK_CACHE_EXPIRE_SECONDS` | `900` | Cache lifetime of the KK Bibliotek feed payload. |

The BrugByen and Bibliotek default hosts stay as the documented KK defaults of those feed types.
`.env` holds the defaults; set the variables in the deployment's environment (for example
`.env.local`).
