const main = document.querySelector("main");
const service = "https://utah-ics-catalog.proud-owlet-9643.chatgpt.site";
const eventUrl = "https://iotrustlab.com/sphere/utah-ics-beta/";
const dateLimit = Date.parse("2026-12-16T08:00:00Z");
const walkthrough = "/sphere/hello-world-3d/#step-domain";
const bench = "/sphere/p1-hello-world/";
const organizer =
  "mailto:la.garcia@utah.edu?subject=SPHERE%20Utah%20ICS%20Cluster%20hardware%20beta";
let utilities = [];
let isOpen = false;
let timer;
function home() {
  main.innerHTML =
    `
  <section class="cluster-hero">
    <div><p class="eyebrow">University of Utah · Hardware beta</p>
    <h1>SPHERE Utah<br>ICS Cluster</h1>
    <p class="intro">Help test a remotely accessible lab for industrial control systems. Work with physical controllers, process models and operator interfaces, or bring an experiment from your own research or classroom.</p>
    <a class="action" href="#beta">Join the hardware beta →</a></div>
    <figure><img src="/sphere/hello-world-3d/rack.png" alt="Industrial controller rack with wired input and output modules in the SPHERE ICS cluster"><figcaption>Industrial controllers and wired I/O in the SPHERE ICS cluster</figcaption></figure>
  </section>
  <section aria-labelledby="examples"><p class="eyebrow">Operation Alpine Shield</p>
  <h2 id="examples">Explore three example systems</h2>
  <p class="example-copy">These authored utility environments show how an operator display relates to a physical process. The beta cohort can propose other controllers, configurations, sectors and teaching uses.</p>
  <div class="catalog-filter"><label for="sector">Sector</label><select id="sector"><option value="all">All sectors</option><option value="Energy">Energy</option><option value="Water">Water</option></select><span class="plain" id="matches" aria-live="polite">3 utilities</span></div>
  <div class="cards">` +
    utilities
      .map(
        (u) =>
          '<a class="card" data-sector="' +
          u.sector +
          '" href="#utility/' +
          u.id +
          "/" +
          u.activities[0][0] +
          '"><img src="./ctf1-' +
          u.image +
          '-authored-replay.png" alt="' +
          u.room +
          ' in the authored Unity environment"><div class="card-body"><div class="eyebrow">' +
          u.sector +
          " / " +
          u.type +
          "</div><h2>" +
          u.name +
          "</h2><p>" +
          u.description +
          '</p><span class="open">Explore use cases →</span></div></a>',
      )
      .join("") +
    "</div></section>";
  bindSectorFilter();
}
function detail(u, activityId) {
  const a =
    u.activities.find((row) => row[0] === activityId) || u.activities[0];
  const mappedRoom =
    (u.id === "hydro" && a[0] === "sync") ||
    (u.id === "treatment" && a[0] === "p3") ||
    (u.id === "distribution" && a[0] === "grid");
  main.innerHTML =
    '<a class="back" href="#catalog">← All utilities</a><p class="eyebrow">' +
    u.sector +
    " / " +
    u.type +
    "</p><h1>" +
    u.name +
    '</h1><div class="grid"><div class="panel"><label for="activity">Use case</label><select id="activity">' +
    u.activities
      .map(
        (o) =>
          '<option value="' +
          o[0] +
          '" ' +
          (o[0] === a[0] ? "selected" : "") +
          ">" +
          o[1] +
          "</option>",
      )
      .join("") +
    '</select><img class="diagram" src="./art/' +
    u.id +
    '.svg" alt="Illustrated overview of ' +
    u.type +
    '"><h3>' +
    a[2] +
    '</h3><ul class="layers">' +
    ["Operator view", "Controller", "Process"]
      .map(
        (label, i) =>
          "<li><b>" + label + "</b><span>" + a[i + 3] + "</span></li>",
      )
      .join("") +
    "</ul>" +
    (u.id === "treatment" && a[0] === "p1"
      ? benchConfiguration() +
        '<p><a class="action secondary" href="' +
        bench +
        '" target="_blank" rel="noopener">Inspect the two-PLC P1 replay ↗</a></p>'
      : "") +
    '</div><section class="panel stage"><div class="eyebrow">Authored CTF1 environment</div><h2>' +
    u.room +
    "</h2><p>" +
    u.roomFocus +
    '</p><div id="player"><img class="roomimg" src="./ctf1-' +
    u.id +
    '-authored-replay.png" alt="' +
    u.room +
    ' in Unity"></div><button class="action" id="preview" type="button">Play this utility’s 3D replay</button><p class="plain">' +
    (mappedRoom
      ? "The modeled room gives spatial context for this use case."
      : "This utility-level room stays the same when you change use cases.") +
    ' CTF1 used a scripted operator.</p><a href="' +
    walkthrough +
    '" target="_blank" rel="noopener">Open the guided walkthrough ↗</a></section></div><p class="bottom"><a href="#beta">Bring an experiment to the SPHERE hardware beta →</a></p>';
  bindBenchConfiguration();
  document.querySelector("#activity").addEventListener("change", (e) => {
    location.hash = "utility/" + u.id + "/" + e.target.value;
  });
  document.querySelector("#preview").addEventListener("click", (e) => {
    const player = document.querySelector("#player"),
      running = !!player.querySelector("iframe");
    if (running) {
      player.innerHTML =
        '<img class="roomimg" src="./ctf1-' +
        u.id +
        '-authored-replay.png" alt="' +
        u.room +
        ' in Unity">';
    } else {
      const f = document.createElement("iframe");
      f.className = "preview";
      f.src = "./preview/index.html?utility=" + u.id;
      f.title = u.room + " interactive Unity replay";
      f.allowFullscreen = true;
      player.replaceChildren(f);
    }
    e.target.textContent = running
      ? "Play this utility’s 3D replay"
      : "Close the 3D replay";
  });
}
function beta() {
  main.innerHTML = `<a class="back" href="#catalog">← Workshop and examples</a>
    <div class="cohort-layout"><section class="cohort-intro"><p class="eyebrow">SPHERE Utah ICS Cluster</p>
    <h1>Join the hardware beta cohort</h1>
    <p class="intro">Help evaluate remote access to industrial controllers, I/O, process models and operator interfaces. Bring a research experiment, a teaching exercise or a platform you would like to try.</p>
    <p class="plain">IOTrust Lab will follow up about fit, setup and access. Registration records your interest. Workshop registration closes December 15, 2026 at 11:59 p.m. Pacific.</p>
    <img class="cohort-rack" src="/sphere/hello-world-3d/rack.png" alt="SPHERE industrial controller rack"></section>
    <form class="panel" id="signup">
    <label for="email">Email address</label><input type="email" autocomplete="email" id="email" name="email" maxlength="254" required>
    <label for="interest">What would you like to test?</label>
    <select id="interest" name="interest" required><option value="" disabled selected>Select an area</option>
    <option value="hardware">Physical controllers, I/O and remote hardware access</option>
    <option value="models">Process models and hardware-in-the-loop experiments</option>
    <option value="interfaces">Operator interfaces and experiment workflows</option>
    <option value="teaching">Teaching, training or classroom exercises</option>
    <option value="own">My own use case, platform or sector</option>
    <option value="exploring">I would like to explore the cluster</option></select>
    <label for="idea">Your experiment or teaching need <span class="optional">(optional)</span></label>
    <textarea id="idea" name="useCase" maxlength="500" rows="3" placeholder="A sentence or two is enough."></textarea>
    <label class="consent"><input type="checkbox" name="consent" required><span>IOTrust Lab may contact me about the SPHERE Utah ICS Cluster beta.</span></label>
    <button class="action" type="submit">Register my interest</button><p id="status" class="msg" role="status"></p>
    <p class="privacy">Your response is visible to the organizers. Prefer email? <a href="${organizer}">Contact the lab</a>.</p></form></div>`;
  const form = document.getElementById("signup");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!isOpen || Date.now() >= dateLimit) {
      closed();
      return;
    }
    const submit = form.querySelector("button"),
      status = document.getElementById("status");
    submit.disabled = true;
    status.textContent = "Submitting…";
    try {
      const reply = await fetch(service + "/api/cluster-beta", {
        method: "POST",
        credentials: "omit",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email.value,
          interest: form.interest.value,
          useCase: form.useCase.value,
          consent: form.consent.checked,
        }),
      });
      if (reply.status === 410) {
        closed();
        return;
      }
      if (!reply.ok)
        throw new Error(
          (await reply.json().catch(() => ({}))).message ||
            "Please try again or email the organizer.",
        );
      form.innerHTML =
        '<h2>Interest registered</h2><p class="notice" role="status">Thank you. The lab has received your interest in the SPHERE Utah ICS Cluster beta. <a href="#catalog">Explore the example systems →</a></p>';
    } catch (error) {
      submit.disabled = false;
      status.textContent = error.message;
    }
  });
}
function closed() {
  clearTimeout(timer);
  isOpen = false;
  utilities = [];
  document.querySelector("header nav").hidden = true;
  main.innerHTML =
    '<h1>Workshop registration has closed</h1><p class="intro">The December workshop and hardware-beta interest form closed on December 15. The <a href="/sphere/hello-world-3d/">public Alpine Shield walkthrough</a> remains available.</p>';
}
function render() {
  if (!isOpen) return;
  if (Date.now() >= dateLimit) {
    closed();
    return;
  }
  const [page, id, activity] = location.hash.slice(1).split("/");
  const utility = utilities.find((item) => item.id === id);
  if (page === "beta") beta();
  else if (page === "utility" && utility) detail(utility, activity);
  else home();
  document.title =
    (main.querySelector("h1")?.innerText.replace(/\s+/g, " ") ||
      "SPHERE Utah ICS Cluster") + " · IOTrust Lab";
  window.scrollTo(0, 0);
  main.focus({ preventScroll: true });
}
async function start() {
  if (
    ["iotrust.cs.utah.edu", "iotrustlab.github.io"].includes(location.hostname)
  ) {
    location.replace(eventUrl + location.hash);
    return;
  }
  if (Date.now() >= dateLimit) {
    closed();
    return;
  }
  try {
    const reply = await fetch(service + "/api/cluster-edition", {
      cache: "no-store",
      credentials: "omit",
    });
    if (reply.status === 410) {
      closed();
      return;
    }
    if (!reply.ok) throw new Error("unavailable");
    const edition = await reply.json();
    if (
      !Array.isArray(edition.utilities) ||
      !(edition.closesAt > edition.serverTime)
    )
      throw new Error("invalid response");
    utilities = edition.utilities;
    isOpen = true;
    clearTimeout(timer);
    timer = setTimeout(
      closed,
      Math.max(
        0,
        Math.min(dateLimit - Date.now(), edition.closesAt - edition.serverTime),
      ),
    );
    render();
  } catch {
    main.innerHTML = `<h1>SPHERE Utah ICS Cluster</h1><p class="intro">The workshop service could not be reached. You can <a href="${organizer}">register your hardware-beta interest by email</a> or <a href="${walkthrough}">open the Alpine Shield walkthrough</a>.</p><button class="action" type="button" id="retry">Try again</button>`;
    document.querySelector("#retry").addEventListener("click", start);
  }
}
window.addEventListener("hashchange", render);
window.addEventListener("pageshow", () => {
  if (Date.now() >= dateLimit) closed();
});
start();
