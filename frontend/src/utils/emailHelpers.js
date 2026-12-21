function cleanEmailText(text = "") {
  return String(text)
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}


function cleanEmailPreview(text = "") {
  return cleanEmailText(text)
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/\bwww\.\S+/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}


function getEmailPreview(email) {
  const preview = cleanEmailPreview(
    email.snippet || email.body || ""
  );

  return preview || "No readable message preview available.";
}


function formatEmailDate(date) {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString([], {
    day: "numeric",
    month: "short",
  });
}

export { cleanEmailText, cleanEmailPreview, getEmailPreview, formatEmailDate };
