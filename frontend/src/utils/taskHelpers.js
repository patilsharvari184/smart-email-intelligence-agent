function getActionItemText(item) {
  if (typeof item === "string") return item.trim();
  if (item && typeof item === "object") {
    return String(item.task || item.description || item.title || "").trim();
  }
  return "";
}

export { getActionItemText };
