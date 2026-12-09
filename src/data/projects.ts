export type Project = {
  /** "engagement / category" — rendered above the title. */
  readonly meta: string;
  readonly title: string;
  readonly url: string;
};

/**
 * Rendered top to bottom in this order, so the last entry is the one that sits
 * at the foot of the list.
 */
export const projects: readonly Project[] = [
  { meta: "Commission / Manufacturer", title: "Arcada", url: "https://arcadatile.com/" },
  { meta: "Commission / Online Shop", title: "Laroche", url: "https://larochebijoux.com/" },
  { meta: "Commission / Plumbing", title: "SOS Plombrie", url: "https://sosplombrie.fr/" },
  { meta: "Commission / Online Shop", title: "Kindo", url: "https://kindodz.com/" },
  { meta: "Commission / Online Shop", title: "Qays", url: "https://qays.shop/" },
  {
    meta: "Commission / Engineering",
    title: "Engineering Studio",
    url: "https://engineering-studio.net/",
  },
  { meta: "Commission / Online Shop", title: "Apoteca", url: "https://apoteca.vercel.app/" },
  { meta: "Commission / Cars Workshop", title: "GSM Auto", url: "https://gsm-auto.vercel.app/" },
  {
    meta: "Commission / Language School",
    title: "The Algerian Institute",
    url: "https://thealgerianinstitute.com/",
  },
  { meta: "Commission / Security", title: "Group Cam", url: "https://group-cam.vercel.app/" },
  { meta: "Commission / Private Driver", title: "The Driver", url: "https://thedriver.fr/" },
  { meta: "Commission / Online Shop", title: "Norlyn Coffee", url: "https://norlyncoffee.shop/" },
  {
    meta: "Commission / Restaurant Platform",
    title: "Bab Dzira",
    url: "https://bab-dzira.vercel.app/",
  },
  { meta: "Commission / Hotel Software", title: "Hotel Nelson", url: "https://hotelnelson.dz/" },
  { meta: "Commission / Signage", title: "MAT Enseigne", url: "https://mat-enseigne.vercel.app/" },
] as const;
