import { queryStringToParams } from "../state/urlEncoder";

/** A one-time popup asking visitors to support PRN during a campaign.
 *
 * To run a new campaign, update `CAMPAIGN` (and the copy in index.html).
 * The popup hides itself outside the campaign window, so nothing needs
 * to be removed when the campaign ends.
 */
export const CAMPAIGN = {
  // Changing the ID resets anyone who dismissed a previous campaign's popup.
  id: "eoy2026",
  // Inclusive, in the visitor's local time.
  start: new Date(2026, 10, 17), // Nov 17
  end: new Date(2026, 11, 31, 23, 59, 59), // Dec 31
};

const DISMISSED_KEY = `fundraising-popup-dismissed-${CAMPAIGN.id}`;

export function isCampaignActive(now: Date = new Date()): boolean {
  return now >= CAMPAIGN.start && now <= CAMPAIGN.end;
}

function wasDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISSED_KEY) === "true";
  } catch {
    return false;
  }
}

function rememberDismissed(): void {
  try {
    localStorage.setItem(DISMISSED_KEY, "true");
  } catch {
    // Private browsing or blocked storage: the popup simply returns next visit.
  }
}

export default function initFundraisingPopup(queryString: string): void {
  const dialog =
    document.querySelector<HTMLDialogElement>("#fundraising-popup");
  const dismissButton = dialog?.querySelector<HTMLButtonElement>(
    ".fundraising-popup-dismiss",
  );
  const donateLink = dialog?.querySelector<HTMLAnchorElement>(
    ".fundraising-popup-donate",
  );
  if (!dialog || !dismissButton || !donateLink) return;

  // Embeds that hide the map's own overlays shouldn't carry our appeal either.
  const params = queryStringToParams(queryString);
  if (params.has("hide-map-overlays") || !isCampaignActive() || wasDismissed())
    return;

  dialog.showModal();

  // Any way of closing counts as dismissal: the button, Escape, clicking the
  // backdrop, or following the donate link.
  dialog.addEventListener("close", rememberDismissed);
  dismissButton.addEventListener("click", () => dialog.close());
  donateLink.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    // Clicks on ::backdrop report the dialog itself as the target, unlike clicks on its content.
    if (event.target === dialog) dialog.close();
  });
}
