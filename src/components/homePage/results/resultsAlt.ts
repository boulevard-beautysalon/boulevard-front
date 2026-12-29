import type { Locale } from "@/i18n/config";
import type { SanityImage } from "@/types/service";

type Alt = Record<Locale, string>;

/**
 * Alt texts for the "Results" slider, by the start of the Sanity image id.
 * The slider is one document for both languages, so the English text lives here.
 * An alt written in the Sanity admin wins on the Danish site; a new photo without
 * any alt gets the general text below.
 */
const RESULT_ALTS: Record<string, Alt> = {
  "1cea7ec4": { da: "Laminerede bryn og løftede vipper efter behandling", en: "Laminated brows and lifted lashes after treatment" },
  "4db754f3": { da: "Kropsbehandling med apparat hos Boulevard i Horsens", en: "Body treatment with a device at Boulevard in Horsens" },
  "8d143d6c": { da: "Mandelformede babyboomer negle med glimmer", en: "Almond-shaped babyboomer nails with glitter" },
  "641c7dbb": { da: "Bryn efter formning og farvning", en: "Brows after shaping and tinting" },
  "daf6edad": { da: "Festmakeup og opsat hår", en: "Evening makeup and an updo" },
  "388a71f3": { da: "Mørke, velformede bryn efter lamination og farve", en: "Dark, well-shaped brows after lamination and tint" },
  "9679ab26": { da: "Tånegle før pedicure", en: "Toenails before a pedicure" },
  "701e7a7b": { da: "Tånegle efter pedicure med lyseblå gel polish", en: "Toenails after a pedicure with light blue gel polish" },
  "2dc5ecd7": { da: "Brudemakeup og opsat hår", en: "Bridal makeup and an updo" },
  "f4e78e57": { da: "Negle før manicure", en: "Nails before a manicure" },
  "8e804a68": { da: "Negle efter manicure med nude gel polish", en: "Nails after a manicure with nude gel polish" },
  "b9033a7a": { da: "Bryn og vipper før behandling", en: "Brow and lashes before treatment" },
  "0adb817c": { da: "Bryn og vipper efter brow lamination og lash lift", en: "Brow and lashes after brow lamination and a lash lift" },
  "cb2f7e25": { da: "Brud med makeup, opsat hår og slør", en: "Bride with makeup, an updo and a veil" },
  "ae1c1f4a": { da: "Babyboomer negle med hvid fade", en: "Babyboomer nails with a white fade" },
  "f20a1d71": { da: "Pande med uren hud og rødme før ansigtsbehandling", en: "Forehead with blemishes and redness before a facial treatment" },
  "7aadf25f": { da: "Pande med roligere hud efter ansigtsbehandling", en: "Forehead with calmer skin after a facial treatment" },
  "31bc8bbb": { da: "Lav brudeknold med perler i håret", en: "Low bridal bun with pearls in the hair" },
  "6e55f083": { da: "Ar på huden før behandling", en: "Scar on the skin before treatment" },
  "ff7728e6": { da: "Ar på huden efter behandling", en: "Scar on the skin after treatment" },
  "aa90cfbb": { da: "French manicure med smalle hvide spidser", en: "French manicure with thin white tips" },
  "03747fac": { da: "Brudemakeup, løst hår og slør", en: "Bridal makeup, loose hair and a veil" },
  "98271af1": { da: "Mave før kropsbehandling", en: "Stomach before a body treatment" },
  "d2b53ad6": { da: "Mave efter kropsbehandling", en: "Stomach after a body treatment" },
  "6c1e64ee": { da: "Behandling af hovedbund hos kosmetolog i Horsens", en: "Scalp treatment by a beautician in Horsens" },
  "9ae6b632": { da: "Klassisk french manicure på firkantede negle", en: "Classic French manicure on square nails" },
  "258952a5": { da: "Bryn efter brow lamination og farve", en: "Brow after brow lamination and tint" },
  "31d4050d": { da: "Dyb ansigtsrens med ultralydsspatel", en: "Deep facial cleansing with an ultrasonic spatula" },
  "f7941e28": { da: "Naturlig brudemakeup og opsat hår", en: "Natural bridal makeup and an updo" },
  "bffc395c": { da: "Nude gel negle med lyserødt blomstermotiv", en: "Nude gel nails with a pink floral design" },
  "a155ad7d": { da: "Langt, krøllet hår med hårpynt", en: "Long curled hair with a hair accessory" },
  "6db26161": { da: "Kvinde med naturlige, velformede bryn", en: "Woman with natural, well-shaped brows" },
  "891950a3": { da: "Lysegrå gel polish på korte negle", en: "Light grey gel polish on short nails" },
  "e68d5ee2": { da: "Brudemakeup med glitrende øjenskygge", en: "Bridal makeup with shimmering eyeshadow" },
  "a1282d83": { da: "Lyseblå gel polish på firkantede negle", en: "Light blue gel polish on square nails" },
  "3a718089": { da: "Glamourøs makeup og opsat hår", en: "Glamorous makeup and an updo" },
  "eabb3ab9": { da: "Tånegle før pedicure", en: "Toenails before a pedicure" },
  "bb26ab75": { da: "Tånegle efter pedicure med lyserød gel polish", en: "Toenails after a pedicure with pink gel polish" },
  "85893008": { da: "Kvinde med velformede, mørke bryn", en: "Woman with well-shaped, dark brows" },
  "85fdf8bc": { da: "Lange negle med gul og lyserød fade", en: "Long nails with a yellow and pink fade" },
};

const GENERAL: Record<"single" | "before" | "after", Alt> = {
  single: { da: "Resultat fra Boulevard Beauty Salon i Horsens", en: "Result from Boulevard Beauty Salon in Horsens" },
  before: { da: "Før behandling hos Boulevard Beauty Salon i Horsens", en: "Before treatment at Boulevard Beauty Salon in Horsens" },
  after: { da: "Efter behandling hos Boulevard Beauty Salon i Horsens", en: "After treatment at Boulevard Beauty Salon in Horsens" },
};

export function resultAlt(
  image: SanityImage,
  lang: Locale,
  kind: "single" | "before" | "after" = "single",
): string {
  const ref = image.asset?._ref ?? "";
  const known = RESULT_ALTS[ref.replace(/^image-/, "").slice(0, 8)];
  const fromAdmin = image.alt?.trim();
  if (lang === "da" && fromAdmin) return fromAdmin;
  return known?.[lang] ?? fromAdmin ?? GENERAL[kind][lang];
}
