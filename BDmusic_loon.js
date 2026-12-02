// Qishui splash cleanup for Loon, adapted from BDmusic (Egern) logic.
(function () {
  var url = ($request && $request.url) || "";
  var body = ($response && $response.body) || "";
  if (!body) return $done({});

  var o;
  try {
    o = JSON.parse(body);
  } catch (e) {
    return $done({});
  }
  if (!o || typeof o !== "object") return $done({});

  var changed = false;

  if (/\/luna\/advert\/splash\/(brand|launch)\/retrieve/.test(url)) {
    if (Array.isArray(o.launches) && o.launches.length !== 0) {
      o.launches = [];
      changed = true;
    }
    return changed ? $done({ body: JSON.stringify(o) }) : $done({});
  }

  if (/\/luna\/ads\/config/.test(url)) {
    if (Array.isArray(o.ad_unit_configs)) {
      for (var i = 0; i < o.ad_unit_configs.length; i++) {
        var cfg = o.ad_unit_configs[i];
        if (!cfg || typeof cfg !== "object") continue;
        var scene = cfg.ad_supported_scene;
        if (!scene || scene.ad_type !== 1) continue;
        if (typeof cfg.show_time_ms === "number" && cfg.show_time_ms !== 0) {
          cfg.show_time_ms = 0;
          changed = true;
        }
        if (typeof cfg.cold_realtime_load_timeout_ms === "number" && cfg.cold_realtime_load_timeout_ms !== 100) {
          cfg.cold_realtime_load_timeout_ms = 100;
          changed = true;
        }
        if (typeof cfg.hot_realtime_load_timeout_ms === "number" && cfg.hot_realtime_load_timeout_ms !== 100) {
          cfg.hot_realtime_load_timeout_ms = 100;
          changed = true;
        }
        if (typeof cfg.freq_per_day === "number" && cfg.freq_per_day !== 0) {
          cfg.freq_per_day = 0;
          changed = true;
        }
        if (Array.isArray(cfg.ad_sources) && cfg.ad_sources.length !== 0) {
          cfg.ad_sources = [];
          changed = true;
        }
      }
    }
    if (o.splash_config && typeof o.splash_config === "object") {
      if (Array.isArray(o.splash_config.adn_groups) && o.splash_config.adn_groups.length !== 0) {
        o.splash_config.adn_groups = [];
        changed = true;
      }
      var dsp = o.splash_config.dsp_config;
      if (dsp && typeof dsp === "object" && Array.isArray(dsp.dsp_list) && dsp.dsp_list.length !== 0) {
        dsp.dsp_list = [];
        changed = true;
      }
    }
    return changed ? $done({ body: JSON.stringify(o) }) : $done({});
  }

  return $done({});
})();
