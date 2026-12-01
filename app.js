(function () {
  "use strict";

  function still() {
    return !!(
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  var pearls = 0;
  var pearlEl = document.getElementById("pearls");
  var hud = document.querySelector(".hud");

  function addPearls(n) {
    pearls += n;
    if (pearlEl) pearlEl.textContent = String(pearls);
    if (hud && hud.classList) {
      hud.classList.remove("pop");
      if (!still()) {
        void hud.offsetWidth;
        hud.classList.add("pop");
      }
    }
  }

  var lines = {
    grandma: [
      "Come sit. Order a drink. We'll fix your tones between customers.",
      "You understand every word. Now answer me — rising or falling?",
      "Five minutes a day in the shop beats a year of silent understanding.",
    ],
    learner: [
      "I grew up hearing Taiwanese. Speaking still feels scary.",
      "Yesterday I unlocked Auntie's snack chat. Still locked for you!",
      "Tone 2 is my nemesis. Grandma keeps making me sigh it out.",
    ],
    auntie: ["Come back after a few chapters — Auntie Lin's lane isn't open yet."],
    driver: ["Uncle Chen drives the delivery scooter. His stories unlock later."],
  };
  var names = {
    grandma: "Bobamama",
    learner: "A-Ming",
    auntie: "Auntie Lin",
    driver: "Uncle Chen",
  };
  var dossiers = {
    grandma: {
      no: "NO. 01",
      role: "The Stall Keeper",
      art: "assets/cards/card_bobamama.webp",
      alt: "Bobamama character card",
      phrase: "阿嬤 (a-má) · Tone 2",
      focus: "Falling pitch & warm stall greetings",
      unlock: "Open · Chapter 1",
      locked: false,
    },
    // shortcut: A-Ming has no v0.3 card art yet (art ""), the card shows a placeholder; add assets/cards/card_aming.webp and set art.
    learner: {
      no: "NO. 02",
      role: "The Heritage Visitor",
      art: "",
      alt: "",
      phrase: "食飽未 (tsia̍h-pá--bē) · Sandhi",
      focus: "Closing the hear-to-speak gap at the counter",
      unlock: "Open · Chapter 1",
      locked: false,
    },
    auntie: {
      no: "NO. 03",
      role: "The Alleyway Neighbor",
      art: "assets/cards/card_auntie.webp",
      alt: "Auntie Lin character card, sealed",
      phrase: "好食 (hó-tsia̍h) · Market Talk",
      focus: "Night-market snacks & lively neighborhood banter",
      unlock: "Sealed · Chapter 2",
      locked: true,
    },
    driver: {
      no: "NO. 04",
      role: "The Scooter Regular",
      art: "assets/cards/card_uncle.webp",
      alt: "Uncle Chen character card, sealed",
      phrase: "歹勢 (pháinn-sè) · Tone Sandhi",
      focus: "Everyday street idioms & rapid tone chains",
      unlock: "Sealed · Chapter 3",
      locked: true,
    },
  };
  var idx = {};
  var who = document.getElementById("who");
  var say = document.getElementById("say");
  var bubble = document.getElementById("bubble");
  var castDossier = document.getElementById("cast-dossier");
  var dossierCard = document.getElementById("dossier-card");
  var dossierNo = document.getElementById("dossier-no");
  var dossierArt = document.getElementById("dossier-art");
  var dossierName = document.getElementById("dossier-name");
  var dossierRole = document.getElementById("dossier-role");
  var dossierPhrase = document.getElementById("dossier-phrase");
  var dossierFocus = document.getElementById("dossier-focus");
  var dossierUnlock = document.getElementById("dossier-unlock");
  var castBtns = document.querySelectorAll(".cast-btn");

  function showDossier(key) {
    if (!Object.hasOwn(dossiers, key)) return;
    var d = dossiers[key];
    if (castDossier) {
      castDossier.setAttribute("data-locked", d.locked ? "true" : "false");
      castDossier.setAttribute("data-placeholder", d.art ? "false" : "true");
    }
    if (dossierNo) dossierNo.textContent = d.no;
    if (dossierArt && d.art) {
      dossierArt.setAttribute("src", d.art);
      dossierArt.setAttribute("alt", d.alt);
    }
    if (dossierName) dossierName.textContent = Object.hasOwn(names, key) ? names[key] : key;
    if (dossierRole) dossierRole.textContent = d.role;
    if (dossierPhrase) dossierPhrase.textContent = d.phrase;
    if (dossierFocus) dossierFocus.textContent = d.focus;
    if (dossierUnlock) dossierUnlock.textContent = d.unlock;
    if (dossierCard && dossierCard.classList) {
      dossierCard.classList.remove("flip");
      if (!still()) {
        void dossierCard.offsetWidth;
        dossierCard.classList.add("flip");
      }
    }
    castBtns.forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-who") === key);
    });
  }

  function speak(key) {
    if (typeof key !== "string" || !Object.hasOwn(lines, key)) return;
    var list = lines[key];
    if (!Array.isArray(list) || list.length === 0) return;
    var i = Object.hasOwn(idx, key) ? idx[key] : 0;
    idx[key] = (i + 1) % list.length;
    if (who) who.textContent = Object.hasOwn(names, key) ? names[key] : key;
    if (say) say.textContent = list[i] || "";
    if (bubble && bubble.classList) {
      bubble.classList.remove("swap");
      if (!still()) {
        void bubble.offsetWidth;
        bubble.classList.add("swap");
      }
    }
    showDossier(key);
  }

  castBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-who");
      if (typeof key !== "string" || !Object.hasOwn(lines, key)) return;
      var open = btn.getAttribute("data-open") === "true";
      if (!open) {
        speak(key);
        return;
      }
      castBtns.forEach(function (other) {
        if (other.getAttribute("data-open") === "true") {
          other.setAttribute("aria-pressed", other === btn ? "true" : "false");
        }
      });
      speak(key);
      addPearls(1);
    });
  });

  var paths = {
    flat: "M70,46 C130,44 220,48 300,50",
    rise: "M70,134 C140,132 220,92 300,62",
    fall: "M70,50 C150,56 220,128 300,154",
  };
  var res = {
    flat: [
      "Close, but your voice stayed up.",
      'Tone 1 stays high and flat. "má" starts high and then slides down. Let it fall.',
      "bad",
    ],
    rise: [
      "Tone 5 → try falling.",
      'Your voice went up, like a question. "má" starts high and slides down, like a sigh.',
      "bad",
    ],
    fall: [
      "Perfect fall. That's tone 2!",
      "That's how you say grandma. +3 pearls for you.",
      "good",
    ],
  };
  var tp = document.getElementById("try-path");
  var verdict = document.getElementById("verdict");
  var chips = document.querySelectorAll(".chip");

  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      var k = c.getAttribute("data-try");
      if (typeof k !== "string" || !Object.hasOwn(paths, k) || !Object.hasOwn(res, k)) {
        return;
      }
      chips.forEach(function (x) {
        x.setAttribute("aria-pressed", x === c ? "true" : "false");
      });
      if (tp) {
        tp.setAttribute("d", paths[k]);
        tp.style.opacity = "1";
        tp.style.strokeDasharray = "1";
        tp.style.strokeDashoffset = "0";
        tp.style.animation = "none";
        if (!still()) {
          void tp.getBoundingClientRect();
          tp.style.animation = "draw .9s ease-out both";
        }
      }
      var vTitle = document.getElementById("v-title");
      var vBody = document.getElementById("v-body");
      if (vTitle) vTitle.textContent = res[k][0];
      if (vBody) vBody.textContent = res[k][1];
      if (verdict) {
        verdict.setAttribute("data-state", res[k][2]);
        if (verdict.classList) {
          verdict.classList.remove("anim");
          if (!still()) {
            void verdict.offsetWidth;
            verdict.classList.add("anim");
          }
        }
      }
      if (k === "fall") addPearls(3);
    });
  });

  var form = document.getElementById("signup");
  var thanks = document.getElementById("thanks");
  var email = document.getElementById("email");
  var btn = document.getElementById("signup-btn");
  var joined = false;

  var messages = {
    joined: "You're on the list! We'll email you when early access opens.",
    duplicate: "You're already on the list. No need to sign up twice.",
    invalid: "That email doesn't look right. Please check it and try again.",
    limited: "Too many tries. Please wait a bit and try again.",
    error: "Something went wrong. Please try again later.",
  };

  function show(code) {
    var ok = code === "joined" || code === "duplicate";
    if (!Object.hasOwn(messages, code)) code = "error";
    if (thanks) {
      thanks.hidden = false;
      thanks.setAttribute("data-state", ok ? "ok" : "bad");
      thanks.setAttribute("role", "status");
    }
    var thanksMsg = document.getElementById("thanks-msg");
    if (thanksMsg) thanksMsg.textContent = messages[code];
    if (code === "joined" && !joined) {
      joined = true;
      addPearls(5);
    }
  }

  // No-JS form posts come back as /?waitlist=<code>#waitlist.
  var back = /[?&]waitlist=(\w+)/.exec(window.location.search || "");
  if (back && thanks) show(back[1]);

  if (form && email) {
    form.addEventListener("submit", function (e) {
      // Without fetch, let the browser post the form natively.
      if (typeof fetch !== "function") return;
      e.preventDefault();
      if (!email.value || (typeof email.checkValidity === "function" && !email.checkValidity())) {
        if (thanks) thanks.hidden = true;
        if (typeof email.focus === "function") email.focus();
        if (typeof email.reportValidity === "function") email.reportValidity();
        return;
      }
      var hp = document.getElementById("website");
      if (btn) btn.disabled = true;
      fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email: email.value, website: hp ? hp.value : "" }),
      })
        .then(function (res) {
          return res.json().then(
            function (data) {
              return { res: res, data: data };
            },
            function () {
              return { res: res, data: {} };
            }
          );
        })
        .then(function (r) {
          if (r.res.ok && r.data && r.data.status) return show(r.data.status);
          if (r.res.status === 400) return show("invalid");
          if (r.res.status === 429) return show("limited");
          show("error");
        })
        .catch(function () {
          show("error");
        })
        .then(function () {
          if (btn) btn.disabled = false;
        });
    });
  }})();
