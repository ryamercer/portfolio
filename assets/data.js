/* ==========================================================================
   EDIT THIS FILE to update the site.

   RESUME
     Change SITE.resume to the exact filename of your resume PDF. The PDF
     sits in the same folder as index.html.

   ADD A RECORDING
     1. Put the .m4a file in the recordings folder.
     2. Add one line to RECORDINGS below. Order does not matter: the site
        sorts by date, newest first.

        type    : "music" or "interview"
        date    : "YYYY-MM-DD" (same as the filename)
        title   : artist or act name as it should appear
        tags    : genres, e.g. "Indie Rock, Power Pop" (can be "")
        file    : exact filename inside the recordings folder
        youtube : video ID from the URL, e.g. youtu.be/mecVL3XZ1Xg is
                  "mecVL3XZ1Xg" (use "" if there is no video yet)

     Every line except the last in the list needs a comma at the end, and
     key names must match exactly (file, not File).
   ========================================================================== */

const SITE = {
  name: "Ryan Mercer",
  resume: "Ryan Mercer Resume Prod Tech v05.pdf"
};

/* The on-air video shown on the Radio page. */
const FEATURED = {
  title: "Behind the Sessions",
  subtitle: "How We Make WSUM Snake Sessions",
  youtube: "THtuTIJxtyc",
  start: 1380
};

const RECORDINGS = [
  { type: "music", date: "2026-12-11", title: "Deep Dive", tags: "Indie Rock, Indie Pop",
    file: "2026-12-11 Deep Dive Master Excerpt.m4a", youtube: "" },

  { type: "music", date: "2026-11-21", title: "Graham Hunt", tags: "Indie Rock, Power Pop",
    file: "2026-11-21 Graham Hunt Master Excerpt.m4a", youtube: "mecVL3XZ1Xg" },
  { type: "music", date: "2026-11-20", title: "Alewives", tags: "Country Rock, Alternative Rock",
    file: "2026-11-20 alewives Master Excerpt.m4a", youtube: "mxvilwtfFJA" },
  { type: "music", date: "2026-11-06", title: "The 4411", tags: "Indie Rock, Garage Rock Revival",
    file: "2026-11-06 The 4411 Master Excerpt.m4a", youtube: "pF-ZG1Kj1kY" },
  { type: "music", date: "2026-10-30", title: "pantherforsale", tags: "Indie Rock, Indie Pop",
    file: "2026-10-30 pantherforsale Master Excerpt.m4a", youtube: "N8zB1qGnTNE" },
  { type: "music", date: "2026-10-21", title: "Poolish", tags: "Indie Rock, Country Rock",
    file: "2026-10-21 Poolish Master Excerpt.m4a", youtube: "ncG-eaK6-d8" },
  { type: "music", date: "2026-10-16", title: "Baby", tags: "Shoegaze, Noise Pop",
    file: "2026-10-16 baby Master Excerpt.m4a", youtube: "_xIQcFk6RdI" },
  { type: "music", date: "2026-10-09", title: "Claire Martine", tags: "Singer-Songwriter, Bedroom Pop",
    file: "2026-10-09 Claire Martine Master Excerpt.m4a", youtube: "WsZw7HDcFWI" },
  { type: "music", date: "2026-09-25", title: "abalone", tags: "Trip Hop, Dream Pop",
    file: "2026-09-25 abalone Master Excerpt.m4a", youtube: "ICe15nan06g" },
  { type: "music", date: "2026-09-18", title: "Hush Now, Sweet Halo", tags: "Shoegaze, Alternative Metal",
    file: "2026-09-18 Hush Now, Sweet Halo Master Excerpt.m4a", youtube: "T1RH2K511uY" },
  { type: "music", date: "2026-09-11", title: "Why Bonnie", tags: "Indie Rock, Indie Pop",
    file: "2026-09-11 Why Bonnie excerpt.m4a", youtube: "J7zWDgCYZp8" },
  { type: "music", date: "2026-08-24", title: "Deadset", tags: "Alternative Rock, Shoegaze",
    file: "2026-08-24 Deadset excerpt.m4a", youtube: "XP4PrzdFpak" },
  { type: "music", date: "2026-08-21", title: "Croix Du Nord", tags: "Indie Folk, Singer-Songwriter",
    file: "2026-08-21 Croix Du Nord excerpt.m4a", youtube: "fXOMPoDchFg" },
  { type: "music", date: "2026-08-14", title: "Charlie Boy", tags: "Indie Rock, Alternative Rock",
    file: "2026-08-14 Charlie Boy excerpt.m4a", youtube: "7SE5BKiljC0" },
  { type: "music", date: "2026-08-07", title: "diog3n3s", tags: "Indie Folk, Singer-Songwriter",
    file: "2026-08-07 diog3n3s excerpt.m4a", youtube: "UYB5IYjAgcY" },
  { type: "music", date: "2026-06-26", title: "Steeplechase", tags: "Indie Pop, Singer-Songwriter",
    file: "2026-06-26 Steeplechase excerpt.m4a", youtube: "dcFNNLd9dW8" },
  { type: "music", date: "2026-06-13", title: "Sapsucker", tags: "Indie Rock, Indie Pop",
    file: "2026-06-13 Sapsucker excerpt.m4a", youtube: "R3ewWeoLWHw" },
  { type: "music", date: "2026-06-03", title: "lightris & sero", tags: "Cloud Rap, Lowend",
    file: "2026-06-03 lightris & sero excerpt.m4a", youtube: "feyz3PxqceQ" },

  { type: "interview", date: "2026-11-21", title: "Graham Hunt", tags: "",
    file: "2026-11-21 Graham Hunt Interview Master Excerpt.m4a", youtube: "" },
  { type: "interview", date: "2026-08-24", title: "Deadset", tags: "",
    file: "2026-08-24 Deadset Interview Master Excerpt.m4a", youtube: "" }
];

/* ------------------------- helpers (no need to edit) ------------------------- */

var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/* Dates are shown as YYYY-MM-DD (UTC). To show a different day than the
   filename, add  shown: "2026-12-12"  to that recording. */
function fmtDate(s) { return s; }

function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function recId(r) {
  var base = (r.date + "-" + r.title).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return r.type === "interview" ? base + "-interview" : base;
}

function sortedRecordings() {
  return RECORDINGS.slice().sort(function (a, b) {
    return b.date.localeCompare(a.date) || a.title.localeCompare(b.title);
  });
}

document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll("[data-resume]").forEach(function (a) {
    a.href = encodeURI(SITE.resume);
  });
});
