(function () {
  "use strict";

  const faqList = document.querySelector("#faq-list");
  const additionalFaqs = [
    ["privacy", "Do I need an account to use Echora?", "No. Echora does not require a sign-up or public profile."],
    ["privacy", "Does Echora ask for my name?", "No. Do not add your name or identifying details to a thought or reply."],
    ["privacy", "Does Echora ask for my email address?", "No. The current experience is built around a private access code, not an email account."],
    ["privacy", "Is my thought completely private?", "No. A thought can be shown to another visitor through discovery, so anonymous does not mean confidential."],
    ["privacy", "Are my replies placed in the discovery feed?", "No. Replies stay out of public discovery and are returned through the associated private access code."],
    ["privacy", "What is the private access code used for?", "It is the bearer code used to return to your thought and retrieve its replies."],
    ["privacy", "Can support reset my private access code?", "No. The current site cannot recover or reset a lost private access code."],
    ["privacy", "Should I share my private access code?", "No. Anyone who has it may retrieve the associated thought and replies."],
    ["privacy", "Where is my private access code stored?", "The original code is shown once. Echora stores a hash rather than the original code."],
    ["privacy", "What happens if I clear browser storage?", "Your browser may receive a new visitor token, but clearing storage does not delete existing thoughts or replies."],
    ["privacy", "What preferences are saved locally?", "The selected language, theme, and the browser token may be saved locally."],
    ["privacy", "Does anonymous mean invisible to hosting providers?", "No. Hosting, database, analytics, and verification providers may process technical request information."],
    ["privacy", "Does Echora use my IP for application rate limits?", "The Echora API does not use IP addresses for its application rate limits, though infrastructure providers may process technical metadata."],
    ["privacy", "Does Echora use analytics?", "The site may use hosting analytics. See the Privacy Policy for the current provider details."],
    ["privacy", "How long are thoughts kept?", "The current application has no configured automatic expiry for thoughts or replies."],
    ["privacy", "Can I request deletion from the page?", "There is no self-service deletion control in the current website."],
    ["privacy", "Can I edit a thought after posting?", "No. The current website does not provide self-service editing."],
    ["privacy", "Can I remove a reply after sending it?", "No self-service reply deletion is available in the current website."],
    ["privacy", "Can other visitors see my private access code?", "The code is intended to stay with you. Do not include it in public text or share it with others."],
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
    ["privacy", "Can I use a shared computer?", "You can, but take care not to leave your private access code or browser state available to the next person."],
    ["privacy", "What is a visitor token?", "It is a random browser value used to support abuse prevention and prevent responding to your own thought; the server stores only its hash."],
    ["privacy", "Can a new visitor token delete my data?", "No. A new token does not delete stored thoughts or replies."],
    ["privacy", "Does Echora promise confidentiality?", "No. The service is anonymous between visitors, but thoughts may be discovered and infrastructure providers may process technical data."],
    ["privacy", "What should I do if I accidentally post sensitive information?", "Assume it may be visible and contact the published security or moderation contact without sending your private access code in the message."],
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
    ["boundaries", "Who can retrieve replies?", "Someone with the associated private access code can retrieve the thought and its replies."],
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
    ["boundaries", "Can I ask for someone's password?", "No. Never request or share passwords, private access codes, or authentication secrets."],
    ["boundaries", "Can I impersonate someone?", "Do not deceive, target, or impersonate another person through the service."],
    ["boundaries", "Can I use Echora for advertising?", "Keep the space focused on thoughtful exchange; spam and promotional abuse are not welcome."],
    ["boundaries", "Can I post copyrighted writing?", "Only submit content you have the right to share, and avoid copying someone else's protected work."],
    ["boundaries", "What if a thought breaks the guidelines?", "Do not amplify it or respond abusively. Use the published security contact for a non-sensitive concern and never include a private access code."],
    ["boundaries", "Does the security contact guarantee a fast reply?", "No. The site is not continuously monitored, so the security contact is not an emergency channel."],
    ["boundaries", "Can I report an immediate emergency to Echora?", "No. Contact local emergency services directly for immediate danger."],
    ["boundaries", "Is there an in-product report button?", "The current website does not provide an in-product reporting button or moderation queue."],
    ["boundaries", "Is there user blocking?", "The current website does not provide user blocking."],
    ["boundaries", "Can moderators guarantee content removal?", "The current site has no self-service deletion and does not promise continuous moderation or guaranteed removal."],
    ["boundaries", "Can I use Echora if I am under the applicable age?", "The website has no age-verification feature and is not intended for children below the applicable legal minimum age."],
    ["boundaries", "Can I use Echora anonymously and still be responsible?", "Yes. Anonymous exchange does not remove your responsibility to follow the law and the User Guidelines."],
    ["boundaries", "What does 'no profile required' mean?", "You can use the core exchange without creating a public identity or profile."],
    ["boundaries", "Can I make my thought confidential later?", "No. Decide what you are comfortable sharing before posting; the current site has no self-service privacy conversion."],
    ["boundaries", "Can I change the private access code?", "No. The private access code cannot be changed or reset through the current website."],
    ["boundaries", "Can I open the FAQ without accepting the notice?", "The public page displays the same agreement notice so visitors can review the boundaries before entering."],
    ["boundaries", "Do the About and FAQ pages change the service rules?", "No. They explain the same core rules and do not create different privacy or access conditions."],
    ["boundaries", "Why does Echora use calm language about limits?", "Clear, calm boundaries help visitors understand what the service can and cannot safely provide."],
    ["boundaries", "Can Echora promise uninterrupted availability?", "No. The service is provided on an as-available basis."]
  ];

  const faqQuestionLocales = {
    fr: [
      "Ai-je besoin d’un compte pour utiliser Echora ?", "Echora demande-t-il mon nom ?", "Echora demande-t-il mon adresse e-mail ?", "Ma pensée est-elle complètement privée ?", "Mes réponses apparaissent-elles dans le fil de découverte ?", "À quoi sert la clé d’accès ?", "Le support peut-il réinitialiser ma clé d’accès ?", "Dois-je partager ma clé d’accès ?", "Où ma clé d’accès est-elle conservée ?", "Que se passe-t-il si je vide le stockage du navigateur ?", "Quelles préférences sont enregistrées localement ?", "L’anonymat signifie-t-il que je suis invisible pour les hébergeurs ?", "Echora utilise-t-il mon adresse IP pour limiter les actions ?", "Echora utilise-t-il des outils d’analyse ?", "Combien de temps les pensées sont-elles conservées ?", "Puis-je demander une suppression depuis la page ?", "Puis-je modifier une pensée après sa publication ?", "Puis-je supprimer une réponse après l’envoi ?", "D’autres visiteurs peuvent-ils voir ma clé d’accès ?", "Une pensée peut-elle contenir une coordonnée ?", "Puis-je inclure des informations financières ?", "Puis-je inclure des documents d’identité ?", "Le site crée-t-il un profil public pour moi ?", "Ma pensée peut-elle être indexée comme une page publique ?", "Les filtres de catégories sont-ils privés ?", "Changer de langue envoie-t-il ma pensée quelque part ?", "Changer de thème affecte-t-il mes données ?", "Puis-je utiliser Echora sans activer les analyses ?", "Echora lit-il les fichiers de mon navigateur ?", "Puis-je utiliser Echora sur un ordinateur partagé ?", "Qu’est-ce qu’un jeton visiteur ?", "Un nouveau jeton visiteur peut-il supprimer mes données ?", "Echora promet-il la confidentialité ?", "Que faire si je publie accidentellement une information sensible ?", "Puis-je mettre les informations privées de quelqu’un dans une pensée ?", "Les pages About et FAQ sont-elles des espaces de compte ?", "Pourquoi le site affiche-t-il un accord de politique ?", "Puis-je lire les politiques avant d’accepter ?", "Que se passe-t-il si je refuse l’accord ?", "Le texte des politiques peut-il changer ?", "Qu’est-ce qu’une pensée ?", "Quelle longueur donner à une pensée ?", "Puis-je publier plusieurs pensées à la suite ?", "Puis-je découvrir ma propre pensée ?", "Puis-je répondre plusieurs fois à la même pensée ?", "Puis-je répondre à une pensée que j’ai publiée ?", "Comment les pensées sont-elles choisies pour la découverte ?", "Pourquoi n’ai-je pas vu une pensée précise ?", "Puis-je rechercher toutes les pensées ?", "Les réponses sont-elles visibles par tout le monde ?", "Qui peut récupérer les réponses ?", "Echora est-il modéré en temps réel ?", "Echora est-il un service de crise ?", "Que faire en cas de danger immédiat ?", "Puis-je demander un conseil médical ?", "Puis-je demander un conseil juridique ?", "Puis-je utiliser Echora pour harceler quelqu’un ?", "Puis-je publier un contenu haineux ou discriminatoire ?", "Puis-je publier des menaces ?", "Puis-je encourager l’automutilation ?", "Puis-je publier du contenu sexuel ?", "Puis-je publier du contenu concernant un enfant ?", "Puis-je publier un logiciel malveillant ou des instructions dangereuses ?", "Puis-je automatiser le service ?", "Pourquoi une vérification rapide est-elle apparue ?", "Puis-je contourner la vérification ?", "Puis-je aspirer le fil de découverte ?", "Puis-je tester l’API sans autorisation ?", "Qu’est-ce qui fait une bonne réponse ?", "Dois-je diagnostiquer la personne qui a écrit une pensée ?", "Dois-je promettre de garder une pensée secrète ?", "Puis-je demander le mot de passe de quelqu’un ?", "Puis-je me faire passer pour quelqu’un d’autre ?", "Puis-je utiliser Echora pour faire de la publicité ?", "Puis-je publier un texte protégé par le droit d’auteur ?", "Que faire si une pensée enfreint les règles ?", "Le contact sécurité garantit-il une réponse rapide ?", "Puis-je signaler une urgence immédiate à Echora ?", "Existe-t-il un bouton de signalement intégré ?", "Existe-t-il un blocage des utilisateurs ?", "Les modérateurs peuvent-ils garantir la suppression d’un contenu ?", "Puis-je utiliser Echora si je n’ai pas l’âge requis ?", "Puis-je rester anonyme tout en étant responsable ?", "Que signifie « aucun profil requis » ?", "Puis-je rendre ma pensée confidentielle plus tard ?", "Puis-je modifier la clé d’accès ?", "Puis-je ouvrir la FAQ sans accepter l’avis ?", "Les pages About et FAQ changent-elles les règles du service ?", "Pourquoi Echora parle-t-il calmement de ses limites ?", "Echora peut-il garantir une disponibilité sans interruption ?"
    ],
    es: [
      "¿Necesito una cuenta para usar Echora?", "¿Echora pide mi nombre?", "¿Echora pide mi correo electrónico?", "¿Mi pensamiento es completamente privado?", "¿Mis respuestas aparecen en el feed de descubrimiento?", "¿Para qué sirve la clave de acceso?", "¿El soporte puede restablecer mi clave de acceso?", "¿Debo compartir mi clave de acceso?", "¿Dónde se guarda mi clave de acceso?", "¿Qué ocurre si borro el almacenamiento del navegador?", "¿Qué preferencias se guardan localmente?", "¿Anónimo significa invisible para los proveedores de alojamiento?", "¿Echora usa mi IP para los límites de acciones?", "¿Echora usa analítica?", "¿Cuánto tiempo se conservan los pensamientos?", "¿Puedo solicitar la eliminación desde la página?", "¿Puedo editar un pensamiento después de publicarlo?", "¿Puedo eliminar una respuesta después de enviarla?", "¿Otros visitantes pueden ver mi clave de acceso?", "¿Puede un pensamiento incluir datos de contacto?", "¿Puedo incluir información financiera?", "¿Puedo incluir documentos de identidad?", "¿El sitio crea un perfil público para mí?", "¿Mi pensamiento puede indexarse como página pública?", "¿Los filtros de categorías son privados?", "¿Cambiar el idioma envía mi pensamiento a algún sitio?", "¿Cambiar el tema afecta mis datos?", "¿Puedo usar Echora sin activar analítica?", "¿Echora lee los archivos de mi navegador?", "¿Puedo usar Echora en un ordenador compartido?", "¿Qué es un token de visitante?", "¿Un nuevo token de visitante puede borrar mis datos?", "¿Echora promete confidencialidad?", "¿Qué hago si publico información sensible por accidente?", "¿Puedo poner información privada de otra persona en un pensamiento?", "¿Las páginas About y FAQ son áreas de cuenta?", "¿Por qué el sitio muestra un acuerdo de políticas?", "¿Puedo leer las políticas antes de aceptar?", "¿Qué ocurre si rechazo el acuerdo?", "¿Puede cambiar el texto de las políticas?", "¿Qué es un pensamiento?", "¿Qué extensión debería tener un pensamiento?", "¿Puedo publicar varios pensamientos seguidos?", "¿Puedo descubrir mi propio pensamiento?", "¿Puedo responder varias veces al mismo pensamiento?", "¿Puedo responder a un pensamiento que publiqué?", "¿Cómo se eligen los pensamientos para descubrirlos?", "¿Por qué no vi un pensamiento concreto?", "¿Puedo buscar todos los pensamientos?", "¿Las respuestas son visibles para todos?", "¿Quién puede recuperar las respuestas?", "¿Echora tiene moderación en tiempo real?", "¿Echora es un servicio de crisis?", "¿Qué hago ante un peligro inmediato?", "¿Puedo pedir consejo médico?", "¿Puedo pedir consejo legal?", "¿Puedo usar Echora para acosar?", "¿Puedo publicar contenido de odio o discriminatorio?", "¿Puedo publicar amenazas?", "¿Puedo fomentar la autolesión?", "¿Puedo publicar contenido sexual?", "¿Puedo publicar contenido sobre un menor?", "¿Puedo publicar malware o instrucciones peligrosas?", "¿Puedo automatizar el servicio?", "¿Por qué apareció una verificación rápida?", "¿Puedo saltarme la verificación?", "¿Puedo extraer el feed de descubrimiento?", "¿Puedo probar la API sin permiso?", "¿Qué hace que una respuesta sea buena?", "¿Debo diagnosticar a quien escribió un pensamiento?", "¿Debo prometer guardar un pensamiento en secreto?", "¿Puedo pedir la contraseña de alguien?", "¿Puedo hacerme pasar por otra persona?", "¿Puedo usar Echora para publicidad?", "¿Puedo publicar un texto protegido por derechos de autor?", "¿Qué hago si un pensamiento infringe las normas?", "¿El contacto de seguridad garantiza una respuesta rápida?", "¿Puedo informar a Echora de una emergencia inmediata?", "¿Hay un botón de denuncia dentro del sitio?", "¿Existe el bloqueo de usuarios?", "¿Los moderadores pueden garantizar que se retire un contenido?", "¿Puedo usar Echora si no tengo la edad aplicable?", "¿Puedo ser anónimo y seguir siendo responsable?", "¿Qué significa «no se requiere perfil»?", "¿Puedo hacer confidencial mi pensamiento más tarde?", "¿Puedo cambiar la clave de acceso?", "¿Puedo abrir la FAQ sin aceptar el aviso?", "¿Las páginas About y FAQ cambian las reglas del servicio?", "¿Por qué Echora habla con calma de sus límites?", "¿Echora puede garantizar disponibilidad continua?"
    ],
    ja: [
      "Echoraの利用にアカウントは必要ですか？", "Echoraは名前を求めますか？", "Echoraはメールアドレスを求めますか？", "私の思いは完全に非公開ですか？", "返信は発見フィードに表示されますか？", "アクセスキーは何に使いますか？", "サポートでアクセスキーを再設定できますか？", "アクセスキーを共有してもよいですか？", "アクセスキーはどこに保存されますか？", "ブラウザの保存データを消すとどうなりますか？", "どの設定が端末に保存されますか？", "匿名ならホスティング事業者にも見えませんか？", "Echoraはレート制限にIPアドレスを使いますか？", "Echoraは分析ツールを使いますか？", "思いはどのくらい保存されますか？", "ページから削除を依頼できますか？", "投稿後に思いを編集できますか？", "送信後に返信を削除できますか？", "他の訪問者にアクセスキーを見られますか？", "思いに連絡先を含めてもよいですか？", "金融情報を含めてもよいですか？", "本人確認書類を含めてもよいですか？", "サイトは私の公開プロフィールを作りますか？", "思いが公開ページとして検索に登録されますか？", "カテゴリーフィルターは非公開ですか？", "言語を変えると私の思いが送信されますか？", "テーマを変えるとデータに影響しますか？", "分析を有効にせずEchoraを使えますか？", "Echoraはブラウザのファイルを読みますか？", "共有パソコンでEchoraを使えますか？", "訪問者トークンとは何ですか？", "新しい訪問者トークンでデータを削除できますか？", "Echoraは秘密保持を約束しますか？", "誤って機密情報を投稿したらどうしますか？", "他人の個人情報を思いに書いてもよいですか？", "AboutとFAQはアカウント画面ですか？", "なぜサイトにポリシー同意が表示されますか？", "同意する前にポリシーを読めますか？", "同意を拒否するとどうなりますか？", "ポリシーの文章は変わることがありますか？", "思いとは何ですか？", "思いはどのくらいの長さにすべきですか？", "続けて複数の思いを投稿できますか？", "自分の思いを発見できますか？", "同じ思いに何度も返信できますか？", "自分が投稿した思いに返信できますか？", "発見する思いはどう選ばれますか？", "特定の思いが表示されなかったのはなぜですか？", "すべての思いを検索できますか？", "返信は誰でも見られますか？", "誰が返信を取得できますか？", "Echoraはリアルタイムでモデレーションされますか？", "Echoraは危機支援サービスですか？", "緊急の危険があるときはどうしますか？", "医療アドバイスを求められますか？", "法律相談を求められますか？", "嫌がらせ目的でEchoraを使えますか？", "差別的または憎悪的な内容を投稿できますか？", "脅迫を投稿できますか？", "自傷を促す内容を投稿できますか？", "性的な内容を投稿できますか？", "子どもに関する内容を投稿できますか？", "マルウェアや危険な手順を投稿できますか？", "サービスを自動化できますか？", "簡単な確認が表示されたのはなぜですか？", "確認を回避できますか？", "発見フィードをスクレイピングできますか？", "許可なくAPIをテストできますか？", "良い返信とはどんなものですか？", "思いを書いた人を診断すべきですか？", "思いを秘密にすると約束すべきですか？", "誰かのパスワードを尋ねてもよいですか？", "他人になりすましてもよいですか？", "広告目的でEchoraを使えますか？", "著作権のある文章を投稿できますか？", "ルール違反の思いを見つけたらどうしますか？", "セキュリティ連絡先は早い返信を保証しますか？", "緊急事態をEchoraに報告できますか？", "サイト内に報告ボタンはありますか？", "ユーザーブロック機能はありますか？", "モデレーターは削除を保証できますか？", "対象年齢未満でもEchoraを使えますか？", "匿名でも責任を負う必要がありますか？", "「プロフィール不要」とはどういう意味ですか？", "後から思いを非公開にできますか？", "アクセスキーを変更できますか？", "通知に同意せずFAQを開けますか？", "AboutとFAQでサービスのルールは変わりますか？", "Echoraが制限を穏やかに説明するのはなぜですか？", "Echoraは継続的な利用可能性を保証できますか？"
    ],
    zh: [
      "使用 Echora 需要账户吗？", "Echora 会要求我的姓名吗？", "Echora 会要求我的电子邮箱吗？", "我的想法完全私密吗？", "我的回复会出现在发现流中吗？", "访问密钥有什么用？", "支持人员可以重置我的访问密钥吗？", "我应该分享访问密钥吗？", "访问密钥保存在哪里？", "清除浏览器存储后会发生什么？", "哪些偏好会保存在本地？", "匿名是否意味着托管服务商也看不见我？", "Echora 会用我的 IP 做操作限制吗？", "Echora 使用分析工具吗？", "想法会保存多久？", "我可以从页面请求删除吗？", "发布后可以编辑想法吗？", "发送后可以删除回复吗？", "其他访客能看到我的访问密钥吗？", "想法中可以包含联系方式吗？", "可以包含财务信息吗？", "可以包含身份证明文件吗？", "网站会为我创建公开资料吗？", "我的想法会被收录为公开页面吗？", "分类筛选是私密的吗？", "更改语言会把我的想法发送到别处吗？", "更改主题会影响我的数据吗？", "不启用分析也能使用 Echora 吗？", "Echora 会读取浏览器文件吗？", "可以在共享电脑上使用 Echora 吗？", "访客令牌是什么？", "新的访客令牌能删除我的数据吗？", "Echora 会承诺保密吗？", "如果误发了敏感信息该怎么办？", "可以把他人的私人信息写进想法吗？", "About 和 FAQ 页面是账户区域吗？", "为什么网站会显示政策同意提示？", "接受前可以阅读政策吗？", "拒绝同意后会发生什么？", "政策文字会改变吗？", "什么是想法？", "想法应该写多长？", "可以连续发布多个想法吗？", "可以发现自己的想法吗？", "可以多次回复同一个想法吗？", "可以回复自己发布的想法吗？", "发现内容如何选择？", "为什么没有看到某个想法？", "可以搜索所有想法吗？", "回复所有人都能看到吗？", "谁可以获取回复？", "Echora 会实时审核吗？", "Echora 是危机支持服务吗？", "遇到紧急危险时该怎么办？", "可以寻求医疗建议吗？", "可以寻求法律建议吗？", "可以用 Echora 骚扰他人吗？", "可以发布仇恨或歧视内容吗？", "可以发布威胁吗？", "可以鼓励自残吗？", "可以发布色情内容吗？", "可以发布涉及儿童的内容吗？", "可以发布恶意软件或危险指令吗？", "可以自动化使用服务吗？", "为什么出现了快速验证？", "可以绕过验证吗？", "可以抓取发现流吗？", "可以未经许可测试 API 吗？", "怎样才算好的回复？", "应该诊断写下想法的人吗？", "应该承诺替对方保守秘密吗？", "可以索要别人的密码吗？", "可以冒充他人吗？", "可以用 Echora 做广告吗？", "可以发布受版权保护的文字吗？", "如果想法违反规则该怎么办？", "安全联系渠道保证快速回复吗？", "可以向 Echora 报告紧急情况吗？", "网站内有举报按钮吗？", "有用户屏蔽功能吗？", "版主能保证删除内容吗？", "未达到适用年龄可以使用 Echora 吗？", "保持匿名也需要承担责任吗？", "“无需资料”是什么意思？", "之后可以把想法改为私密吗？", "可以更改访问密钥吗？", "不接受提示也能打开 FAQ 吗？", "About 和 FAQ 页面会改变服务规则吗？", "为什么 Echora 用平静的语气说明限制？", "Echora 能保证持续可用吗？"
    ]
  };

  if (faqList) {
    additionalFaqs.forEach(function (faq, index) {
      const item = document.createElement("details");
      item.className = "faq-item";
      item.id = "faq-extra-" + String(index + 11).padStart(3, "0");
      item.dataset.faqCategory = faq[0];
      const summary = document.createElement("summary");
      summary.dataset.faqExtraIndex = String(index);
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

  function currentLocale() {
    const saved = window.localStorage.getItem("echora.language");
    return Object.prototype.hasOwnProperty.call(faqQuestionLocales, saved) ? saved : "en";
  }

  function applyExtraFaqQuestions(locale) {
    const translations = faqQuestionLocales[locale];
    document.querySelectorAll("[data-faq-extra-index]").forEach(function (summary) {
      const index = Number(summary.dataset.faqExtraIndex);
      summary.textContent = translations && translations[index] ? translations[index] : additionalFaqs[index][1];
    });
  }

  applyExtraFaqQuestions(currentLocale());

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

  document.addEventListener("echora:languagechange", function (event) {
    document.querySelectorAll("meta[data-i18n-content]").forEach(function (meta) {
      meta.setAttribute("content", window.EchoraI18n.t(meta.dataset.i18nContent));
    });
    updatePager();
    applyExtraFaqQuestions(event.detail && event.detail.locale ? event.detail.locale : currentLocale());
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
