// December holiday closure notice.
// DTF suppliers are closed, so made-to-order production pauses.
// Everything on the site reads from here, so dates/wording change in ONE place.
// The notice switches itself off after HOLIDAY_PRODUCTION_RESUMES (SA time).

export const HOLIDAY_CLOSED_FROM = "2026-12-17";
export const HOLIDAY_PRODUCTION_RESUMES = "2027-01-07";

export const HOLIDAY_CLOSED_LABEL = "17 December";
export const HOLIDAY_RESUME_LABEL = "7 January";

export const HOLIDAY_BANNER_TEXT = `Holiday notice: our suppliers are closed ${HOLIDAY_CLOSED_LABEL} – ${HOLIDAY_RESUME_LABEL}. Made-to-order items ordered now go into production from ${HOLIDAY_RESUME_LABEL}.`;

export const HOLIDAY_DETAIL_TEXT = `Our DTF suppliers are closed from ${HOLIDAY_CLOSED_LABEL} until ${HOLIDAY_RESUME_LABEL}. Made-to-order items can still be ordered, but production only starts on ${HOLIDAY_RESUME_LABEL}, and the usual 5–7 working days then apply before packaging and shipping. Please allow for this if you need your order by a certain date.`;

/** True from now until the end of the day production resumes (Africa/Johannesburg, UTC+2). */
export function isHolidayNoticeActive(now: Date = new Date()): boolean {
  const end = new Date(`${HOLIDAY_PRODUCTION_RESUMES}T23:59:59+02:00`);
  return now.getTime() <= end.getTime();
}
