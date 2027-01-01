(function () {
  "use strict";

  const footer = document.querySelector(".site-footer");
  if (!footer) return;

  const copy = {
    en: { contact: "Contact", feedback: "Feedback & suggestions", reviews: "Public reviews", reviewTitle: "What people say about Echora", reviewIntro: "Short, star-rated reviews from visitors who chose to share them.", socialIntro: "Only published destinations are shown here. Social profiles will be added when official accounts exist.", noReviews: "No public reviews have been posted yet.", email: "Email the safety contact", social: "Contact channels", contactTitle: "Send feedback", contactCopy: "This opens your email app with the published safety address. Do not include private access codes or sensitive personal information.", name: "Your name (optional)", message: "Feedback or suggestion", send: "Open email", close: "Close", previous: "Previous reviews", next: "Next reviews", language: "Language", theme: "Theme", mail: "Email security contact", security: "Security.txt", shareReview: "Share your review", reviewDialogCopy: "Leave a short review about Echora. It will be visible publicly after the security check.", rating: "Rating", reviewText: "Your review", reviewLimit: "Up to 50 words", publishReview: "Publish review", reviewWords: "words", reviewRange: "Keep your review between 1 and 50 words.", captcha: "Complete the human verification check first.", captchaLoad: "Human verification could not load." },
    fr: { contact: "Contact", feedback: "Retours et suggestions", reviews: "Avis publics", reviewTitle: "Ce que les visiteurs pensent d’Echora", reviewIntro: "De courts avis notés par les visiteurs qui ont choisi de les partager.", socialIntro: "Seuls les canaux publiés apparaissent ici. Les profils sociaux seront ajoutés lorsque des comptes officiels existeront.", noReviews: "Aucun avis public n’a encore été publié.", email: "Écrire au contact de sécurité", social: "Canaux de contact", contactTitle: "Envoyer un retour", contactCopy: "Votre application de messagerie s’ouvrira avec l’adresse de sécurité publiée. N’incluez pas de codes d’accès privés ni d’informations sensibles.", name: "Votre nom (facultatif)", message: "Retour ou suggestion", send: "Ouvrir l’e-mail", close: "Fermer", previous: "Avis précédents", next: "Avis suivants", language: "Langue", theme: "Thème", mail: "Contacter la sécurité par e-mail", security: "Security.txt", shareReview: "Partager un avis", reviewDialogCopy: "Laissez un court avis sur Echora. Il sera visible publiquement après le contrôle de sécurité.", rating: "Note", reviewText: "Votre avis", reviewLimit: "Jusqu’à 50 mots", publishReview: "Publier l’avis", reviewWords: "mots", reviewRange: "Votre avis doit contenir de 1 à 50 mots.", captcha: "Terminez la vérification humaine.", captchaLoad: "La vérification humaine n’a pas pu se charger." },
    es: { contact: "Contacto", feedback: "Comentarios y sugerencias", reviews: "Reseñas públicas", reviewTitle: "Lo que la gente dice de Echora", reviewIntro: "Reseñas breves con estrellas de visitantes que decidieron compartirlas.", socialIntro: "Aquí solo aparecen destinos publicados. Los perfiles sociales se añadirán cuando existan cuentas oficiales.", noReviews: "Todavía no se han publicado reseñas públicas.", email: "Escribir al contacto de seguridad", social: "Canales de contacto", contactTitle: "Enviar comentarios", contactCopy: "Se abrirá tu aplicación de correo con la dirección de seguridad publicada. No incluyas códigos privados ni información sensible.", name: "Tu nombre (opcional)", message: "Comentario o sugerencia", send: "Abrir correo", close: "Cerrar", previous: "Reseñas anteriores", next: "Reseñas siguientes", language: "Idioma", theme: "Tema", mail: "Correo de seguridad", security: "Security.txt", shareReview: "Compartir reseña", reviewDialogCopy: "Deja una reseña breve sobre Echora. Será pública después de la comprobación de seguridad.", rating: "Valoración", reviewText: "Tu reseña", reviewLimit: "Hasta 50 palabras", publishReview: "Publicar reseña", reviewWords: "palabras", reviewRange: "La reseña debe tener entre 1 y 50 palabras.", captcha: "Completa la verificación humana.", captchaLoad: "No se pudo cargar la verificación humana." },
    ja: { contact: "連絡先", feedback: "ご意見・ご提案", reviews: "公開レビュー", reviewTitle: "Echoraへの声", reviewIntro: "共有を選んだ訪問者による、星付きの短いレビューです。", socialIntro: "ここには公開済みの連絡先だけを表示します。公式アカウントができたらソーシャルリンクを追加します。", noReviews: "公開レビューはまだありません。", email: "セキュリティ連絡先へメール", social: "連絡先", contactTitle: "フィードバックを送る", contactCopy: "公開されているセキュリティ連絡先を使ってメールアプリを開きます。秘密のアクセスコードや機密情報は書かないでください。", name: "名前（任意）", message: "ご意見・ご提案", send: "メールを開く", close: "閉じる", previous: "前のレビュー", next: "次のレビュー", language: "言語", theme: "テーマ", mail: "セキュリティへメール", security: "Security.txt", shareReview: "レビューを共有", reviewDialogCopy: "Echoraについて短いレビューを残してください。安全確認後、公開されます。", rating: "評価", reviewText: "レビュー", reviewLimit: "50語以内", publishReview: "レビューを公開", reviewWords: "語", reviewRange: "レビューは1〜50語で入力してください。", captcha: "人間確認を完了してください。", captchaLoad: "人間確認を読み込めませんでした。" },
    zh: { contact: "联系", feedback: "反馈与建议", reviews: "公开评价", reviewTitle: "大家如何评价 Echora", reviewIntro: "来自愿意分享的访客的简短星级评价。", socialIntro: "这里只显示已公布的联系渠道。官方账号建立后会添加社交链接。", noReviews: "目前还没有公开评价。", email: "发送邮件至安全联系人", social: "联系渠道", contactTitle: "发送反馈", contactCopy: "这会使用已公布的安全邮箱打开邮件应用。请勿包含私人访问码或敏感个人信息。", name: "姓名（可选）", message: "反馈或建议", send: "打开邮件", close: "关闭", previous: "上一组评价", next: "下一组评价", language: "语言", theme: "主题", mail: "发送安全邮件", security: "Security.txt", shareReview: "分享评价", reviewDialogCopy: "留下关于 Echora 的简短评价。通过安全检查后会公开显示。", rating: "评分", reviewText: "你的评价", reviewLimit: "最多50个词", publishReview: "发布评价", reviewWords: "词", reviewRange: "评价请保持在1至50个词之间。", captcha: "请完成真人验证。", captchaLoad: "无法加载真人验证。" }
  };
  const locales = ["en", "fr", "es", "ja", "zh"];
  const labels = { en: "EN", fr: "FR", es: "ES", ja: "JA", zh: "中文" };
  const locale = () => locales.includes(localStorage.getItem("echora.language")) ? localStorage.getItem("echora.language") : "en";
  const text = (key) => (copy[locale()] && copy[locale()][key]) || copy.en[key];
  const reviewFeedCopy = {
    en: { loading: "Loading public reviews…", unavailable: "Reviews are temporarily unavailable.", retry: "Retry reviews" },
    fr: { loading: "Chargement des avis publics…", unavailable: "Les avis sont temporairement indisponibles.", retry: "Réessayer" },
    es: { loading: "Cargando reseñas públicas…", unavailable: "Las reseñas no están disponibles temporalmente.", retry: "Reintentar" },
    ja: { loading: "公開レビューを読み込んでいます…", unavailable: "レビューは一時的に利用できません。", retry: "再試行" },
    zh: { loading: "正在加载公开评价…", unavailable: "评价暂时无法显示。", retry: "重试" }
  };
  const reviewFeedText = (key) => reviewFeedCopy[locale()][key] || reviewFeedCopy.en[key];
  const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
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

  footer.insertAdjacentHTML("beforebegin", `<section class="footer-engagement" aria-labelledby="footer-review-title"><div class="footer-engagement-shell"><div class="footer-engagement-intro"><span class="footer-section-kicker" data-footer-local="reviews">${text("reviews")}</span><h2 id="footer-review-title" data-footer-local="reviewTitle">${text("reviewTitle")}</h2><p data-footer-local="reviewIntro">${text("reviewIntro")}</p></div><div class="footer-review-window"><div class="footer-review-track" data-review-track></div><p class="footer-review-empty" data-review-empty>${text("noReviews")}</p></div><div class="footer-review-controls"><button class="footer-review-button" type="button" data-review-prev aria-label="${text("previous")}" disabled>${icon("left")}</button><button class="footer-review-button" type="button" data-review-next aria-label="${text("next")}" disabled>${icon("right")}</button></div><div class="footer-engagement-actions"><button class="footer-engagement-cta" type="button" data-footer-open="review"><span>${icon("contact")}</span><span data-footer-local="shareReview">${text("shareReview")}</span>${icon("right")}</button><a class="footer-engagement-cta footer-feedback-link" href="mailto:security@askaechora.vercel.app?subject=Echora%20feedback%20and%20suggestions"><span>${icon("mail")}</span><span data-footer-local="feedback">${text("feedback")}</span></a></div><div class="footer-connect"><span class="footer-section-kicker" data-footer-local="social">${text("social")}</span><p data-footer-local="socialIntro">${text("socialIntro")}</p><div class="footer-socials"><a class="footer-social-link" href="mailto:security@askaechora.vercel.app" aria-label="${text("mail")}" title="${text("mail")}">${icon("mail")}</a><a class="footer-social-link" href="/.well-known/security.txt" aria-label="${text("security")}" title="${text("security")}">${icon("shield")}</a></div></div></div></section>`);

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
  let lastTrigger = null;
  document.querySelectorAll("[data-footer-open='contact']").forEach((button) => button.addEventListener("click", () => { lastTrigger = button; dialog.showModal(); dialog.querySelector("textarea").focus(); }));
  dialog.querySelectorAll("[data-footer-close]").forEach((button) => button.addEventListener("click", () => dialog.close()));
  dialog.addEventListener("close", () => lastTrigger && lastTrigger.focus());
  dialog.querySelector("form").addEventListener("submit", (event) => { event.preventDefault(); const data = new FormData(event.currentTarget); const subject = encodeURIComponent("Echora feedback and suggestion"); const body = encodeURIComponent(`Name: ${data.get("name") || "Not provided"}\n\n${data.get("message")}`); window.location.href = `mailto:security@askaechora.vercel.app?subject=${subject}&body=${body}`; dialog.close(); });

  const reviewDialog = document.createElement("dialog");
  reviewDialog.className = "footer-dialog footer-review-dialog";
  reviewDialog.innerHTML = `<div class="footer-dialog-card"><div class="footer-dialog-header"><div><h2 data-review-local="shareReview">${text("shareReview")}</h2><p data-review-local="reviewDialogCopy">${text("reviewDialogCopy")}</p></div><button class="footer-dialog-close" type="button" data-review-close aria-label="${text("close")}">×</button></div><form class="footer-feedback-form" id="footer-review-form"><label><span data-review-local="rating">${text("rating")}</span><select name="stars" required aria-label="${text("rating")}"><option value="5">★★★★★</option><option value="4">★★★★☆</option><option value="3">★★★☆☆</option><option value="2">★★☆☆☆</option><option value="1">★☆☆☆☆</option></select></label><label><span data-review-local="reviewText">${text("reviewText")}</span><textarea name="content" maxlength="600" required placeholder="${text("reviewLimit")}"></textarea></label><p class="footer-review-word-count" data-review-word-count>0 / 50 ${text("reviewWords")}</p><div class="footer-review-turnstile" data-review-turnstile hidden></div><p class="footer-review-status" data-review-status role="status" aria-live="polite"></p><div class="footer-feedback-actions"><button class="footer-dialog-close" type="button" data-review-close>${text("close")}</button><button class="footer-feedback-submit" type="submit" data-review-local="publishReview">${text("publishReview")}</button></div></form></div>`;
  document.body.append(reviewDialog);
  document.querySelectorAll("[data-footer-open='review']").forEach((button) => button.addEventListener("click", () => { lastTrigger = button; reviewDialog.showModal(); reviewDialog.querySelector("textarea").focus(); prepareReviewTurnstile(); }));
  reviewDialog.querySelectorAll("[data-review-close]").forEach((button) => button.addEventListener("click", () => reviewDialog.close()));
  reviewDialog.addEventListener("close", () => lastTrigger && lastTrigger.focus());
  const reviewText = reviewDialog.querySelector("textarea");
  const reviewWordCount = reviewDialog.querySelector("[data-review-word-count]");
  reviewText.addEventListener("input", () => { const count = reviewText.value.trim() ? reviewText.value.trim().split(/\s+/u).length : 0; reviewWordCount.textContent = `${count} / 50 ${text("reviewWords")}`; reviewWordCount.dataset.state = count > 50 ? "error" : ""; });
  let reviewCaptchaToken = null;
  let reviewCaptchaWidget = null;
  let reviewTurnstilePromise = null;
  function resetReviewCaptcha() {
    const container = reviewDialog.querySelector("[data-review-turnstile]");
    reviewCaptchaToken = null;
    if (reviewCaptchaWidget !== null && reviewCaptchaWidget !== undefined
      && window.turnstile && typeof window.turnstile.reset === "function") {
      try {
        window.turnstile.reset(reviewCaptchaWidget);
      } catch {
        // A consumed or expired widget can throw during reset; the submitted
        // review is already stored, so cleanup must never turn success into an error.
      }
    }
    reviewCaptchaWidget = null;
    if (container) {
      container.hidden = true;
      container.replaceChildren();
    }
  }
  async function prepareReviewTurnstile() {
    const container = reviewDialog.querySelector("[data-review-turnstile]");
    if (!apiConfig.turnstileSiteKey || reviewCaptchaWidget !== null) return;
    try {
      if (!window.turnstile) {
        reviewTurnstilePromise ||= new Promise((resolve, reject) => { const script = document.createElement("script"); script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; script.async = true; script.onload = () => window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile unavailable")); script.onerror = reject; document.head.append(script); });
        await reviewTurnstilePromise;
      }
      container.hidden = false;
      reviewCaptchaWidget = window.turnstile.render(container, {
        sitekey: apiConfig.turnstileSiteKey,
        action: "submit-review",
        callback: (token) => { reviewCaptchaToken = token; },
        "expired-callback": () => { reviewCaptchaToken = null; reviewDialog.querySelector("[data-review-status]").textContent = "The verification expired. Complete it again before publishing."; },
        "error-callback": () => { reviewCaptchaToken = null; reviewDialog.querySelector("[data-review-status]").textContent = "Cloudflare verification could not connect. Reload the check and try again."; },
      });
    } catch { reviewDialog.querySelector("[data-review-status]").textContent = text("captchaLoad"); }
  }
  reviewDialog.querySelector("form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = reviewDialog.querySelector("[data-review-status]");
    const data = new FormData(event.currentTarget);
    const content = String(data.get("content") || "").trim();
    const wordCount = content ? content.split(/\s+/u).length : 0;
    if (wordCount < 1 || wordCount > 50) { status.textContent = text("reviewRange"); return; }
    if (!reviewCaptchaToken) { status.textContent = text("captcha"); return; }
    try {
      if (typeof apiConfig.apiUrl !== "string" || !apiConfig.apiUrl.trim() || !apiConfig.supabaseAnonKey) {
        throw new Error(reviewFeedText("unavailable"));
      }
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 8000);
      let response;
      let result;
      try {
        response = await fetch(apiConfig.apiUrl, {
          method: "POST",
          credentials: "omit",
          headers: { "Content-Type": "application/json", apikey: apiConfig.supabaseAnonKey },
          body: JSON.stringify({
            action: "submit-review",
            visitorToken: getReviewVisitorToken(),
            content,
            stars: Number(data.get("stars")),
            captchaToken: reviewCaptchaToken,
          }),
          signal: controller.signal,
        });
        result = await response.json();
      } catch (error) {
        const category = error && error.name === "AbortError"
          ? "timeout"
          : error instanceof SyntaxError
            ? "invalid-json"
            : "network";
        console.error("Echora review submission failed:", {
          category,
          status: response ? response.status : undefined,
        });
        throw new Error(reviewFeedText("unavailable"));
      } finally {
        window.clearTimeout(timeout);
      }
      if (!response.ok) {
        console.error("Echora review submission was rejected:", { status: response.status });
        throw new Error(isRecord(result) && typeof result.error === "string"
          ? result.error
          : reviewFeedText("unavailable"));
      }
      if (
        !isRecord(result) ||
        !isRecord(result.review) ||
        typeof result.review.id !== "string" ||
        result.review.status !== "published"
      ) {
        console.error("Echora review submission returned an unexpected response shape.");
        throw new Error(reviewFeedText("unavailable"));
      }
      status.textContent = result.message || "Your review was published.";
      event.currentTarget.reset();
      reviewWordCount.textContent = `0 / 50 ${text("reviewWords")}`;
      resetReviewCaptcha();
      await loadPublishedReviews();
      reviewDialog.close();
    } catch (error) {
      status.textContent = error.message || reviewFeedText("unavailable");
    }
  });

  const languageButton = footer.querySelector("[data-footer-language]");
  if (languageButton) languageButton.addEventListener("click", () => { const next = locales[(locales.indexOf(locale()) + 1) % locales.length]; if (window.EchoraI18n) window.EchoraI18n.setLanguage(next, true); else { localStorage.setItem("echora.language", next); window.location.reload(); } });
  const themeButton = footer.querySelector("[data-footer-theme]");
  if (themeButton) themeButton.addEventListener("click", () => { const mainToggle = document.querySelector("#theme-toggle"); if (mainToggle) mainToggle.click(); else { const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; localStorage.setItem("echora.theme", next); document.documentElement.dataset.theme = next; window.location.reload(); } });
  document.addEventListener("echora:languagechange", () => { if (languageButton) languageButton.textContent = labels[locale()]; });
  function updateLocalCopy() {
    document.querySelectorAll("[data-footer-local]").forEach((element) => { const key = element.dataset.footerLocal; if (key === "socialIntro") element.textContent = text("socialIntro") || "Only published destinations are shown here. Social profiles will be added when official accounts exist."; else element.textContent = text(key); });
    const empty = document.querySelector("[data-review-empty]");
    if (empty && !empty.hidden && empty.dataset.state) setReviewFeedState(empty.dataset.state);
    const retry = document.querySelector(".footer-review-retry");
    if (retry && !retry.hidden) retry.textContent = reviewFeedText("retry");
    const previousButton = document.querySelector("[data-review-prev]"); const nextButton = document.querySelector("[data-review-next]");
    if (previousButton) previousButton.setAttribute("aria-label", text("previous"));
    if (nextButton) nextButton.setAttribute("aria-label", text("next"));
  }
  document.addEventListener("echora:languagechange", () => {
    updateLocalCopy();
    reviewDialog.querySelectorAll("[data-review-local]").forEach((element) => { element.textContent = text(element.dataset.reviewLocal); });
    reviewDialog.querySelector("textarea").placeholder = text("reviewLimit");
    reviewDialog.querySelector("[data-review-word-count]").textContent = `0 / 50 ${text("reviewWords")}`;
    reviewDialog.querySelector("select").setAttribute("aria-label", text("rating"));
  });
  if (window.EchoraI18n) window.EchoraI18n.setLanguage(locale(), false);

  if (!document.querySelector("#agreement-dialog")) {
    const agreementLink = footer.querySelector("#reopen-agreement");
    if (agreementLink) agreementLink.addEventListener("click", () => { window.location.href = "/"; });
  }

  let reviewIndex = 0;
  let reviewCount = 0;
  const engagement = document.querySelector(".footer-engagement");
  const reviewEmpty = engagement.querySelector("[data-review-empty]");
  const reviewRetry = document.createElement("button");
  reviewRetry.className = "footer-engagement-cta footer-review-retry";
  reviewRetry.type = "button";
  reviewRetry.hidden = true;
  reviewRetry.addEventListener("click", loadPublishedReviews);
  reviewEmpty.setAttribute("role", "status");
  reviewEmpty.setAttribute("aria-live", "polite");
  reviewEmpty.after(reviewRetry);

  function setReviewFeedState(state) {
    reviewEmpty.dataset.state = state;
    reviewEmpty.hidden = state === "loaded";
    reviewRetry.hidden = state !== "error";
    reviewRetry.disabled = state === "loading";
    if (state === "loading") {
      reviewEmpty.textContent = reviewFeedText("loading");
    } else if (state === "empty") {
      reviewEmpty.textContent = text("noReviews");
    } else if (state === "error") {
      reviewEmpty.textContent = reviewFeedText("unavailable");
      reviewRetry.textContent = reviewFeedText("retry");
    }
  }

  function visibleReviews() { return window.innerWidth <= 960 ? 2 : 4; }
  function moveReviews(direction) {
    const track = engagement && engagement.querySelector("[data-review-track]");
    if (!track) return;
    const maxIndex = Math.max(0, reviewCount - visibleReviews());
    reviewIndex = Math.min(maxIndex, Math.max(0, reviewIndex + direction));
    const activeCard = track.children[reviewIndex];
    track.style.transform = `translateX(-${activeCard ? activeCard.offsetLeft : 0}px)`;
    engagement.querySelector("[data-review-prev]").disabled = reviewIndex === 0;
    engagement.querySelector("[data-review-next]").disabled = reviewIndex >= maxIndex;
  }
  engagement.querySelector("[data-review-prev]").addEventListener("click", () => moveReviews(-1));
  engagement.querySelector("[data-review-next]").addEventListener("click", () => moveReviews(1));
  window.addEventListener("resize", () => moveReviews(0), { passive: true });
  function reviewAge(value) {
    const date = Date.parse(value || "");
    if (Number.isNaN(date)) return "Recently";
    const days = Math.max(0, Math.floor((Date.now() - date) / 86400000));
    if (days === 0) return "Today";
    if (days === 1) return "1 day ago";
    if (days < 7) return `${days} days ago`;
    const weeks = Math.floor(days / 7);
    return weeks === 1 ? "1 week ago" : `${weeks} weeks ago`;
  }
  function renderReviews(reviews) {
    const track = engagement.querySelector("[data-review-track]");
    if (!Array.isArray(reviews)) {
      console.error("Echora review response did not contain a review array.");
      setReviewFeedState("error");
      return;
    }
    track.replaceChildren();
    const validReviews = reviews.filter((review) =>
      review &&
      typeof review === "object" &&
      typeof review.content === "string" &&
      review.content.trim()
    );
    if (reviews.length > 0 && validReviews.length === 0) {
      console.error("Echora review response contained no valid review records.");
      reviewCount = 0;
      reviewIndex = 0;
      moveReviews(0);
      setReviewFeedState("error");
      return;
    }
    if (validReviews.length !== reviews.length) {
      console.warn("Echora review response contained invalid records:", {
        invalidCount: reviews.length - validReviews.length,
      });
    }
    const clean = validReviews.map((review) => ({
      text: review.content.trim().split(/\s+/).slice(0, 50).join(" "),
      stars: Math.min(5, Math.max(1, Number(review.stars) || 5)),
      name: typeof review.display_name === "string" && review.display_name.trim()
        ? review.display_name.trim()
        : "Anonymous",
      age: reviewAge(review.published_at || review.created_at),
    }));
    clean.forEach((review) => { const card = document.createElement("article"); card.className = "footer-review-card"; card.innerHTML = `<div class="footer-review-card-head"><div class="footer-review-avatar" aria-hidden="true">${icon("about")}</div><div class="footer-review-author"><strong></strong><small></small></div><div class="footer-review-stars" aria-label="${review.stars} out of 5 stars">${"★".repeat(review.stars)}${"☆".repeat(5 - review.stars)}</div></div><div class="footer-review-quote" aria-hidden="true">“</div><p></p>`; card.querySelector("strong").textContent = review.name; card.querySelector("small").textContent = review.age; card.querySelector("p").textContent = review.text; track.append(card); });
    reviewCount = clean.length;
    reviewIndex = 0;
    track.style.transform = "translateX(0)";
    setReviewFeedState(clean.length > 0 ? "loaded" : "empty");
    moveReviews(0);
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

  let reviewLoadPromise = null;
  let reviewRefreshQueued = false;
  function loadPublishedReviews() {
    if (reviewLoadPromise) {
      reviewRefreshQueued = true;
      return reviewLoadPromise;
    }

    reviewLoadPromise = (async () => {
      do {
        reviewRefreshQueued = false;
        await loadPublishedReviewsOnce();
      } while (reviewRefreshQueued);
    })().finally(() => {
      reviewLoadPromise = null;
      if (reviewRefreshQueued) return loadPublishedReviews();
    });
    return reviewLoadPromise;
  }

  async function loadPublishedReviewsOnce() {
    setReviewFeedState("loading");
    try {
      if (
        typeof apiConfig.apiUrl !== "string" ||
        !apiConfig.apiUrl.trim() ||
        !apiConfig.supabaseAnonKey
      ) {
        throw new Error("The configured API endpoint is unavailable.");
      }

      for (let attempt = 0; attempt < 2; attempt += 1) {
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 8000);
        let response;
        let result;
        try {
          response = await fetch(apiConfig.apiUrl, {
            method: "POST",
            credentials: "omit",
            headers: { "Content-Type": "application/json", apikey: apiConfig.supabaseAnonKey },
            body: JSON.stringify({
              action: "list-reviews",
              visitorToken: getReviewVisitorToken(),
              limit: 50,
              offset: 0,
            }),
            signal: controller.signal,
          });
          if (response.ok) {
            result = await response.json();
          }
        } catch (error) {
          const category = error && error.name === "AbortError"
            ? "timeout"
            : error instanceof SyntaxError
              ? "invalid-json"
              : "network";
          console.error("Echora public review request failed:", { attempt: attempt + 1, category });
          if (attempt === 0 && category !== "invalid-json") {
            await new Promise((resolve) => window.setTimeout(resolve, 250));
            continue;
          }
          throw error;
        } finally {
          window.clearTimeout(timeout);
        }

        if (response.status >= 500 && attempt === 0) {
          console.error("Echora public review API returned a transient server error:", {
            status: response.status,
          });
          await new Promise((resolve) => window.setTimeout(resolve, 250));
          continue;
        }
        if (!response.ok) {
          console.error("Echora public review API request failed:", { status: response.status });
          throw new Error(`Review API returned HTTP ${response.status}.`);
        }

        if (!result || typeof result !== "object" || !Array.isArray(result.reviews)) {
          throw new Error("Review API returned an unexpected response shape.");
        }
        renderReviews(result.reviews);
        return;
      }
    } catch (error) {
      console.error("Echora public review feed unavailable:", error);
      setReviewFeedState("error");
    }
  }

  window.EchoraReviews = { render: renderReviews, load: loadPublishedReviews };
  setReviewFeedState("loading");
  loadPublishedReviews();
})();
