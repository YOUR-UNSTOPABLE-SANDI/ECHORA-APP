(function () {
  "use strict";

  const faqList = document.querySelector("#faq-list");
  const additionalFaqs = [
    ["privacy", "Do I need an account to use Echora?", "No. Echora does not require a sign-up or public profile."],
    ["privacy", "Does Echora ask for my name?", "No. Do not add your name or identifying details to a thought or reply."],
    ["privacy", "Does Echora ask for my email address?", "No. The current experience is built around a one-time access key, not an email account."],
    ["privacy", "Is my thought completely private?", "No. A thought can be shown to another visitor through discovery, so anonymous does not mean confidential."],
    ["privacy", "Are my replies placed in the discovery feed?", "No. Replies stay out of public discovery and are returned through the associated access key."],
    ["privacy", "What is the access key used for?", "It is the bearer key used to return to your thought and retrieve its replies."],
    ["privacy", "Can support reset my access key?", "No. The current site cannot recover or reset a lost one-time key."],
    ["privacy", "Should I share my access key?", "No. Anyone who has it may retrieve the associated thought and replies."],
    ["privacy", "Where is my access key stored?", "The original key is shown once. Echora stores a hash rather than the original key."],
    ["privacy", "What happens if I clear browser storage?", "Your browser may receive a new visitor token, but clearing storage does not delete existing thoughts or replies."],
    ["privacy", "What preferences are saved locally?", "The selected language, theme, and the browser token may be saved locally."],
    ["privacy", "Does anonymous mean invisible to hosting providers?", "No. Hosting, database, analytics, and verification providers may process technical request information."],
    ["privacy", "Does Echora use my IP for application rate limits?", "The Echora API does not use IP addresses for its application rate limits, though infrastructure providers may process technical metadata."],
    ["privacy", "Does Echora use analytics?", "The site may use hosting analytics. See the Privacy Policy for the current provider details."],
    ["privacy", "How long are thoughts kept?", "The current application has no configured automatic expiry for thoughts or replies."],
    ["privacy", "Can I request deletion from the page?", "There is no self-service deletion control in the current website."],
    ["privacy", "Can I edit a thought after posting?", "No. The current website does not provide self-service editing."],
    ["privacy", "Can I remove a reply after sending it?", "No self-service reply deletion is available in the current website."],
    ["privacy", "Can other visitors see my access key?", "The key is intended to stay with you. Do not include it in public text or share it with others."],
    ["privacy", "Can a thought contain a contact detail?", "It should not. Avoid phone numbers, email addresses, home addresses, and precise locations."],
    ["privacy", "Can I include financial information?", "No. Keep card numbers, bank details, account numbers, and other financial information out of Echora."],
    ["privacy", "Can I include identity documents?", "No. Do not submit identity numbers, scans, passwords, or other sensitive records."],
    ["privacy", "Does the site create a public profile for me?", "No. Echora does not ask you to create a public profile."],
    ["privacy", "Can my thought be indexed as a public page?", "Echora's public pages describe the service; individual thoughts are not presented as public profile pages."],
    ["privacy", "Are category filters private?", "The filters only change the local FAQ view and are not an account or tracking profile."],
    ["privacy", "Does changing language send my thought anywhere?", "No. Language selection changes the interface and is stored as a local preference."],
    ["privacy", "Does changing theme affect my data?", "No. Theme selection only changes the interface and is stored as a local preference."],
    ["privacy", "Can I use Echora without enabling analytics?", "The availability of third-party infrastructure controls depends on the hosting environment; review the Privacy Policy for the current details."],
    ["privacy", "Does Echora read my browser files?", "The site uses its own local storage for preferences and a visitor token; do not treat the service as a confidential journal."],
    ["privacy", "Can I use a shared computer?", "You can, but take care not to leave your access key or browser state available to the next person."],
    ["privacy", "What is a visitor token?", "It is a random browser value used to support abuse prevention and prevent responding to your own thought; the server stores only its hash."],
    ["privacy", "Can a new visitor token delete my data?", "No. A new token does not delete stored thoughts or replies."],
    ["privacy", "Does Echora promise confidentiality?", "No. The service is anonymous between visitors, but thoughts may be discovered and infrastructure providers may process technical data."],
    ["privacy", "What should I do if I accidentally post sensitive information?", "Assume it may be visible and contact the published security or moderation contact without sending your access key in the message."],
    ["privacy", "Can I put someone else's private information in a thought?", "No. Do not disclose another person's identifying or private information."],
    ["privacy", "Are the public About and FAQ pages account areas?", "No. They are public informational pages and do not create an account or profile."],
    ["privacy", "Why does the site show a policy agreement?", "The agreement makes the service's privacy, conduct, and safety boundaries clear before entry."],
    ["privacy", "Can I read the policies before accepting?", "Yes. Use the policy links in the agreement notice to open each document."],
    ["privacy", "Does declining the agreement enter the site?", "No. Declining leaves the site instead of granting access to the experience."],
    ["privacy", "Can policy language change?", "Policies may be updated as the service changes; review the displayed version and update date."],
    ["boundaries", "What is a thought?", "It is one honest reflection you choose to leave for the quiet exchange."],
    ["boundaries", "How long should a thought be?", "Give one reflection room to breathe rather than trying to write a whole essay; the technical limit is enforced in the composer."],
    ["boundaries", "Can I post several thoughts at once?", "Abuse-prevention and rate limits may restrict repeated writes. Leave only what you genuinely mean to share."],
    ["boundaries", "Can I discover my own thought?", "No. The discovery rules exclude the thought's author token from its own discovery results."],
    ["boundaries", "Can I answer the same thought repeatedly?", "No. The current rules limit a visitor to one response per thought."],
    ["boundaries", "Can I answer a thought I posted?", "No. Echora prevents a visitor from responding to their own thought."],
    ["boundaries", "How are thoughts selected for discovery?", "The site draws a small randomized batch rather than presenting a permanent public feed."],
    ["boundaries", "Why did I not see a particular thought?", "Discovery is randomized and may exclude your own thought, already-answered thoughts, or unavailable content."],
    ["boundaries", "Can I search every thought?", "No. The current discovery experience is a small randomized draw, not a universal search index."],
    ["boundaries", "Are replies visible to everyone?", "No. Replies are excluded from the public discovery feed."],
    ["boundaries", "Who can retrieve replies?", "Someone with the associated access key can retrieve the thought and its replies."],
    ["boundaries", "Is Echora moderated in real time?", "No. Echora is not continuously monitored, so it cannot promise an immediate response to a report or crisis."],
    ["boundaries", "Is Echora a crisis service?", "No. It is not an emergency, crisis-support, medical, legal, or counseling service."],
    ["boundaries", "What should I do in immediate danger?", "Contact local emergency services or a qualified crisis resource directly; do not wait for Echora."],
    ["boundaries", "Can I ask for medical advice?", "You may write a reflection, but Echora cannot provide medical advice or replace a qualified professional."],
    ["boundaries", "Can I ask for legal advice?", "Echora is not a legal service. Speak with a qualified professional for legal guidance."],
    ["boundaries", "Can I use Echora for harassment?", "No. Threatening, targeting, bullying, stalking, and humiliating people are prohibited."],
    ["boundaries", "Can I post hate or discriminatory content?", "No. Keep content respectful and do not target people with hateful or unlawfully discriminatory material."],
    ["boundaries", "Can I post threats?", "No. Threats and encouragement of violence are prohibited."],
    ["boundaries", "Can I post self-harm encouragement?", "No. Do not use Echora to encourage self-harm. In a crisis, contact an appropriate emergency or crisis resource."],
    ["boundaries", "Can I post sexual content?", "Do not submit exploitative, abusive, non-consensual, or unlawful sexual content."],
    ["boundaries", "Can I post content about a child?", "Never submit child sexual exploitation material or identifying information about a child."],
    ["boundaries", "Can I post malware or dangerous instructions?", "No. Do not distribute malware, abuse the service, or encourage illegal activity."],
    ["boundaries", "Can I automate the service?", "Do not automate abusive traffic, evade rate limits, or interfere with service operation."],
    ["boundaries", "Why did a quick verification appear?", "Unusual or repeated activity may trigger a brief verification step to reduce automated abuse."],
    ["boundaries", "Can I bypass verification?", "No. Do not evade safety, verification, or rate-limit controls."],
    ["boundaries", "Can I scrape the discovery feed?", "No. Do not collect content through abusive automation or interfere with normal service operation."],
    ["boundaries", "Can I test the API without permission?", "Do not probe, disrupt, or attempt unauthorized access to the API or database."],
    ["boundaries", "What makes a good reply?", "A good reply is thoughtful, respectful, and focused on the reflection rather than the person's identity."],
    ["boundaries", "Should I diagnose the person who wrote a thought?", "No. Offer perspective without presenting yourself as a clinician or making a diagnosis."],
    ["boundaries", "Should I promise to keep a thought secret?", "No. Be honest that thoughts may be seen by other visitors and that Echora is not a confidential service."],
    ["boundaries", "Can I ask for someone's password?", "No. Never request or share passwords, access keys, or authentication secrets."],
    ["boundaries", "Can I impersonate someone?", "Do not deceive, target, or impersonate another person through the service."],
    ["boundaries", "Can I use Echora for advertising?", "Keep the space focused on thoughtful exchange; spam and promotional abuse are not welcome."],
    ["boundaries", "Can I post copyrighted writing?", "Only submit content you have the right to share, and avoid copying someone else's protected work."],
    ["boundaries", "What if a thought breaks the guidelines?", "Do not amplify it or respond abusively. Use the published security contact for a non-sensitive concern and never include an access key."],
    ["boundaries", "Does the security contact guarantee a fast reply?", "No. The site is not continuously monitored, so the security contact is not an emergency channel."],
    ["boundaries", "Can I report an immediate emergency to Echora?", "No. Contact local emergency services directly for immediate danger."],
    ["boundaries", "Is there an in-product report button?", "The current website does not provide an in-product reporting button or moderation queue."],
    ["boundaries", "Is there user blocking?", "The current website does not provide user blocking."],
    ["boundaries", "Can moderators guarantee content removal?", "The current site has no self-service deletion and does not promise continuous moderation or guaranteed removal."],
    ["boundaries", "Can I use Echora if I am under the applicable age?", "The website has no age-verification feature and is not intended for children below the applicable legal minimum age."],
    ["boundaries", "Can I use Echora anonymously and still be responsible?", "Yes. Anonymous exchange does not remove your responsibility to follow the law and the User Guidelines."],
    ["boundaries", "What does 'no profile required' mean?", "You can use the core exchange without creating a public identity or profile."],
    ["boundaries", "Can I make my thought confidential later?", "No. Decide what you are comfortable sharing before posting; the current site has no self-service privacy conversion."],
    ["boundaries", "Can I change the access key?", "No. The one-time key cannot be changed or reset through the current website."],
    ["boundaries", "Can I open the FAQ without accepting the notice?", "The public page displays the same agreement notice so visitors can review the boundaries before entering."],
    ["boundaries", "Do the About and FAQ pages change the service rules?", "No. They explain the same core rules and do not create different privacy or access conditions."],
    ["boundaries", "Why does Echora use calm language about limits?", "Clear, calm boundaries help visitors understand what the service can and cannot safely provide."],
    ["boundaries", "Can Echora promise uninterrupted availability?", "No. The service is provided on an as-available basis."]
  ];

  if (faqList) {
    additionalFaqs.forEach(function (faq, index) {
      const item = document.createElement("details");
      item.className = "faq-item";
      item.id = "faq-extra-" + String(index + 11).padStart(3, "0");
      item.dataset.faqCategory = faq[0];
      const summary = document.createElement("summary");
      summary.textContent = faq[1];
      const answer = document.createElement("div");
      answer.className = "faq-answer";
      const paragraph = document.createElement("p");
      paragraph.textContent = faq[2];
      answer.append(paragraph);
      item.append(summary, answer);
      faqList.append(item);
    });
  }

  const faqItems = Array.from(document.querySelectorAll(".faq-item"));
  const filterButtons = Array.from(document.querySelectorAll("[data-faq-filter]"));
  const previousButton = document.querySelector("#faq-previous");
  const nextButton = document.querySelector("#faq-next");
  const setStatus = document.querySelector("#faq-set-status");
  let activeFilter = "all";
  let pageGroups = [];
  let pageIndex = 0;
  let pageTransitioning = false;

  function syncAccordion(item) {
    const summary = item.querySelector("summary");
    if (summary) summary.setAttribute("aria-expanded", String(item.open));
  }

  faqItems.forEach(function (item) {
    syncAccordion(item);
    item.addEventListener("toggle", function () {
      syncAccordion(item);
      if (item.open) {
        faqItems.forEach(function (other) {
          if (other !== item && other.open) other.open = false;
        });
      }
    });
  });

  function filteredItems() {
    return faqItems.filter(function (item) {
      return activeFilter === "all" || item.dataset.faqCategory === activeFilter;
    });
  }

  function makeGroups(items) {
    const groups = [];
    for (let index = 0; index < items.length; index += 10) groups.push(items.slice(index, index + 10));
    return groups;
  }

  function sameGroup(first, second) {
    return first && second && first.map((item) => item.id).join(",") === second.map((item) => item.id).join(",");
  }

  function shuffledGroups(groups) {
    const result = groups.slice();
    for (let index = result.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
    }
    return result;
  }

  function transitionPage(nextGroup) {
    if (!faqList) return;
    pageTransitioning = true;
    faqList.setAttribute("aria-busy", "true");
    faqList.classList.remove("faq-page-enter");
    faqList.classList.add("faq-page-exit");
    window.setTimeout(function () {
      faqItems.forEach(function (item) {
        item.hidden = !nextGroup.includes(item);
        item.open = false;
        syncAccordion(item);
      });
      faqList.classList.remove("faq-page-exit");
      faqList.classList.add("faq-page-enter");
      window.setTimeout(function () {
        faqList.classList.remove("faq-page-enter");
        faqList.removeAttribute("aria-busy");
        pageTransitioning = false;
      }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 260);
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 150);
  }

  function updatePager() {
    const total = pageGroups.length || 1;
    if (setStatus) setStatus.textContent = window.EchoraI18n.t("faq.setLabel", { current: pageIndex + 1, total });
    if (previousButton) previousButton.disabled = total < 2;
    if (nextButton) nextButton.disabled = total < 2;
  }

  function renderPage() {
    const group = pageGroups[pageIndex] || [];
    transitionPage(group);
    updatePager();
  }

  function resetPages() {
    pageGroups = makeGroups(filteredItems());
    pageIndex = 0;
    renderPage();
  }

  function movePage(direction) {
    if (pageGroups.length < 2 || pageTransitioning) return;
    const current = pageGroups[pageIndex];
    let nextIndex = pageIndex + direction;
    if (nextIndex >= 0 && nextIndex < pageGroups.length) {
      pageIndex = nextIndex;
      renderPage();
      return;
    }
    pageGroups = shuffledGroups(pageGroups);
    if (sameGroup(pageGroups[0], current)) pageGroups.push(pageGroups.shift());
    pageIndex = direction > 0 ? 0 : pageGroups.length - 1;
    renderPage();
  }

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      activeFilter = button.dataset.faqFilter;
      filterButtons.forEach(function (other) {
        other.setAttribute("aria-selected", String(other === button));
      });
      resetPages();
    });
    button.addEventListener("keydown", function (event) {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const current = filterButtons.indexOf(button);
      const destination = event.key === "Home" ? 0 : event.key === "End" ? filterButtons.length - 1
        : (current + (event.key === "ArrowRight" ? 1 : -1) + filterButtons.length) % filterButtons.length;
      filterButtons[destination].focus();
      filterButtons[destination].click();
    });
  });
  if (previousButton) previousButton.addEventListener("click", function () { movePage(-1); });
  if (nextButton) nextButton.addEventListener("click", function () { movePage(1); });

  resetPages();

  const initialItem = document.getElementById(window.location.hash.slice(1));
  if (initialItem && initialItem.matches(".faq-item")) {
    activeFilter = initialItem.dataset.faqCategory;
    filterButtons.forEach(function (button) {
      button.setAttribute("aria-selected", String(button.dataset.faqFilter === activeFilter));
    });
    pageGroups = makeGroups(filteredItems());
    pageIndex = Math.max(0, pageGroups.findIndex(function (group) { return group.includes(initialItem); }));
    renderPage();
    initialItem.open = true;
    window.requestAnimationFrame(function () { initialItem.scrollIntoView({ behavior: "smooth", block: "center" }); });
  }

  document.addEventListener("echora:languagechange", function () {
    document.querySelectorAll("meta[data-i18n-content]").forEach(function (meta) {
      meta.setAttribute("content", window.EchoraI18n.t(meta.dataset.i18nContent));
    });
    updatePager();
  });

  const demoDialog = document.querySelector("#demo-dialog");
  const demoOpen = document.querySelector("#demo-open");
  const demoClose = document.querySelector("#demo-close");
  let demoTrigger = null;
  if (demoDialog && demoOpen && demoClose) {
    demoOpen.addEventListener("click", function () {
      demoTrigger = document.activeElement;
      demoDialog.showModal();
      demoClose.focus();
    });
    function closeDemo() {
      if (!demoDialog.open) return;
      demoDialog.close();
      if (demoTrigger && typeof demoTrigger.focus === "function") demoTrigger.focus();
    }
    demoClose.addEventListener("click", closeDemo);
    demoDialog.addEventListener("cancel", function (event) {
      event.preventDefault();
      closeDemo();
    });
    demoDialog.addEventListener("click", function (event) {
      if (event.target === demoDialog) closeDemo();
    });
  }

  const publicRevealTargets = Array.from(document.querySelectorAll(".public-section > .public-shell, .public-footer .footer-inner"));
  const publicReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (publicReducedMotion.matches || typeof IntersectionObserver !== "function") {
    publicRevealTargets.forEach(function (target) { target.classList.add("public-reveal", "is-visible"); });
  } else {
    const publicRevealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          publicRevealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    publicRevealTargets.forEach(function (target) {
      target.classList.add("public-reveal");
      publicRevealObserver.observe(target);
    });
  }
})();
