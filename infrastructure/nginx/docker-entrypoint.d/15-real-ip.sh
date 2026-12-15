#!/bin/sh

# Write the trusted proxy ranges for the real IP module (#696).
#
# NGINX_SET_REAL_IP_FROM is a list of addresses or CIDR ranges, separated by
# spaces. The set_real_ip_from directive accepts only one range, thus the
# template cannot use the value directly. This script writes one directive for
# each range at http level. The nginx entrypoint runs it at container start.
#
# The script also accepts the workaround from #696
# ("172.16.0.0/12; set_real_ip_from 192.168.0.0/16"), so that an upgrade does
# not stop nginx for an operator who used it.

set -eu

conf=/etc/nginx/conf.d/real-ip.conf

{
    for range in $(printf '%s' "${NGINX_SET_REAL_IP_FROM:-}" | tr ';,' '  '); do
        [ "$range" = "set_real_ip_from" ] && continue
        printf 'set_real_ip_from %s;\n' "$range"
    done
    printf 'real_ip_header X-Forwarded-For;\n'
    printf 'real_ip_recursive on;\n'
} > "$conf"
