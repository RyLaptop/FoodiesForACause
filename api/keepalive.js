// Runs once a day (see vercel.json). Supabase pauses free projects after about 7 quiet days, which takes every form
// on the site offline (it happened in December 2026). A few small database reads a day keep it awake.
// Uses the same public key as the site and only reads the sign-up counters. No personal data.
const SB = "https://rtzmvgpomudzxumlnmyh.supabase.co", KEY = "sb_publishable_GX60hLmCo8t7SU48Zkee1w_gr79c7MJ";
module.exports = async (req, res) => {
  const date = new Date().toISOString().slice(0, 10), status = [];
  for (const fn of ["ftv_signup_counts", "ftv_rsvp_total", "ftv_signup_counts", "ftv_rsvp_total", "ftv_signup_counts"]) {
    try {
      const r = await fetch(SB + "/rest/v1/rpc/" + fn, {
        method: "POST",
        headers: {apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json"},
        body: JSON.stringify({p_date: date})
      });
      status.push(r.status);
    } catch (e) { status.push(0); }
  }
  const ok = status.every(s => s === 200);
  res.setHeader("Cache-Control", "no-store");
  res.status(ok ? 200 : 500).json({ok, status});
};
