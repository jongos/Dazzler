const $ = (s) => document.querySelector(s);
const tasks = {
  website: "design and build a website",
  dashboard: "turn my data into a clear dashboard",
  document: "write and lay out a document",
  slides: "create a slide deck",
  refine: "refine this existing interface",
};
const hosts = {
  codex: [
    "npx skills add jongos/Dazzler --skill dazzler-frontend",
    "Choose Codex in the installer. Then paste the prompt from the brief builder.",
  ],
  claude: [
    "claude plugin marketplace add jongos/Dazzler\nclaude plugin install dazzler@dazzler",
    "Start your prompt with /dazzler:dazzler-frontend.",
  ],
  gemini: [
    "gemini extensions install https://github.com/jongos/Dazzler --ref v0.32.6",
    "Review consent, refresh Gemini, then ask it to use Dazzler.",
  ],
  cursor: [
    "npx skills add jongos/Dazzler --skill dazzler-frontend",
    "Choose Cursor in the installer, refresh, then ask it to use Dazzler.",
  ],
  copilot: [
    "npx skills add jongos/Dazzler --skill dazzler-frontend",
    "Choose GitHub Copilot in the installer, refresh, then ask it to use Dazzler.",
  ],
  grokbot: [
    "<workflow-directory>/dazzler/SKILL.md",
    "Replace <workflow-directory> with your host's configured workflow directory, then extract the Grok Bot ZIP there. Host indexing remains unverified; see the platform guide.",
  ],
  portable: [
    "Use the portable Dazzler prompt with your project brief.",
    "A prompt carries guidance; it does not install executable tools or fonts into a chat account.",
  ],
};
const agent = $("#host");
const first = $("#first-prompt");
const prefix = "Use $dazzler-frontend to ";
const shelfBrief = first.textContent.slice(prefix.length);
const reviewBrief = $("#fix-prompt").textContent.trim().slice(prefix.length);
function prompt() {
  const start =
    agent.value === "codex"
      ? prefix
      : agent.value === "claude"
        ? "/dazzler:dazzler-frontend "
        : "Use Dazzler to ";
  const brief = $("#brief").value.trim();
  $("#prompt-label").textContent = "Prompt for " + agent.selectedOptions[0].text;
  $("#built-prompt").textContent =
    start +
    tasks[$("#task").value] +
    ". " +
    (brief ? brief + "\n\n" : "") +
    "Preserve the facts and any existing brand rules. Check the rendered result with available tools and flag anything you couldn't verify.";
  first.textContent =
    start +
    ($("#reading").hidden
      ? shelfBrief
      : "design a bookshop homepage. Put Mira Bell’s Friday reading at 7 PM first. Help visitors find the time and reserve a seat.");
  $("#fix-prompt").textContent = start + reviewBrief;
}
$(".selector").hidden = false;
document.querySelectorAll("[data-scene]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-scene]").forEach((option) => {
      option.setAttribute("aria-pressed", String(button === option));
      document.getElementById(option.dataset.scene).hidden = button !== option;
    });
    $("#scene-note").textContent = $("#reading").hidden
      ? "Three covers share the shelf so readers can compare new books."
      : "The author and time take the lead so visitors can plan their Friday.";
    prompt();
  });
});
$("#task").addEventListener("change", prompt);
$("#brief").addEventListener("input", prompt);
let noticeTimer;
function enableCopy(button, source, name) {
  button.hidden = false;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(source.textContent);
      $("#notice").textContent = name + " copied.";
    } catch {
      $("#notice").textContent = "Clipboard unavailable. Select the text and copy it manually.";
    }
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => ($("#notice").textContent = ""), 6000);
  });
}
enableCopy($("#copy-prompt"), $("#built-prompt"), "Prompt");
enableCopy($("#copy-example"), first, "Brief");
enableCopy($("#copy-command"), $("#install-command"), "Command");
function host() {
  const [command, note] = hosts[agent.value];
  $("#install-command").textContent = command;
  $("#host-note").textContent = note;
  $("#copy-command").hidden = ["portable", "grokbot"].includes(agent.value);
  prompt();
}
agent.addEventListener("change", host);
host();

let active = "all";
function filter() {
  const q = $("#search").value.trim().toLowerCase();
  let n = 0;
  document.querySelectorAll(".showcase-grid article").forEach((el) => {
    el.hidden =
      !(active === "all" || el.dataset.format === active) ||
      !el.textContent.toLowerCase().includes(q);
    if (!el.hidden) n++;
  });
  $("#reset").hidden = !q && active === "all";
  $("#results").textContent = `${n} of 30 examples shown`;
}
document.querySelectorAll("[data-filter]").forEach((b) =>
  b.addEventListener("click", () => {
    active = b.dataset.filter;
    document
      .querySelectorAll("[data-filter]")
      .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    filter();
  }),
);
$("#search").addEventListener("input", filter);

$("#reset").addEventListener("click", () => {
  $("#search").value = "";
  $('[data-filter="all"]').click();
  $("#search").focus();
});
filter();
let printDetails = [];
addEventListener("beforeprint", () => {
  printDetails = [...document.querySelectorAll("details")].filter((el) => !el.open);
  printDetails.forEach((el) => (el.open = true));
});
addEventListener("afterprint", () => printDetails.forEach((el) => (el.open = false)));
