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
      alt: "Bobamama archival character card",
      phrase: "阿嬤 (a-má) · Tone 2",
      focus: "Falling pitch & warm stall greetings",
      unlock: "Open · Chapter 1",
      locked: false,
    },
    learner: {
      no: "NO. 02",
      role: "The Heritage Visitor",
      art: "assets/cards/card_aming.webp",
      alt: "A-Ming archival character card",
      phrase: "食飽未 (tsia̍h-pá--bē) · Sandhi",
      focus: "Closing the hear-to-speak gap at the counter",
      unlock: "Open · Chapter 1",
      locked: false,
    },
    auntie: {
      no: "NO. 03",
      role: "The Alleyway Neighbor",
      art: "assets/cards/card_auntie.webp",
      alt: "Auntie Lin sealed character card",
      phrase: "好食 (hó-tsia̍h) · Market Talk",
      focus: "Night-market snacks & lively neighborhood banter",
      unlock: "Locked · Finish Chapter 1 to open",
      locked: true,
    },
    driver: {
      no: "NO. 04",
      role: "The Scooter Regular",
      art: "assets/cards/card_uncle.webp",
      alt: "Uncle Chen sealed character card",
      phrase: "歹勢 (pháinn-sè) · Tone Sandhi",
      focus: "Everyday street idioms & rapid tone chains",
      unlock: "Locked · Master 2 sandhi pairs to open",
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
  var castButtons = document.querySelectorAll(".cast-btn");

  function showDossier(key) {
    if (!Object.hasOwn(dossiers, key)) return;
    var d = dossiers[key];
    if (castDossier) castDossier.setAttribute("data-locked", d.locked ? "true" : "false");
    if (dossierNo) dossierNo.textContent = d.no;
    if (dossierArt) {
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
    castButtons.forEach(function (b) {
      if (b && b.classList) {
        b.classList.toggle("is-active", b.getAttribute("data-who") === key);
      }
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

  castButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-who");
      if (typeof key !== "string" || !Object.hasOwn(lines, key)) return;
      var open = btn.getAttribute("data-open") === "true";
      if (!open) {
        speak(key);
        return;
      }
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
  var joined = false;

  if (form && email) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!email.value || (typeof email.checkValidity === "function" && !email.checkValidity())) {
        if (thanks) thanks.hidden = true;
        if (typeof email.focus === "function") email.focus();
        if (typeof email.reportValidity === "function") email.reportValidity();
        return;
      }
      if (thanks) thanks.hidden = false;
      var thanksMsg = document.getElementById("thanks-msg");
      if (thanksMsg) {
        thanksMsg.textContent =
          "Saved you a seat at the stall! (Prototype: nothing was sent.)";
      }
      if (!joined) {
        joined = true;
        addPearls(5);
      }
    });
  }
})();
