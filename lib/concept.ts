// Meridian 26 este un concept. Tot ce ține de autor stă aici.
import type { T } from "./i18n";

export const AUTHOR = "LCDev - Liviu Cozac Devs";
export const CONCEPT_NOTE = "Meridian 26 este un concept. Firma, oamenii și cifrele sunt inventate.";
export const whatsapp = (t: T) => `https://wa.me/40725402422?text=${encodeURIComponent(t("Bună, Liviu! Am văzut conceptul Meridian 26 și vreau ceva asemănător pentru firma mea."))}`;
