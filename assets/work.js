/* Sessions and Radio pages: recording lists, single bottom player, YouTube embeds.
   Audio and video are mutually exclusive: starting one pauses the other. */
(function () {
  "use strict";

  var ICON_PLAY = '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path fill="currentColor" d="M7 4.5v15l13-7.5z"/></svg>';
  var ICON_PAUSE = '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path fill="currentColor" d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';

  var recs = sortedRecordings();
  var byId = {};
  recs.forEach(function (r) { r.id = recId(r); byId[r.id] = r; });
  var lists = {
    music: recs.filter(function (r) { return r.type === "music"; }),
    interview: recs.filter(function (r) { return r.type === "interview"; })
  };

  function node(id, tag) { return document.getElementById(id) || document.createElement(tag || "div"); }
  var audio = document.getElementById("audio") || new Audio();
  var player = node("player");
  var ppBtn = node("pp", "button");
  var pTitle = node("pTitle");
  var pSub = node("pSub");
  var seek = node("seek", "input");
  var curEl = node("cur");
  var durEl = node("dur");

  var currentId = null;

  /* ---------------- render lists ---------------- */

  function rowHTML(r) {
    var tags = r.tags ? esc(r.tags) : "";
    var sub = fmtDate(r.date) + (tags ? " · " + tags : "");
    return (
      '<li class="rec" id="' + r.id + '" data-id="' + r.id + '">' +
        '<div class="rec-main">' +
          '<span class="rec-date">' + fmtDate(r.date) + "</span>" +
          '<div class="rec-name"><div class="rec-title">' + esc(r.title) + '</div>' +
            '<div class="rec-sub">' + sub + "</div></div>" +
          '<span class="rec-tags">' + tags + "</span>" +
          '<div class="rec-actions">' +
            '<button class="chip chip-play" type="button" data-play="' + r.id + '" aria-label="Play ' + esc(r.title) + '">' +
              ICON_PLAY + "<span>Play</span></button>" +
            (r.youtube
              ? '<button class="chip" type="button" data-watch="' + r.id + '" aria-expanded="false" aria-label="Watch video for ' + esc(r.title) + '">Watch</button>'
              : "") +
          "</div>" +
        "</div>" +
        (r.youtube ? '<div class="rec-video" hidden><div class="embed"></div></div>' : "") +
      "</li>"
    );
  }

  function renderList(elId, items) {
    var el = document.getElementById(elId);
    if (!el) { return; }
    if (!items.length) {
      el.outerHTML = '<p class="empty-note">Nothing here yet.</p>';
      return;
    }
    el.innerHTML = items.map(rowHTML).join("");
    el.addEventListener("click", function (e) {
      var p = e.target.closest("[data-play]");
      if (p) { playRec(p.getAttribute("data-play")); return; }
      var w = e.target.closest("[data-watch]");
      if (w) { toggleWatch(w.getAttribute("data-watch")); }
    });
  }

  renderList("musicList", lists.music);
  renderList("interviewList", lists.interview);

  /* ---------------- audio ---------------- */

  function safePlay() {
    var p = audio.play();
    if (p && p.catch) { p.catch(function () {}); }
  }

  function fmtTime(t) {
    if (!isFinite(t)) { return "0:00"; }
    var m = Math.floor(t / 60);
    var s = Math.floor(t % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function syncUI() {
    document.querySelectorAll(".rec").forEach(function (li) {
      var on = li.id === currentId;
      var playing = on && !audio.paused;
      li.classList.toggle("is-current", on);
      li.classList.toggle("is-playing", playing);
      var b = li.querySelector("[data-play]");
      if (b) {
        b.innerHTML = (playing ? ICON_PAUSE : ICON_PLAY) + "<span>" + (playing ? "Pause" : "Play") + "</span>";
        b.setAttribute("aria-pressed", playing ? "true" : "false");
      }
    });
    ppBtn.innerHTML = audio.paused ? ICON_PLAY : ICON_PAUSE;
    ppBtn.setAttribute("aria-label", audio.paused ? "Play" : "Pause");
  }

  function setMediaSession(r) {
    if (!("mediaSession" in navigator) || typeof MediaMetadata === "undefined") { return; }
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: r.title,
        artist: "Recorded and mixed by Ryan Mercer",
        album: r.type === "interview" ? "WSUM 91.7 FM Interviews" : "WSUM Snake Sessions"
      });
      navigator.mediaSession.setActionHandler("play", function () { resumeAudio(); });
      navigator.mediaSession.setActionHandler("pause", function () { audio.pause(); });
    } catch (e) { /* optional feature */ }
  }

  function resumeAudio() {
    pauseVideo();
    safePlay();
  }

  function playRec(id) {
    var r = byId[id];
    if (!r) { return; }
    if (currentId === id) {
      if (audio.paused) { resumeAudio(); } else { audio.pause(); }
      return;
    }
    pauseVideo();
    currentId = id;
    audio.src = encodeURI("recordings/" + r.file);
    safePlay();
    player.hidden = false;
    document.body.classList.add("has-player");
    pTitle.textContent = r.title;
    pSub.textContent = fmtDate(r.date) + (r.tags ? " · " + r.tags : "");
    seek.value = 0;
    seek.style.setProperty("--p", "0%");
    curEl.textContent = "0:00";
    durEl.textContent = "0:00";
    setMediaSession(r);
    syncUI();
  }

  ppBtn.addEventListener("click", function () {
    if (!currentId) { return; }
    if (audio.paused) { resumeAudio(); } else { audio.pause(); }
  });

  audio.addEventListener("play", function () { pauseVideo(); syncUI(); });
  audio.addEventListener("pause", syncUI);
  audio.addEventListener("error", function () {
    var r = byId[currentId];
    pSub.textContent = "Could not load this recording.";
    if (r) { /* keep title so it is clear which one failed */ }
    syncUI();
  });
  audio.addEventListener("loadedmetadata", function () { durEl.textContent = fmtTime(audio.duration); });
  audio.addEventListener("ended", function () {
    var list = byId[currentId] && byId[currentId].type === "interview" ? lists.interview : lists.music;
    var idx = list.findIndex(function (r) { return r.id === currentId; });
    if (idx > -1 && idx < list.length - 1) { playRec(list[idx + 1].id); } else { syncUI(); }
  });

  var scrubbing = false;
  seek.addEventListener("pointerdown", function () { scrubbing = true; });
  document.addEventListener("pointerup", function () { scrubbing = false; });
  seek.addEventListener("input", function () {
    seek.style.setProperty("--p", seek.value / 10 + "%");
    if (isFinite(audio.duration)) {
      audio.currentTime = (seek.value / 1000) * audio.duration;
      curEl.textContent = fmtTime(audio.currentTime);
    }
  });
  audio.addEventListener("timeupdate", function () {
    if (!scrubbing && isFinite(audio.duration) && audio.duration > 0) {
      var v = (audio.currentTime / audio.duration) * 1000;
      seek.value = v;
      seek.style.setProperty("--p", v / 10 + "%");
    }
    curEl.textContent = fmtTime(audio.currentTime);
  });

  /* ---------------- video ---------------- */

  var ytState = "idle";
  var ytQueue = [];
  var activeVideo = null;

  function loadYT(cb) {
    if (window.YT && window.YT.Player) { cb(true); return; }
    ytQueue.push(cb);
    if (ytState === "loading") { return; }
    ytState = "loading";
    window.onYouTubeIframeAPIReady = function () {
      ytState = "ready";
      ytQueue.splice(0).forEach(function (f) { f(true); });
    };
    var s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.async = true;
    s.onerror = function () {
      ytState = "failed";
      ytQueue.splice(0).forEach(function (f) { f(false); });
    };
    document.head.appendChild(s);
  }

  function plainIframe(target, id, start, title) {
    var f = document.createElement("iframe");
    f.src = "https://www.youtube.com/embed/" + id + "?autoplay=1&rel=0&playsinline=1" + (start ? "&start=" + start : "");
    f.title = title;
    f.setAttribute("allow", "autoplay; encrypted-media; picture-in-picture; fullscreen");
    f.setAttribute("allowfullscreen", "");
    f.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    target.replaceWith(f);
  }

  function openVideo(embed, id, start, title, ui) {
    closeVideo();
    audio.pause();
    ui.open();
    embed.innerHTML = "<div></div>";
    var target = embed.firstChild;
    var v = { embed: embed, ui: ui, player: null };
    activeVideo = v;
    loadYT(function (ok) {
      if (activeVideo !== v) { return; }
      if (!ok) { plainIframe(target, id, start, title); return; }
      v.player = new YT.Player(target, {
        videoId: id,
        playerVars: { autoplay: 1, rel: 0, playsinline: 1, start: start || 0 },
        events: {
          onStateChange: function (e) {
            if (e.data === 1) { audio.pause(); }
          }
        }
      });
    });
  }

  function closeVideo() {
    if (!activeVideo) { return; }
    var v = activeVideo;
    activeVideo = null;
    try { if (v.player && v.player.destroy) { v.player.destroy(); } } catch (e) { /* already gone */ }
    v.embed.innerHTML = "";
    v.ui.close();
  }

  function pauseVideo() {
    try {
      if (activeVideo && activeVideo.player && activeVideo.player.pauseVideo) { activeVideo.player.pauseVideo(); }
    } catch (e) { /* player not ready */ }
  }

  function toggleWatch(id) {
    var r = byId[id];
    var li = document.getElementById(id);
    if (!r || !li) { return; }
    var panel = li.querySelector(".rec-video");
    var btn = li.querySelector("[data-watch]");
    var embed = panel.querySelector(".embed");
    if (activeVideo && activeVideo.embed === embed) { closeVideo(); return; }
    openVideo(embed, r.youtube, 0, r.title + " video", {
      open: function () { panel.hidden = false; btn.textContent = "Hide"; btn.setAttribute("aria-expanded", "true"); },
      close: function () { panel.hidden = true; btn.textContent = "Watch"; btn.setAttribute("aria-expanded", "false"); }
    });
  }

  /* ---------------- featured video ---------------- */

  var F = FEATURED;
  if (document.getElementById("facade")) {
  var facade = document.getElementById("facade");
  var facadeImg = document.getElementById("facadeImg");
  var featEmbed = document.getElementById("featEmbed");
  document.getElementById("featTitle").textContent = F.title;
  document.getElementById("featSub").textContent = F.subtitle;
  facadeImg.src = "https://img.youtube.com/vi/" + F.youtube + "/maxresdefault.jpg";
  facadeImg.onerror = function () {
    facadeImg.onerror = null;
    facadeImg.src = "https://img.youtube.com/vi/" + F.youtube + "/hqdefault.jpg";
  };
  facade.addEventListener("click", function () {
    openVideo(featEmbed, F.youtube, F.start, F.title, {
      open: function () { facade.hidden = true; featEmbed.hidden = false; },
      close: function () { facade.hidden = false; featEmbed.hidden = true; }
    });
  });
  }

  /* ---------------- jump to a recording from the home page or a link ---------------- */

  if (location.hash) {
    var t = document.getElementById(location.hash.slice(1));
    if (t && t.classList.contains("rec")) {
      t.scrollIntoView({ block: "center" });
      t.classList.add("flash");
      setTimeout(function () { t.classList.remove("flash"); }, 2500);
    }
  }

  syncUI();
})();
