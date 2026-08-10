import {
  format,
  formatDistance,
  differenceInDays,
  differenceInHours,
} from "date-fns";
import { toZonedTime } from "date-fns-tz";

const timeZone = "America/Toronto";

export default function formatFancyDate(
  dateStr: string,
  timeOfDayStr: string,
  now: string
) {
  let suffix = "";

  switch (timeOfDayStr) {
    case "Before Sunrise":
      suffix = " before sunrise";
      break;
    case "Morning":
      suffix = " in the morning";
      break;
    case "Afternoon":
      suffix = " in the afternoon";
      break;
    case "Evening":
      suffix = " in the evening";
      break;
    case "After Sunset":
      suffix = " after sunset";
      break;
  }

  try {
    const rightNowZoned = toZonedTime(
      new Date(now),
      timeZone
    );

    const dateStrZoned = toZonedTime(
      dateStr,
      timeZone
    );

    const daysAgo = differenceInDays(
      rightNowZoned,
      dateStrZoned
    );

    const hoursAgo = Math.abs(
      differenceInHours(
        rightNowZoned,
        dateStrZoned
      )
    );

    if (daysAgo < 1 && hoursAgo > 0 && hoursAgo < 24) {
      return "Less than a day ago" + suffix;
    }

    if (daysAgo < 3) {
      return (
        formatDistance(
          dateStrZoned,
          rightNowZoned,
          { addSuffix: true }
        ) + suffix
      );
    }

    return (
      format(dateStrZoned, "MMM d, yyyy") +
      suffix
    );
  } catch (error) {
    console.error(error);
    return "NO DATE";
  }
}