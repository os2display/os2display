// The icons the KK templates share. Every template imports icons from here,
// never from another template's folder. The KK brand icons are not part of the
// public export; each icon is the brand one when present, else the generic one.
const brandModules = import.meta.glob("./icons/kk/*.svg", {
  eager: true,
  import: "default",
});
const genericModules = import.meta.glob("./icons/generic/*.svg", {
  eager: true,
  import: "default",
});

export function pickIcon(brand, generic, name) {
  return (
    brand[`./icons/kk/${name}.svg`] ?? generic[`./icons/generic/${name}.svg`]
  );
}

export const CalendarIcon = pickIcon(brandModules, genericModules, "calendar");
export const DocumentIcon = pickIcon(brandModules, genericModules, "document");
export const GlobeIcon = pickIcon(brandModules, genericModules, "globe");
export const MapPinIcon = pickIcon(brandModules, genericModules, "map-pin");
export const TagIcon = pickIcon(brandModules, genericModules, "tag");
