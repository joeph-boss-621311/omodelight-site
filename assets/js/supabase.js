// Initialises the Supabase browser client from config.js.
// If not configured yet, OMD.ready stays false and pages fall back to
// their built-in static content so the site keeps working regardless.
window.OMD = { client: null, ready: false };

(function () {
  const c = window.OMD_CONFIG || {};
  if (c.SUPABASE_URL && c.SUPABASE_ANON_KEY && window.supabase) {
    try {
      window.OMD.client = window.supabase.createClient(c.SUPABASE_URL, c.SUPABASE_ANON_KEY);
      window.OMD.ready = true;
    } catch (e) {
      console.warn('Supabase init failed:', e);
    }
  }
})();
