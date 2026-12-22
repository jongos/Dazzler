import { choices } from "./clarity.mjs";
import { createOutput } from "./runtime.mjs";
import { join } from "node:path";
import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { prepareRefinement, resolveRefinement } from "./refinement.mjs";

export function dashboard() {
  const metrics = Array.from({ length: 10 }, (_, i) => {
    const n = i + 1;
    const r = prepareRefinement({}, resolveRefinement({ variance: n, density: n, motion: n }));
    return [r.typography.maxRatio, r.spacing[4], r.motion.normal];
  });
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<title>Dazzler Design Controls</title>
<style>
select,summary{font:inherit;min-height:44px}select{width:100%;margin-bottom:1rem}summary{cursor:pointer}body{margin:6vw auto;padding:0 5vw;max-width:58rem;background:#f4f3ed;color:#122d28;font:1rem/1.5 system-ui}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr));gap:2rem}
section{background:white;padding:1.5rem;border-radius:1rem}label,input{display:block;width:100%}
input{height:44px;margin:0 0 1rem;accent-color:#00644c}output{float:right}
button,a{display:inline-block;padding:.8rem 1rem;border:0;background:#134e40;color:white;font:inherit;border-radius:.5rem;cursor:pointer}
article{background:#e2f99a;padding:var(--space,1rem);display:grid;gap:var(--space,1rem);align-content:center;border-radius:1rem}
strong{font:700 var(--size,2rem)/1.1 Georgia}article button{transition:transform var(--time,0ms)}
article button:is(:hover,:focus-visible,:active){transform:translateY(-5px)}
@media(prefers-reduced-motion:reduce){article button{transition:none;transform:none!important}}
</style>
<h1>Design Controls</h1><p>Leave any slider at Auto for Dazzler to decide. The sample uses illustrative defaults.</p>
<main><section>${["Type contrast", "Density", "Motion"].map((label, i) => "<label>" + label + ' <output></output><input type="range" min="0" max="10" value="0" id="' + ["variance", "density", "motion"][i] + '"></label>').join("")}
<details><summary>Communication</summary>
${Object.entries(choices)
  .map(
    ([key, values], i) =>
      "<label>" +
      [
        "Copy length",
        "Audience familiarity",
        "Information visibility",
        "Visual expression",
        "Guidance",
      ][i] +
      ' <select id="' +
      key +
      '"><option value="auto">Auto</option>' +
      values.map((v) => "<option>" + v + "</option>").join("") +
      "</select></label>",
  )
  .join("")}
</details><button id="clear">Reset</button> <a id="save" download="preferences.json">Save Settings</a></section>
<article><small>SAMPLE / SATURDAY</small><strong>Print Workshop</strong><span>Make your first two-color print in the garden studio.</span><button>Hover or Focus to Preview Motion</button></article></main>
<p>Share the saved file with Dazzler to apply your preferences. This page works offline and leaves your project unchanged.</p>
<script>
const rows=${JSON.stringify(metrics)}, inputs=[...document.querySelectorAll("input")], preview=document.querySelector("article");
function update(){
const settings={};
inputs.forEach((input,i)=>{
 const n=Number(input.value), val=n?rows[n-1][i]:null;
 settings[input.id]=n||"auto";
 const text=n?n+" / "+val+["×","rem","ms"][i]:"Auto";
 input.previousElementSibling.textContent=text;
 input.setAttribute("aria-valuetext",text);
 preview.style.setProperty(["--size","--space","--time"][i],n?[val**3+"rem",val+"rem",val+"ms"][i]:"");
});
const prefs={};
document.querySelectorAll("select").forEach(s=>{if(s.value!=="auto")prefs[s.id]=s.value});
if(Object.keys(prefs).length)settings.communication=prefs;
preview.querySelector("span").textContent=prefs.length==="Brief"?"Two-color printmaking":prefs.length==="Detailed"?"Explore two-color printmaking in the garden studio and take your finished piece home.":"Make your first two-color print in the garden studio.";
document.querySelector("#save").href="data:application/json,"+encodeURIComponent(JSON.stringify(settings));
}
document.querySelector("#clear").onclick=()=>{inputs.forEach(x=>x.value=0);document.querySelectorAll("select").forEach(s=>s.value="auto");update()};
document.addEventListener("input",update);update();
</script></html>`;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.length !== 3) throw Error("Provide a new local folder");
  await writeFile(join(await createOutput(process.argv[2]), "controls.html"), dashboard(), {
    flag: "wx",
  });
}
