export function timeAgo(date) {
  const diff = (Date.now() - new Date(date).getTime()) / 1000;
  if (Number.isNaN(diff)) return "";
  if (diff < 60) return "just now";
  const units = [
    [60, "minute"],
    [3600, "hour"],
    [86400, "day"],
    [604800, "week"],
    [2629800, "month"],
    [31557600, "year"],
  ];
  let value = diff / 60;
  let label = "minute";
  for (let i = 0; i < units.length; i++) {
    if (diff >= units[i][0]) {
      label = units[i][1];
      value = diff / units[i][0];
    }
  }
  const n = Math.floor(value);
  return `${n} ${label}${n === 1 ? "" : "s"} ago`;
}

export function readingTime(text = "") {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function decodeToken(token) {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(decodeURIComponent(escape(atob(payload))));
  } catch {
    return null;
  }
}
