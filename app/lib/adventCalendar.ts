export function getCurrentAdventDay(date: Date = new Date()): number {
  const dateParts = new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "numeric",
    timeZone: "Europe/Berlin",
  }).formatToParts(date);
  const month = dateParts.find((part) => part.type === "month")?.value;
  const day = dateParts.find((part) => part.type === "day")?.value;

  if (month === undefined || day === undefined) {
    throw new Error("Unable to determine the current date in Europe/Berlin.");
  }

  return month === "12" ? Number(day) : 0;
}
