// Share buttons, copy-ready texts and checklists that remember what was ticked.
const copy = async (text, button) => {
  const label = button.textContent;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = "¡Copiado!";
  } catch {
    button.textContent = "Mantén presionado el texto para copiarlo";
  }
  setTimeout(() => { button.textContent = label; }, 2200);
};

for (const button of document.querySelectorAll("[data-copy-link]")) {
  button.addEventListener("click", () => copy(location.href.split("#")[0], button));
}
for (const button of document.querySelectorAll("[data-share]")) {
  if (!navigator.share) { button.hidden = true; continue; }
  button.addEventListener("click", () => navigator.share({ title: document.title, url: location.href.split("#")[0] }).catch(() => {}));
}
for (const block of document.querySelectorAll(".template")) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn copy";
  button.textContent = "Copiar";
  button.addEventListener("click", () => copy(block.dataset.text ?? block.innerText.replace(/^Copiar\n?/, "").trim(), button));
  block.dataset.text = block.innerText.trim();
  block.prepend(button);
}
for (const list of document.querySelectorAll(".checklist[data-key]")) {
  const key = `checklist:${list.dataset.key}`;
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(key)) ?? []; } catch { /* Start empty. */ }
  const boxes = [...list.querySelectorAll("input[type=checkbox]")];
  boxes.forEach((box, i) => {
    box.checked = saved.includes(i);
    box.addEventListener("change", () => {
      const ticked = boxes.flatMap((item, j) => item.checked ? [j] : []);
      try { localStorage.setItem(key, JSON.stringify(ticked)); } catch { /* Not essential. */ }
    });
  });
}
for (const button of document.querySelectorAll("[data-print]")) button.addEventListener("click", () => print());
