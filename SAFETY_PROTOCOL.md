# Echora Safety and Content-Handling Protocol

**Operator working draft — not a public response-time promise.** The current application has no public in-product reporting, moderation queue, user blocking, or self-service deletion. A private moderator dashboard can delete thoughts, replies, and reviews; this protocol does not imply continuous monitoring.

**Responsible operator:** [NAME / ROLE]

**Safety contact:** sandi_bros1234@kyun.lol

**Target review window:** [SET A REALISTIC WINDOW AND COVERAGE]

**Last reviewed:** December 23, 2026

## 1. Before public launch

Do not publish this protocol as an active reporting service until the operator has:

1. Set up and tested a monitored contact channel and assigned a responsible operator.
2. Defined the minimum age, privacy-request process, content-retention policy, and applicable jurisdiction with appropriate legal review.
3. Decided what reports can be handled, how to preserve only necessary evidence, and who may access the Supabase project.
4. Made clear that Echora is not continuously monitored and is not an emergency or crisis-response service.

Do not imply that there is a report button or guaranteed response time unless one is actually implemented and staffed.

## 2. Report intake

When a report arrives through the operator's published channel:

- Acknowledge it only if the channel is monitored and an acknowledgement can be delivered.
- Ask for the minimum information needed to identify the concern, such as the visible thought text and approximate time or the page/action involved.
- Do not ask the reporter to disclose passwords, identity documents, unrelated personal details, or an access code in an ordinary email.
- Treat reports and reporter information as confidential operational data; restrict access to the assigned operator.
- Record the time received, issue category, action taken, and follow-up needed without copying unnecessary sensitive details.

## 3. Triage

Prioritize reports that appear to involve:

1. Credible imminent threats or indications that a person may be in immediate danger.
2. Child exploitation or sexual abuse, non-consensual intimate material, or doxxing.
3. Targeted harassment, threats, or disclosure of sensitive personal information.
4. Spam, service abuse, suspected unauthorized access, or ordinary guideline concerns.

Echora cannot identify visitors reliably and does not provide emergency dispatch. If available information indicates immediate danger, follow applicable law and the operator's emergency procedures; direct the reporter to appropriate local emergency services when appropriate. Do not promise that Echora can intervene or identify an anonymous poster.

## 4. Review and action

The assigned operator should assess the reported content against the published [User Guidelines](./USER_GUIDELINES.md) and applicable law, document the reason for the decision, and take only an authorized, proportionate action.

The current site has no moderation controls. Do not describe manual database edits as a built-in feature. If the operator decides that content must be removed or restricted, use a separately approved, least-privilege procedure, verify the target carefully, and keep an audit record. Do not change RLS, database schemas, API behavior, or security settings as an improvised moderation response.

Tell the reporter what can appropriately be shared, without exposing another visitor's private data. Do not disclose a poster's identity; the system does not establish one.

## 5. Privacy and deletion requests

The site has no self-service content deletion. Route privacy requests to **[PRIVACY CONTACT]** and follow the published [Privacy Policy](./PRIVACY_POLICY.md). The visitor token is pseudonymous and may not reliably identify all activity belonging to a person. A private access code is sensitive; do not request it through an insecure channel or promise that it enables deletion.

Set and document a retention schedule before launch. The current database has no automatic expiry for thoughts or replies. Provider logs, backups, and analytics require separate review under the relevant provider settings.

## 6. Security incident

For suspected exposure of credentials, unauthorized database access, or loss of visitor data:

1. Notify the responsible operator and restrict access to the incident details.
2. Preserve relevant logs and evidence through approved provider controls; do not publish secrets or sensitive visitor content.
3. Revoke or rotate exposed credentials using the provider's supported process.
4. Assess affected data and follow applicable legal, contractual, and provider notification requirements with qualified advice.
5. Record the timeline, impact, decisions, corrective actions, and any required notifications.

## 7. Review

The responsible operator should review this procedure and the linked public documents periodically and whenever the product, providers, data practices, or applicable requirements change. Keep the public promises aligned with the actual application and staffed operational process.
