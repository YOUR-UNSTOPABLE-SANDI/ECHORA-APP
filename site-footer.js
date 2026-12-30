(function () {
  "use strict";

  const footer = document.querySelector(".site-footer");
  if (!footer) return;

  const copy = {
    en: { contact: "Contact", feedback: "Feedback & suggestions", reviews: "Community notes", reviewIntro: "Real visitor reviews will appear here after the review service is connected.", socialIntro: "Only published destinations are shown here. Social profiles will be added when official accounts exist.", noReviews: "No public reviews have been published yet. This section will populate when the review service is connected.", email: "Email the safety contact", social: "Contact channels", contactTitle: "Send feedback", contactCopy: "This opens your email app with the published safety address. Do not include private access codes or sensitive personal information.", name: "Your name (optional)", message: "Feedback or suggestion", send: "Open email", close: "Close", previous: "Previous reviews", next: "Next reviews", language: "Language", theme: "Theme", mail: "Email security contact", security: "Security.txt" },
    fr: { contact: "Contact", feedback: "Retours et suggestions", reviews: "Notes de la communauté", reviewIntro: "Les avis réels apparaîtront ici lorsque le service d’avis sera connecté.", socialIntro: "Seuls les canaux publiés apparaissent ici. Les profils sociaux seront ajoutés lorsque des comptes officiels existeront.", noReviews: "Aucun avis public n’a encore été publié. Cette section sera alimentée lorsque le service d’avis sera connecté.", email: "Écrire au contact de sécurité", social: "Canaux de contact", contactTitle: "Envoyer un retour", contactCopy: "Votre application de messagerie s’ouvrira avec l’adresse de sécurité publiée. N’incluez pas de codes d’accès privés ni d’informations sensibles.", name: "Votre nom (facultatif)", message: "Retour ou suggestion", send: "Ouvrir l’e-mail", close: "Fermer", previous: "Avis précédents", next: "Avis suivants", language: "Langue", theme: "Thème", mail: "Contacter la sécurité par e-mail", security: "Security.txt" },
    es: { contact: "Contacto", feedback: "Comentarios y sugerencias", reviews: "Notas de la comunidad", reviewIntro: "Las reseñas reales aparecerán aquí cuando se conecte el servicio de reseñas.", socialIntro: "Aquí solo aparecen destinos publicados. Los perfiles sociales se añadirán cuando existan cuentas oficiales.", noReviews: "Todavía no se han publicado reseñas. Esta sección se llenará cuando se conecte el servicio de reseñas.", email: "Escribir al contacto de seguridad", social: "Canales de contacto", contactTitle: "Enviar comentarios", contactCopy: "Se abrirá tu aplicación de correo con la dirección de seguridad publicada. No incluyas códigos privados ni información sensible.", name: "Tu nombre (opcional)", message: "Comentario o sugerencia", send: "Abrir correo", close: "Cerrar", previous: "Reseñas anteriores", next: "Reseñas siguientes", language: "Idioma", theme: "Tema", mail: "Correo de seguridad", security: "Security.txt" },
    ja: { contact: "連絡先", feedback: "ご意見・ご提案", reviews: "コミュニティの声", reviewIntro: "レビューサービス接続後、実際の訪問者レビューがここに表示されます。", socialIntro: "ここには公開済みの連絡先だけを表示します。公式アカウントができたらソーシャルリンクを追加します。", noReviews: "公開レビューはまだありません。レビューサービス接続後に、この欄へ表示されます。", email: "セキュリティ連絡先へメール", social: "連絡先", contactTitle: "フィードバックを送る", contactCopy: "公開されているセキュリティ連絡先を使ってメールアプリを開きます。秘密のアクセスコードや機密情報は書かないでください。", name: "名前（任意）", message: "ご意見・ご提案", send: "メールを開く", close: "閉じる", previous: "前のレビュー", next: "次のレビュー", language: "言語", theme: "テーマ", mail: "セキュリティへメール", security: "Security.txt" },
    zh: { contact: "联系", feedback: "反馈与建议", reviews: "社区留言", reviewIntro: "连接评价服务后，真实访客评价会显示在这里。", socialIntro: "这里只显示已公布的联系渠道。官方账号建立后会添加社交链接。", noReviews: "目前还没有公开评价。连接评价服务后，这里会显示真实内容。", email: "发送邮件至安全联系人", social: "联系渠道", contactTitle: "发送反馈", contactCopy: "这会使用已公布的安全邮箱打开邮件应用。请勿包含私人访问码或敏感个人信息。", name: "姓名（可选）", message: "反馈或建议", send: "打开邮件", close: "关闭", previous: "上一组评价", next: "下一组评价", language: "语言", theme: "主题", mail: "发送安全邮件", security: "Security.txt" }
  };
  const locales = ["en", "fr", "es", "ja", "zh"];
  const labels = { en: "EN", fr: "FR", es: "ES", ja: "JA", zh: "中文" };
  const locale = () => locales.includes(localStorage.getItem("echora.language")) ? localStorage.getItem("echora.language") : "en";
  const text = (key) => (copy[locale()] && copy[locale()][key]) || copy.en[key];
  const apiConfig = window.ECHORA_CONFIG || {};
  const icon = (name) => ({
    mail: '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
    shield: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3 5 6v5c0 4.5 3 8.4 7 10 4-1.6 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/></svg>',
    sun: '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 15.4A8 8 0 0 1 8.6 4 8 8 0 1 0 20 15.4Z"/></svg>',
    home: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21v-7h6v7"/></svg>',
    about: '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 10v6m0-9h.01"/></svg>',
    faq: '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 1 1 4.1 1.9c-1.1.8-1.7 1.2-1.7 2.6m0 3h.01"/></svg>',
    route: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19c4-8 10-6 14-14"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/></svg>',
    privacy: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3 5 6v5c0 4.5 3 8.4 7 10 4-1.6 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/></svg>',
    terms: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 3h9l3 3v15H6z"/><path d="M15 3v4h4M9 12h6m-6 4h6"/></svg>',
    guidelines: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m4 5 2-2 2 2-2 2zm7 0h9M4 12l2-2 2 2-2 2zm7 0h9M4 19l2-2 2 2-2 2zm7 0h9"/></svg>',
    safety: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3 5 6v5c0 4.5 3 8.4 7 10 4-1.6 7-5.5 7-10V6z"/><path d="M12 8v4m0 3h.01"/></svg>',
    key: '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="8" cy="15" r="4"/><path d="m11 12 8-8m-3 3 2 2m-5 1 2 2"/></svg>',
    contact: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 5h16v12H7l-3 3z"/><path d="m7 9 5 3 5-3"/></svg>',
    left: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m14 6-6 6 6 6"/></svg>',
    right: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m10 6 6 6-6 6"/></svg>'
  }[name]);

  footer.insertAdjacentHTML("beforebegin", `<section class="footer-engagement" aria-labelledby="footer-review-title"><div class="footer-engagement-shell"><div class="footer-engagement-intro"><span class="footer-section-kicker" data-footer-local="reviews">${text("reviews")}</span><h2 id="footer-review-title" data-footer-local="reviewIntro">${text("reviewIntro")}</h2><p data-footer-local="noReviews">${text("noReviews")}</p></div><div class="footer-engagement-actions"><button class="footer-engagement-cta" type="button" data-footer-open="review"><span>★</span><span data-footer-local="reviews">${text("reviews")}</span></button><button class="footer-engagement-cta" type="button" data-footer-open="contact"><span>${icon("contact")}</span><span data-footer-local="feedback">${text("feedback")}</span></button></div><div class="footer-review-window"><div class="footer-review-track" data-review-track></div><p class="footer-review-empty" data-review-empty>${text("noReviews")}</p></div><div class="footer-review-controls"><button class="footer-review-button" type="button" data-review-prev aria-label="${text("previous")}" disabled>${icon("left")}</button><button class="footer-review-button" type="button" data-review-next aria-label="${text("next")}" disabled>${icon("right")}</button></div><div class="footer-connect"><span class="footer-section-kicker" data-footer-local="social">${text("social")}</span><p data-footer-local="socialIntro">${text("socialIntro")}</p><div class="footer-socials"><a class="footer-social-link" href="mailto:security@askaechora.vercel.app" aria-label="${text("mail")}" title="${text("mail")}">${icon("mail")}</a><a class="footer-social-link" href="/.well-known/security.txt" aria-label="${text("security")}" title="${text("security")}">${icon("shield")}</a></div></div></div></section>`);

  footer.innerHTML = `<div class="footer-shell">
    <div class="footer-identity">
      <div class="footer-brand-lockup">
        <a class="footer-wordmark" href="/" aria-label="Ask A Echora home">ASK A ECHORA<span>.</span></a>
        <p class="footer-tagline" data-i18n="footer.tagline">Leave a thought. Receive an echo. A quiet space for anonymous, thoughtful exchange.</p>
        <p class="footer-safety-note" data-i18n="footer.safetyNote">Not a crisis or monitored service. In an emergency, contact local emergency services.</p>
        <p class="footer-privacy-note"><span>${icon("shield")}</span><span data-i18n="privacy.notice">Anonymous to each other. Not necessarily invisible to the services that host this site.</span></p>
      </div>
       <div class="footer-links-grid">
         <div class="footer-col"><h3 data-i18n="footer.exploreTitle">Explore</h3><ul><li><a class="footer-link" href="/">${icon("home")}<span data-i18n="public.home">Home</span></a></li><li><a class="footer-link" href="/about.html">${icon("about")}<span data-i18n="public.about">About</span></a></li><li><a class="footer-link" href="/faq.html">${icon("faq")}<span data-i18n="public.faq">FAQ</span></a></li><li><a class="footer-link" href="/#how-it-works">${icon("route")}<span data-i18n="how.eyebrow">How an echo travels</span></a></li></ul></div>
         <div class="footer-col"><h3 data-i18n="footer.policiesTitle">Trust &amp; Policies</h3><ul><li><a class="footer-link" href="/privacy.html">${icon("privacy")}<span data-i18n="policy.tab.privacy">Privacy Policy</span></a></li><li><a class="footer-link" href="/terms.html">${icon("terms")}<span data-i18n="policy.tab.terms">Terms of Use</span></a></li><li><a class="footer-link" href="/guidelines.html">${icon("guidelines")}<span data-i18n="policy.tab.guidelines">User Guidelines</span></a></li><li><a class="footer-link" href="/safety.html">${icon("safety")}<span data-i18n="policy.tab.safety">Safety Protocol</span></a></li><li><button class="footer-link-btn" type="button" id="reopen-agreement">${icon("key")}<span data-i18n="footer.reviewAgreement">Entry Agreement</span></button></li><li><a class="footer-link" href="/.well-known/security.txt">${icon("shield")}<span data-i18n="footer.securityContact">Security contact</span></a></li></ul></div>
      </div>
    </div>
     <div class="footer-bottom"><div class="footer-bottom-controls"><button class="footer-control" type="button" data-footer-language aria-label="${text("language")}">${labels[locale()]}</button><button class="footer-control footer-theme-control" type="button" data-footer-theme aria-label="${text("theme")}">${icon(document.documentElement.dataset.theme === "dark" ? "sun" : "moon")}</button></div><p data-i18n="footer.copyright">Ask A Echora — Anonymous thoughts &amp; thoughtful replies.</p><p data-i18n="footer.notice">Hosted as static web pages with server-side API protection. See Privacy Policy for provider details.</p><p class="footer-updated">Last updated: 28/12/26 22:32:23</p></div>
  </div>`;

  const dialog = document.createElement("dialog");
  dialog.className = "footer-dialog";
  dialog.innerHTML = `<div class="footer-dialog-card"><div class="footer-dialog-header"><div><h2>${text("contactTitle")}</h2><p>${text("contactCopy")}</p></div><button class="footer-dialog-close" type="button" data-footer-close aria-label="${text("close")}">×</button></div><form class="footer-feedback-form" id="footer-feedback-form"><label>${text("name")}<input name="name" maxlength="80" autocomplete="name"></label><label>${text("message")}<textarea name="message" maxlength="1000" required></textarea></label><div class="footer-feedback-actions"><button class="footer-dialog-close" type="button" data-footer-close>${text("close")}</button><button class="footer-feedback-submit" type="submit">${text("send")}</button></div></form></div>`;
  document.body.append(dialog);
  const reviewDialog = document.createElement("dialog");
  reviewDialog.className = "footer-dialog footer-review-dialog";
  reviewDialog.innerHTML = `<div class="footer-dialog-card"><div class="footer-dialog-header"><div><h2>${text("reviews")}</h2><p>${text("reviewIntro")}</p></div><button class="footer-dialog-close" type="button" data-review-close aria-label="${text("close")}">×</button></div><form class="footer-feedback-form" id="footer-review-form"><label>${text("name")}<input name="displayName" maxlength="80" autocomplete="nickname"></label><label>Rating<select name="stars" required><option value="5">★★★★★</option><option value="4">★★★★☆</option><option value="3">★★★☆☆</option><option value="2">★★☆☆☆</option><option value="1">★☆☆☆☆</option></select></label><label>${text("message")}<textarea name="content" maxlength="2000" required placeholder="Maximum 50 words"></textarea></label><div class="footer-review-turnstile" data-review-turnstile hidden></div><p class="footer-review-status" data-review-status role="status" aria-live="polite"></p><div class="footer-feedback-actions"><button class="footer-dialog-close" type="button" data-review-close>${text("close")}</button><button class="footer-feedback-submit" type="submit">${text("send")}</button></div></form></div>`;
  document.body.append(reviewDialog);
  let lastTrigger = null;
  document.querySelectorAll("[data-footer-open='contact']").forEach((button) => button.addEventListener("click", () => { lastTrigger = button; dialog.showModal(); dialog.querySelector("textarea").focus(); }));
  document.querySelectorAll("[data-footer-open='review']").forEach((button) => button.addEventListener("click", () => { lastTrigger = button; reviewDialog.showModal(); reviewDialog.querySelector("textarea").focus(); prepareReviewTurnstile(); }));
  dialog.querySelectorAll("[data-footer-close]").forEach((button) => button.addEventListener("click", () => dialog.close()));
  dialog.addEventListener("close", () => lastTrigger && lastTrigger.focus());
  reviewDialog.querySelectorAll("[data-review-close]").forEach((button) => button.addEventListener("click", () => reviewDialog.close()));
  reviewDialog.addEventListener("close", () => lastTrigger && lastTrigger.focus());
  dialog.querySelector("form").addEventListener("submit", (event) => { event.preventDefault(); const data = new FormData(event.currentTarget); const subject = encodeURIComponent("Echora feedback and suggestion"); const body = encodeURIComponent(`Name: ${data.get("name") || "Not provided"}\n\n${data.get("message")}`); window.location.href = `mailto:security@askaechora.vercel.app?subject=${subject}&body=${body}`; dialog.close(); });
  let reviewCaptchaToken = null;
  let reviewCaptchaWidget = null;
  let reviewTurnstilePromise = null;
  async function prepareReviewTurnstile() {
    const container = reviewDialog.querySelector("[data-review-turnstile]");
    if (!apiConfig.turnstileSiteKey || reviewCaptchaWidget !== null) return;
    try {
      if (window.turnstile) {
        reviewCaptchaWidget = window.turnstile.render(container, { sitekey: apiConfig.turnstileSiteKey, action: "submit-review", callback: (token) => { reviewCaptchaToken = token; } });
        container.hidden = false;
        return;
      }
      reviewTurnstilePromise ||= new Promise((resolve, reject) => { const script = document.createElement("script"); script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; script.async = true; script.onload = () => window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile unavailable")); script.onerror = reject; document.head.append(script); });
      const turnstile = await reviewTurnstilePromise;
      container.hidden = false;
      reviewCaptchaWidget = turnstile.render(container, { sitekey: apiConfig.turnstileSiteKey, action: "submit-review", callback: (token) => { reviewCaptchaToken = token; } });
    } catch { reviewDialog.querySelector("[data-review-status]").textContent = "Human verification could not load."; }
  }
  reviewDialog.querySelector("form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = reviewDialog.querySelector("[data-review-status]");
    const data = new FormData(event.currentTarget);
    if (!reviewCaptchaToken) { status.textContent = "Complete the human verification check first."; return; }
    try {
      const response = await fetch(`${apiConfig.supabaseUrl}/functions/v1/echora-api`, { method: "POST", headers: { "Content-Type": "application/json", apikey: apiConfig.supabaseAnonKey }, body: JSON.stringify({ action: "submit-review", visitorToken: getReviewVisitorToken(), displayName: data.get("displayName"), content: data.get("content"), stars: Number(data.get("stars")), captchaToken: reviewCaptchaToken }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The review could not be published.");
      status.textContent = result.message || "Your review was published.";
      event.currentTarget.reset();
      renderReviews([]);
      await loadPublishedReviews();
      reviewCaptchaToken = null;
      if (reviewCaptchaWidget !== null && window.turnstile) window.turnstile.reset(reviewCaptchaWidget);
    } catch (error) { status.textContent = error.message; }
  });

  const languageButton = footer.querySelector("[data-footer-language]");
  if (languageButton) languageButton.addEventListener("click", () => { const next = locales[(locales.indexOf(locale()) + 1) % locales.length]; if (window.EchoraI18n) window.EchoraI18n.setLanguage(next, true); else { localStorage.setItem("echora.language", next); window.location.reload(); } });
  const themeButton = footer.querySelector("[data-footer-theme]");
  if (themeButton) themeButton.addEventListener("click", () => { const mainToggle = document.querySelector("#theme-toggle"); if (mainToggle) mainToggle.click(); else { const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; localStorage.setItem("echora.theme", next); document.documentElement.dataset.theme = next; window.location.reload(); } });
  document.addEventListener("echora:languagechange", () => { if (languageButton) languageButton.textContent = labels[locale()]; });
  function updateLocalCopy() {
    document.querySelectorAll("[data-footer-local]").forEach((element) => { const key = element.dataset.footerLocal; if (key === "socialIntro") element.textContent = text("socialIntro") || "Only published destinations are shown here. Social profiles will be added when official accounts exist."; else element.textContent = text(key); });
    const empty = document.querySelector("[data-review-empty]"); if (empty && !empty.hidden) empty.textContent = text("noReviews");
    const previousButton = document.querySelector("[data-review-prev]"); const nextButton = document.querySelector("[data-review-next]");
    if (previousButton) previousButton.setAttribute("aria-label", text("previous"));
    if (nextButton) nextButton.setAttribute("aria-label", text("next"));
  }
  document.addEventListener("echora:languagechange", updateLocalCopy);
  if (window.EchoraI18n) window.EchoraI18n.setLanguage(locale(), false);

  if (!document.querySelector("#agreement-dialog")) {
    const agreementLink = footer.querySelector("#reopen-agreement");
    if (agreementLink) agreementLink.addEventListener("click", () => { window.location.href = "/"; });
  }

  let reviewIndex = 0;
  let reviewCount = 0;
  const engagement = document.querySelector(".footer-engagement");
  function visibleReviews() { return window.innerWidth <= 760 ? 2 : 4; }
  function moveReviews(direction) {
    const track = engagement && engagement.querySelector("[data-review-track]");
    if (!track) return;
    const maxIndex = Math.max(0, reviewCount - visibleReviews());
    reviewIndex = Math.min(maxIndex, Math.max(0, reviewIndex + direction));
    track.style.transform = `translateX(-${reviewIndex * (100 / visibleReviews())}%)`;
    engagement.querySelector("[data-review-prev]").disabled = reviewIndex === 0;
    engagement.querySelector("[data-review-next]").disabled = reviewIndex >= maxIndex;
  }
  engagement.querySelector("[data-review-prev]").addEventListener("click", () => moveReviews(-1));
  engagement.querySelector("[data-review-next]").addEventListener("click", () => moveReviews(1));
  function renderReviews(reviews) {
    const track = engagement.querySelector("[data-review-track]"); const empty = engagement.querySelector("[data-review-empty]");
    track.innerHTML = "";
    const clean = (reviews || []).filter((review) => typeof review.text === "string" && review.text.trim()).map((review) => ({ text: review.text.trim().split(/\s+/).slice(0, 50).join(" "), stars: Math.min(5, Math.max(1, Number(review.stars) || 5)) }));
    clean.forEach((review) => { const card = document.createElement("article"); card.className = "footer-review-card"; card.innerHTML = `<div class="footer-review-stars" aria-label="${review.stars} out of 5 stars">${"★".repeat(review.stars)}${"☆".repeat(5 - review.stars)}</div><p></p>`; card.querySelector("p").textContent = review.text; track.append(card); });
    reviewCount = clean.length; reviewIndex = 0; track.style.transform = "translateX(0)"; empty.hidden = clean.length > 0; moveReviews(0);
  }

  function getReviewVisitorToken() {
    const storageKey = "echora.visitor-token";
    let token = localStorage.getItem(storageKey);
    if (!token) {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      token = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
      localStorage.setItem(storageKey, token);
    }
    return token;
  }

  async function loadPublishedReviews() {
    if (!apiConfig.supabaseUrl || !apiConfig.supabaseAnonKey) return;
    try {
      const response = await fetch(`${apiConfig.supabaseUrl}/functions/v1/echora-api`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: apiConfig.supabaseAnonKey },
        body: JSON.stringify({ action: "list-reviews", visitorToken: getReviewVisitorToken(), limit: 50, offset: 0 }),
      });
      if (!response.ok) return;
      const result = await response.json();
      if (Array.isArray(result.reviews)) renderReviews(result.reviews);
    } catch {
      // The honest empty state remains visible when the review service is unavailable.
    }
  }

  window.EchoraReviews = { render: renderReviews };
  renderReviews([]);
  loadPublishedReviews();
})();
