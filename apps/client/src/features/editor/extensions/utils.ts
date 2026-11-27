// Saturated, Figma-like presence colors; all readable with white text.
export const userColors = [
  "#E5484D",
  "#F76B15",
  "#30A46C",
  "#0090FF",
  "#8E4EC6",
  "#D6409F",
  "#12A594",
  "#3E63DD",
];

// Same person keeps the same color across sessions and devices.
export function colorForUser(userId: string | undefined): string {
  if (!userId) return randomElement(userColors);
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = (hash * 31 + userId.charCodeAt(i)) | 0;
  }
  return userColors[Math.abs(hash) % userColors.length];
}

export function renderCollabCaret(user: Record<string, any>): HTMLElement {
  const caret = document.createElement("span");
  caret.classList.add("collaboration-carets__caret");
  caret.style.setProperty("--caret-color", user.color);

  const label = document.createElement("span");
  label.classList.add("collaboration-carets__label");
  label.textContent = user.name ?? "";

  caret.appendChild(label);
  return caret;
}

export function renderCollabSelection(user: Record<string, any>) {
  return {
    nodeName: "span",
    class: "collaboration-carets__selection",
    style: `background-color: ${user.color}2e`,
    "data-user": user.name,
  };
}

export function randomElement(array: Array<any>) {
  return array[Math.floor(Math.random() * array.length)];
}
