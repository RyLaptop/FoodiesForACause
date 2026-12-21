// The publishable key is public by design: RLS lets it insert into officer_applications and nothing else.
const SB = "https://rtzmvgpomudzxumlnmyh.supabase.co", KEY = "sb_publishable_GX60hLmCo8t7SU48Zkee1w_gr79c7MJ";
const $ = id => document.getElementById(id);
const say = (t, ok) => { const m = $("msg"); m.textContent = t; m.className = "form-msg " + (ok ? "ok" : "err"); };
const RANKS = ["ftv_rank", "social_rank", "fundraising_rank", "outreach_rank"];
// "Equally interested" turns off the four rank dropdowns.
$("equal").addEventListener("change", () => RANKS.forEach(r => { $(r).disabled = $("equal").checked; if ($("equal").checked) $(r).value = ""; }));
$("af").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, d = new FormData(f);
  if (d.get("website")) return; // honeypot
  const v = k => (d.get(k) || "").trim();
  const name = v("name"), email = v("email"), phone = v("phone");
  if (name.length < 2) return say("Please enter your full name.");
  if (!/^[^@\s]+@([a-z0-9-]+\.)*tamu\.edu$/i.test(email)) return say("Please enter your TAMU email (it ends in tamu.edu).");
  if (phone.replace(/\D/g, "").length < 10) return say("Please enter a valid phone number.");
  const equal = $("equal").checked, ranks = RANKS.map(r => Number(d.get(r)) || null);
  if (!equal && (ranks.includes(null) || new Set(ranks).size !== 4)) return say("Rank the four positions 1, 2, 3 and 4 with no repeats, or check that you are equally interested in all four.");
  for (const [k, label] of [["leadership_experience", "past leadership experience"], ["relevant_experience", "relevant experience"], ["why_officer", "why you want to be an officer"]])
    if (v(k).length < 2) return say("Please answer the question about " + label + ".");
  const yn = ["has_car", "has_kitchen", "gpa_above_25", "hours_10_next_semester", "can_attend_meetings"];
  if (yn.some(k => !d.get(k))) return say("Please answer every yes or no question.");
  if (!d.get("grad_semester") || !d.get("grad_year")) return say("Please select your graduation semester and year.");
  const hours = Number(d.get("hours_per_week"));
  if (!(hours >= 1 && hours <= 80)) return say("Please enter hours per week from 1 to 80.");
  if (v("favorite_food").length < 2) return say("Please tell us your favorite food.");
  const body = {
    name, email, phone, equal_interest: equal,
    ftv_rank: equal ? null : ranks[0], social_rank: equal ? null : ranks[1], fundraising_rank: equal ? null : ranks[2], outreach_rank: equal ? null : ranks[3],
    leadership_experience: v("leadership_experience"), relevant_experience: v("relevant_experience"), why_officer: v("why_officer"),
    graduation: d.get("grad_semester") + " " + d.get("grad_year"), hours_per_week: hours, favorite_food: v("favorite_food")
  };
  yn.forEach(k => { body[k] = d.get(k) === "yes"; });
  const btn = $("go"); btn.disabled = true; say("");
  try {
    const r = await fetch(SB + "/rest/v1/officer_applications", {
      method: "POST",
      headers: {apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json", Prefer: "return=minimal"},
      body: JSON.stringify(body)
    });
    if (r.ok) { f.reset(); RANKS.forEach(x => { $(x).disabled = false; }); say("Thank you! Your application was submitted. We will be in touch.", true); }
    else say("Something went wrong. Please try again.");
  } catch (err) { say("Network error. Please try again."); }
  btn.disabled = false;
});

// Position description buttons: click to open, click again to close, one open at a time.
document.querySelectorAll("[data-pos]").forEach(b => b.addEventListener("click", () => {
  const open = b.getAttribute("aria-expanded") !== "true";
  document.querySelectorAll("[data-pos]").forEach(x => { x.setAttribute("aria-expanded", "false"); $("pos-" + x.dataset.pos).hidden = true; });
  if (open) { b.setAttribute("aria-expanded", "true"); $("pos-" + b.dataset.pos).hidden = false; }
}));
