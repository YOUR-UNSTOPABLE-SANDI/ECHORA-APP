# Echora Privacy Policy

**Draft for review — complete every bracketed item before publishing.** This is a plain-language product draft, not legal advice. Have it reviewed for the laws and locations that apply to the operator and visitors.

**Last updated:** December 23, 2026

**Operator:** [LEGAL NAME OR ORGANIZATION]

**Privacy contact:** sandi_bros1234@kyun.lol

## What Echora does

Echora lets visitors leave a thought, discover and respond to other thoughts, and retrieve responses to their own thought with a private access code. The current website does not require an account and does not ask for a name or email address to use these features.

## Information processed

- **Thoughts and replies:** Text you submit and its creation time are stored in the Echora database. Thoughts may be shown to other visitors through randomized discovery. Replies are returned by the retrieval feature when a valid access code is supplied.
- **Access code:** When you leave a thought, Echora generates a random code and shows it to you once. The database stores a hash, not the original code. The code is a bearer secret: anyone who obtains it may retrieve that thought and its replies. Keep it private. Visitors do not have a self-service deletion feature; an operator-only moderator dashboard can delete content.
- **Visitor token:** The browser creates a random token and keeps it in local storage to support rate limits and prevent responding to your own thought. The server stores hashes of tokens, not the raw token. This token is pseudonymous; it does not verify who you are. Clearing browser storage creates a new token and does not delete thoughts or replies already stored.
- **Preferences:** The browser stores your selected language and theme in local storage.
- **Abuse-prevention data:** The API keeps hashed action keys and rate-limit counters for fixed windows. Expired counters are cleaned during API requests and by an optional scheduled cleanup if enabled.
- **Verification data:** If repeated posting or replying triggers Cloudflare Turnstile, or during moderator sign-in, your browser loads its verification service and sends the verification response to the Echora API. Cloudflare may process technical information as part of that service.
- **Moderator authentication data:** Moderator sign-in uses an email address, a password verified server-side against a PBKDF2 hash, and a one-time code sent through the configured email provider. The API stores only a keyed hash of the one-time code and a hash of the session token. The moderator dashboard permits deletion of thoughts, replies, and reviews; it is not a public reporting or support queue.
- **Service and analytics data:** The site is hosted on Vercel, uses Supabase for its API and database, and includes Vercel Analytics. These providers may process technical request or usage information under their own configurations and terms. Their exact retention periods, processing locations, and logging settings are not specified by this repository and must be confirmed by the operator before publication.

Cloudflare uses client IP addresses to limit API requests at the entry point. Echora does not store raw client IP addresses in its application database. This does **not** mean hosting, database, analytics, verification, or network providers never process IP addresses or other technical metadata.

## How information is used

Information is used to provide posting, discovery, replies, retrieval, abuse prevention, service operation, and site analytics. The browser sends requests to a Supabase Edge Function; it does not query the private application tables directly.

## Visibility and confidentiality

Treat every thought as content that may be read by other visitors. Discovery is randomized, but it is not a private journal. Replies are not part of the discovery feed; however, anyone with the relevant access code can retrieve them. Echora does not verify the identity of the person using a code and cannot promise confidentiality for submitted content.

Do not include passwords, contact details, precise location, financial or identity information, confidential material, or sensitive personal information about yourself or another person.

## Retention and deletion

The current application has no user-facing deletion or editing feature and no configured automatic deletion period for thoughts or replies. They may remain in the database until the operator deletes them through the moderator dashboard. Rate-limit counters have separate, short-lived expiry windows. Provider logs, backups, and analytics retention are controlled by provider configuration and are not established in this repository. To request review of doxxing or harmful content, email sandi_bros1234@kyun.lol. Do not include a private access code in an ordinary message.

To ask about a privacy request, use the published [Security contact](https://askaechora.vercel.app/.well-known/security.txt) until a separate privacy contact is published. The operator must define a reasonable verification and response process before launch. The visitor token is not an account identifier, so Echora may not be able to reliably locate all information associated with a person.

## Children

The website has no age-verification feature. It is not designed for children below **[SET MINIMUM AGE AFTER LEGAL REVIEW]**. If you believe a child has submitted personal information, contact sandi_bros1234@kyun.lol.

## Changes and contact

The operator may update this policy. The publication location for the current version is **https://askaechora.vercel.app/privacy.html**. For privacy questions or requests, contact sandi_bros1234@kyun.lol.
