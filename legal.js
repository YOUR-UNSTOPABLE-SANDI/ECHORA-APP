(function () {
  "use strict";

  const header = document.querySelector(".site-header");
  const main = document.querySelector("#main-content");
  const footer = document.querySelector(".site-footer");
  const agreementDialog = document.querySelector("#agreement-dialog");
  const agreementCheckbox = document.querySelector("#agreement-checkbox");
  const agreementAccept = document.querySelector("#agreement-accept");
  const agreementDecline = document.querySelector("#agreement-decline");
  const reopenAgreement = document.querySelector("#reopen-agreement");

  const policyDialog = document.querySelector("#policy-dialog");
  const policyClose = document.querySelector("#policy-close");
  const policyBody = document.querySelector("#policy-body");
  const policyTabs = Array.from(document.querySelectorAll("[data-policy-tab]"));

  let hasAccepted = false;
  let reopenAgreementAfterPolicy = false;
  let lastPolicyTrigger = null;

  const policyDocs = {
    privacy: {
      title: "Echora Privacy Policy",
      meta: "Last updated: December 23, 2026 — Plain-language summary of how Ask A Echora handles data.",
      sections: [
        {
          heading: "What Echora does",
          paragraphs: [
            "Echora lets visitors leave a thought, discover and respond to other thoughts, and retrieve responses to their own thought with a private access code. The current website does not require an account and does not ask for a name or email address to use these features.",
          ],
        },
        {
          heading: "Information processed",
          list: [
            "Thoughts and replies: Text you submit and its creation time are stored in the Echora database. Thoughts may be shown to other visitors through randomized discovery. Replies are returned when a valid access code is supplied.",
            "Access code: When you leave a thought, Echora generates a random 36-character code and shows it once. The database stores only a SHA-256 hash, not the original code. Anyone who obtains the code may retrieve that thought and its replies.",
            "Visitor token: Your browser creates a random token in local storage to support rate limits and prevent responding to your own thought. The server stores only its hash. Clearing browser storage creates a new token and does not delete stored thoughts or replies.",
            "Preferences: Your browser stores your selected language and theme in local storage.",
            "Abuse-prevention & verification: The API keeps hashed action keys and short-lived rate-limit counters. If repeated writes trigger Cloudflare Turnstile, your browser loads its verification service and sends the token to the API.",
            "Hosting & analytics: The site is hosted on Vercel, uses Supabase for its API and database, and includes Vercel Analytics. The Echora API does not use IP addresses for application rate limits, though hosting, database, analytics, and verification providers may process technical metadata under their own terms.",
          ],
        },
        {
          heading: "Visibility, retention & children",
          paragraphs: [
            "Treat every thought as content that may be read by other visitors. Do not include passwords, contact details, precise locations, financial or identity information, or sensitive personal data.",
            "The current application has no user-facing deletion or editing feature and no configured automatic deletion period for thoughts or replies. The website has no age-verification feature and is not intended for children below the applicable legal minimum age.",
          ],
        },
      ],
    },
    terms: {
      title: "Echora Terms of Use",
      meta: "Last updated: December 23, 2026 — Conditions for accessing and using Ask A Echora.",
      sections: [
        {
          heading: "Using Echora",
          paragraphs: [
            "By using Ask A Echora, you agree to these Terms of Use, the Privacy Policy, and the User Guidelines. Do not use the service if you are not legally permitted to do so where you live.",
            "The current website does not provide user accounts, in-product reporting, or self-service editing or deletion.",
          ],
        },
        {
          heading: "Your content",
          paragraphs: [
            "You remain responsible for the content you submit and must have the rights needed to share it. To operate Echora, you grant permission to store, process, and display your thought in discovery and return replies via the associated access code. This does not transfer ownership of your content.",
            "Do not submit content you expect to remain confidential. The access code is a bearer secret shown once, with no self-service way to change or revoke it.",
          ],
        },
        {
          heading: "Acceptable use",
          list: [
            "Do not harass, threaten, target, or unlawfully discriminate against anyone.",
            "Do not post another person's private or identifying information without permission.",
            "Do not submit unlawful, exploitative, deceptive, or non-consensual content.",
            "Do not spam, automate abusive traffic, interfere with service operation, or evade safety and rate limits.",
            "Do not attempt to access data or access codes that are not yours, or probe or disrupt the API or database.",
          ],
        },
        {
          heading: "Safety, limits & disclaimers",
          paragraphs: [
            "Echora is not an emergency, crisis-support, medical, legal, or counseling service and is not continuously monitored. If someone may be in immediate danger, contact local emergency services or a qualified crisis resource.",
            "The service is provided on an 'as available' basis without guarantees of uninterrupted availability or delivery of a reply.",
          ],
        },
      ],
    },
    guidelines: {
      title: "Echora User Guidelines",
      meta: "Expected community behavior for a quiet, respectful space.",
      sections: [
        {
          heading: "Be considerate",
          list: [
            "Respond with empathy and respect, even when you disagree.",
            "Critique ideas without attacking or humiliating people.",
            "Do not use the service to threaten, harass, bully, stalk, or target someone.",
          ],
        },
        {
          heading: "Protect privacy",
          list: [
            "Do not post passwords, phone numbers, email or home addresses, precise locations, financial or identity details, or private messages.",
            "Do not reveal someone else's identifying or confidential information.",
            "Treat thoughts as potentially visible to other visitors and keep your access code private.",
          ],
        },
        {
          heading: "Keep content safe and lawful",
          paragraphs: [
            "Do not submit unlawful, hateful, exploitative, sexually abusive, non-consensual, or deliberately deceptive content. Do not use Echora to encourage violence or self-harm, distribute malware, or solicit illegal activity.",
          ],
        },
        {
          heading: "Important limitations",
          paragraphs: [
            "Echora is not a crisis, counseling, medical, or emergency-response service and is not continuously monitored. Visitors cannot submit in-product reports or delete their own content; the private moderator dashboard is an operator takedown tool, not a public report queue.",
          ],
        },
      ],
    },
    safety: {
      title: "Safety & Content-Handling Protocol",
      meta: "Last reviewed: December 23, 2026 — Operational transparency & limitations.",
      sections: [
        {
          heading: "Current application capabilities",
          paragraphs: [
            "The current Ask A Echora website has no public reporting button, moderation queue, user blocking, or self-service deletion. A private operator dashboard can delete thoughts, replies, and reviews. This protocol does not imply continuous monitoring or automated moderation.",
          ],
        },
        {
          heading: "Triage priorities",
          list: [
            "1. Credible imminent threats or indications that a person may be in immediate danger.",
            "2. Child exploitation or sexual abuse, non-consensual intimate material, or doxxing.",
            "3. Targeted harassment, threats, or disclosure of sensitive personal information.",
            "4. Spam, service abuse, suspected unauthorized access, or general guideline concerns.",
          ],
        },
        {
          heading: "Emergency & privacy boundaries",
          paragraphs: [
            "Echora cannot reliably identify anonymous visitors and does not provide emergency dispatch. If there is immediate danger, contact local emergency services directly.",
            "Never share an access code in an ordinary support message; anyone with an access code can view the associated thought and replies.",
          ],
        },
      ],
    },
  };

  function setPageInert(inert) {
    [header, main, footer].forEach(function (region) {
      if (!region) return;
      if (inert) {
        region.setAttribute("inert", "");
      } else {
        region.removeAttribute("inert");
      }
    });
  }

  function renderPolicy(key) {
    const doc = policyDocs[key] || policyDocs.privacy;
    policyTabs.forEach(function (tab) {
      const selected = tab.dataset.policyTab === key;
      tab.setAttribute("aria-selected", String(selected));
      tab.classList.toggle("is-active", selected);
    });

    const fragment = document.createDocumentFragment();
    const title = document.createElement("h3");
    title.className = "policy-doc-title";
    title.textContent = doc.title;

    const meta = document.createElement("p");
    meta.className = "policy-doc-meta";
    meta.textContent = doc.meta;

    fragment.append(title, meta);

    doc.sections.forEach(function (section) {
      const block = document.createElement("section");
      block.className = "policy-section";

      const h4 = document.createElement("h4");
      h4.textContent = section.heading;
      block.append(h4);

      if (section.paragraphs) {
        section.paragraphs.forEach(function (text) {
          const p = document.createElement("p");
          p.textContent = text;
          block.append(p);
        });
      }

      if (section.list) {
        const ul = document.createElement("ul");
        section.list.forEach(function (itemText) {
          const li = document.createElement("li");
          li.textContent = itemText;
          ul.append(li);
        });
        block.append(ul);
      }

      fragment.append(block);
    });

    policyBody.replaceChildren(fragment);
    policyBody.scrollTop = 0;
  }

  function openPolicy(key) {
    if (!policyDialog) return;
    lastPolicyTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (agreementDialog && agreementDialog.open) {
      reopenAgreementAfterPolicy = true;
      agreementDialog.close();
    } else {
      reopenAgreementAfterPolicy = false;
    }
    renderPolicy(key || "privacy");
    policyDialog.showModal();
  }

  function closePolicy() {
    if (!policyDialog || !policyDialog.open) return;
    policyDialog.close();
    if (reopenAgreementAfterPolicy && !hasAccepted && agreementDialog) {
      reopenAgreementAfterPolicy = false;
      agreementDialog.showModal();
    } else if (lastPolicyTrigger && typeof lastPolicyTrigger.focus === "function") {
      lastPolicyTrigger.focus();
      lastPolicyTrigger = null;
    }
  }

  function openAgreementGate() {
    if (!agreementDialog) return;
    setPageInert(true);
    if (agreementCheckbox) {
      agreementCheckbox.checked = false;
    }
    if (agreementAccept) {
      agreementAccept.disabled = true;
    }
    if (!agreementDialog.open) {
      agreementDialog.showModal();
    }
  }

  function declineAndExit() {
    if (agreementDialog && agreementDialog.open) {
      agreementDialog.close();
    }
    const exitScreen = document.createElement("div");
    exitScreen.className = "declined-screen";
    const card = document.createElement("div");
    card.className = "declined-card";
    const heading = document.createElement("h1");
    heading.textContent = "Access Declined";
    const msg = document.createElement("p");
    msg.textContent = "You chose not to accept the Ask A Echora Privacy Policy, Terms of Use, and User Guidelines. You may close this tab or leave the site.";
    card.append(heading, msg);
    exitScreen.append(card);
    document.body.replaceChildren(exitScreen);

    try {
      window.location.replace("about:blank");
    } catch {
      // Fallback locked exit screen already rendered above.
    }
  }

  if (agreementDialog) {
    agreementDialog.addEventListener("cancel", function (event) {
      event.preventDefault();
    });

    if (agreementCheckbox && agreementAccept) {
      agreementCheckbox.addEventListener("change", function () {
        agreementAccept.disabled = !agreementCheckbox.checked;
      });
    }

    if (agreementAccept) {
      agreementAccept.addEventListener("click", function () {
        if (agreementCheckbox && !agreementCheckbox.checked) {
          return;
        }
        hasAccepted = true;
        agreementDialog.close();
        setPageInert(false);
      });
    }

    if (agreementDecline) {
      agreementDecline.addEventListener("click", declineAndExit);
    }

    openAgreementGate();
  }

  if (reopenAgreement) {
    reopenAgreement.addEventListener("click", function () {
      hasAccepted = false;
      openAgreementGate();
    });
  }

  if (policyDialog) {
    policyTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        renderPolicy(tab.dataset.policyTab);
      });
    });

    if (policyClose) {
      policyClose.addEventListener("click", closePolicy);
    }

    policyDialog.addEventListener("click", function (event) {
      if (event.target === policyDialog) {
        closePolicy();
      }
    });

    policyDialog.addEventListener("cancel", function (event) {
      event.preventDefault();
      closePolicy();
    });
  }

  document.querySelectorAll("[data-open-policy]").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      openPolicy(trigger.dataset.openPolicy);
    });
  });

  document.querySelectorAll("[data-jump-action]").forEach(function (button) {
    button.addEventListener("click", function () {
      if (window.EchoraNav && typeof window.EchoraNav.showAction === "function") {
        window.EchoraNav.showAction(button.dataset.jumpAction, true);
      }
    });
  });

  const revealTargets = Array.from(document.querySelectorAll(".reveal-on-scroll"));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion || typeof IntersectionObserver !== "function") {
    revealTargets.forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" },
    );
    revealTargets.forEach(function (el) {
      observer.observe(el);
    });
  }

  window.EchoraLegal = {
    openPolicy: openPolicy,
    openAgreementGate: openAgreementGate,
  };
})();
