export default function dateFormat(date) {
  const parsedDate = new Date(date);

  if (!isNaN(parsedDate.getTime())) {
    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return "Invalid Date";
}
