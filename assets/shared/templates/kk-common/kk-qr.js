import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { httpUrl } from "./kk-url.js";

// Black on white regardless of theme: a scannability requirement, not a theming
// decision. The width is well above the display size: the library's default is
// roughly 4 device pixels per module, which for an event url comes out near
// 100px, and a browser upscaling a bitmap whose modules are already sub-pixel
// shows a moire of stripes rather than a scannable code. 512 keeps every
// module a whole number of pixels at any realistic slide size.
const QR_OPTIONS = {
  width: 512,
  margin: 1,
  color: { dark: "#000000", light: "#ffffff" },
};

/**
 * The QR codes for a list of urls, as data urls, keyed by the url. A url that
 * is not http(s) or cannot be encoded gets no entry.
 *
 * @param {string[]} targets The candidate urls.
 * @returns {Promise<Record<string, string>>} The data urls by url.
 */
const generate = async (targets) => {
  const urls = [...new Set(targets.map(httpUrl).filter(Boolean))];
  const entries = await Promise.all(
    urls.map((url) =>
      QRCode.toDataURL(url, QR_OPTIONS)
        .then((data) => [url, data])
        .catch(() => null),
    ),
  );
  return Object.fromEntries(entries.filter(Boolean));
};

/**
 * QR data urls for several targets, keyed by the (trimmed) url. Empty while
 * generating, and for targets that are not http(s) urls.
 *
 * @param {Array<string | null | undefined>} targets The urls to encode. Pass
 *   an empty array to switch the codes off.
 * @returns {Record<string, string>} The data urls by url.
 */
export const useQrDataUrls = (targets) => {
  const [map, setMap] = useState({});
  const key = JSON.stringify(targets);

  useEffect(() => {
    let cancelled = false;
    generate(JSON.parse(key)).then((result) => {
      if (!cancelled) {
        setMap(result);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [key]);

  return map;
};

/**
 * The QR code for one target, as a data url.
 *
 * @param {string | null | undefined} target The url to encode, or a falsy
 *   value for no code.
 * @returns {string | null} The data url, or null while generating, for a
 *   target that is not an http(s) url, or when encoding fails.
 */
export const useQrDataUrl = (target) => {
  const url = httpUrl(target);
  const map = useQrDataUrls(url ? [url] : []);
  return (url && map[url]) || null;
};
