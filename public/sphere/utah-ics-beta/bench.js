function benchConfiguration() {
  const resources = [
    "Physical ControlLogix controller",
    "Second PLC modeling the intake",
    "Wired I/O between the two PLCs",
    "Prepared HMI workstation",
  ];
  const items = resources
    .map(
      (name) =>
        '<label class="resource-check"><input type="checkbox" checked /> ' +
        name +
        "</label>",
    )
    .join("");
  return (
    '<details class="configuration"><summary>Explore the P1 bench configuration</summary>' +
    "<p>Choose which parts of the documented setup are available to you.</p>" +
    items +
    '<p role="status" class="setup-status">Your selection matches the documented setup.</p></details>'
  );
}

function bindBenchConfiguration() {
  const box = document.querySelector(".configuration");
  if (!box) return;
  const status = box.querySelector(".setup-status");
  box.addEventListener("change", () => {
    const missing = Array.from(box.querySelectorAll("input")).filter(
      (input) => !input.checked,
    );
    status.textContent = missing.length
      ? "To reproduce this setup, add " +
        missing
          .map((input) => input.parentElement.textContent.trim())
          .join(", ") +
        "."
      : "Your selection matches the documented setup.";
  });
}

function bindSectorFilter() {
  const menu = document.querySelector("#sector");
  if (!menu) return;
  const cards = document.querySelectorAll(".card");
  menu.addEventListener("change", () => {
    for (const card of cards)
      card.hidden = menu.value !== "all" && card.dataset.sector !== menu.value;
    document.querySelector("#matches").textContent =
      Array.from(cards).filter((card) => !card.hidden).length + " utilities";
  });
}
