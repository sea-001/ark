// Qishui splash cleanup for Loon, adapted from BDmusic (Egern) logic.
(function () {
  var url = ($request && $request.url) || "";
  var body = ($response && $response.body) || "";
  if (!body) return $done({});
  if (!/\/luna\/(advert\/splash\/(brand|launch)\/retrieve|ads\/config)/.test(url)) return $done({});

  var o;
  try {
    o = JSON.parse(body);
  } catch (e) {
    return $done({});
  }
  if (!o || typeof o !== "object") return $done({});

  var changed = false;

  function clearSplashConfig(sc) {
    if (!sc || typeof sc !== "object") return;
    if (Array.isArray(sc.adn_groups) && sc.adn_groups.length !== 0) {
      sc.adn_groups = [];
      changed = true;
    }
    var dsp = sc.dsp_config;
    if (dsp && typeof dsp === "object" && Array.isArray(dsp.dsp_list) && dsp.dsp_list.length !== 0) {
      dsp.dsp_list = [];
      changed = true;
    }
  }

  function walk(node) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (var i = 0; i < node.length; i++) walk(node[i]);
      return;
    }
    if (Array.isArray(node.launches) && node.launches.length !== 0) {
      node.launches = [];
      changed = true;
    }
    var scene = node.ad_supported_scene;
    if (scene && scene.ad_type === 1) {
      if (typeof node.show_time_ms === "number" && node.show_time_ms !== 0) {
        node.show_time_ms = 0;
        changed = true;
      }
      if (typeof node.cold_realtime_load_timeout_ms === "number" && node.cold_realtime_load_timeout_ms !== 100) {
        node.cold_realtime_load_timeout_ms = 100;
        changed = true;
      }
      if (typeof node.hot_realtime_load_timeout_ms === "number" && node.hot_realtime_load_timeout_ms !== 100) {
        node.hot_realtime_load_timeout_ms = 100;
        changed = true;
      }
      if (typeof node.freq_per_day === "number" && node.freq_per_day !== 0) {
        node.freq_per_day = 0;
        changed = true;
      }
      if (Array.isArray(node.ad_sources) && node.ad_sources.length !== 0) {
        node.ad_sources = [];
        changed = true;
      }
    }
    if (node.splash_config) clearSplashConfig(node.splash_config);
    for (var k in node) {
      if (Object.prototype.hasOwnProperty.call(node, k)) walk(node[k]);
    }
  }

  walk(o);
  return changed ? $done({ body: JSON.stringify(o) }) : $done({});
})();
