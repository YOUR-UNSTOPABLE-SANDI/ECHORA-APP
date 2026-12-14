# ECHORA

## Leave a thought. Receive an echo

## 1. Project Overview

Echora is an anonymous, stranger-to-stranger suggestion and response platform designed to create meaningful human connections without revealing anyone's identity.

The concept is simple:

Someone visits Echora, writes something they want to express, share, or get off their mind, and submits it anonymously. Another completely unrelated stranger encounters that submission and can respond with a single message.

The original poster can later return to Echora using a randomly generated private access code to read the responses they received.

There are no accounts, profiles, usernames, followers, friend lists, or direct messaging systems.

Echora isn't another social media platform. It's a minimal, anonymous space where one human being can reach another without knowing who they are.

## 2. Core Philosophy

Echora is built around five principles:

- **Complete anonymity:** Neither participant needs to know the other's identity.
- **One-way communication:** A stranger can respond to a submission, but cannot initiate a conversation afterward.
- **Simplicity:** No unnecessary social features, engagement mechanics, or complicated interactions.
- **Human connection:** Encourage thoughtful, genuine responses rather than superficial engagement.
- **Privacy:** Collect as little personal information as reasonably possible.

## 3. How the Platform Works

### A. Creating a Post

1. A visitor opens Echora.
2. They encounter a simple text input asking what's on their mind.
3. They write their thoughts, feelings, questions, or suggestions.
4. They submit their message anonymously.
5. The system generates a unique, sufficiently random private access code.
6. The access code is displayed to the original poster.
7. The poster must save this code because it is their only way to retrieve their responses.

### B. Responding to a Stranger

1. Another visitor encounters an unanswered or answerable anonymous submission.
2. They read the original message.
3. They can write one response.
4. They submit their response anonymously.
5. Once submitted, the interaction is complete.

The respondent cannot:

- Reply to their own response.
- Continue the conversation.
- Contact the original poster.
- Discover the original poster's identity.
- Access the original poster's private access code.

### C. Retrieving Responses

1. The original poster revisits Echora.
2. They enter their private access code.
3. The backend securely verifies the code.
4. The system retrieves the corresponding original post and its responses.
5. Only the person possessing the valid access code can access those responses.

There must be no public endpoint that exposes private responses or access credentials.

## 4. Functional Requirements

### Posting System

- Anonymous text submissions.
- Input validation and character limits.
- Unique post identifiers.
- Randomly generated private access codes.
- Submission timestamps where necessary.
- Protection against spam and automated abuse.

### Stranger Response System

- Display eligible anonymous submissions.
- Allow one response per visitor per post, enforced server-side.
- Prevent duplicate submissions.
- No response-to-response functionality.
- No direct messaging.

### Private Access System

- Secure access-code verification.
- Private response retrieval.
- No conventional account registration.
- No password or email requirement.
- Protection against code guessing and brute-force attempts.

### Moderation System

- Inappropriate-content reporting.
- Spam prevention.
- Abuse detection.
- Content moderation safeguards.
- Rate limiting.

## 5. Technology Stack

Use a lightweight architecture without introducing unnecessary frameworks.

### Frontend

- HTML5
- CSS3
- Vanilla JavaScript

### Backend and Database

- Supabase
- PostgreSQL
- Supabase Edge Functions where appropriate
- Row Level Security (RLS)

### Deployment

- GitHub for source control.
- Vercel for frontend hosting.
- Supabase for backend infrastructure.

## 6. Design Direction

The visual identity should communicate calmness, mystery, simplicity, and emotional openness.

Avoid making the interface look like a conventional social media application.

Design characteristics:

- Minimalist interface.
- Elegant typography.
- Comfortable spacing.
- Subtle animations.
- Smooth transitions.
- Responsive layouts.
- Carefully selected colors.
- Excellent mobile experience.

The interface should feel welcoming without being overly cheerful or artificially emotional.

## 7. Privacy and Security Requirements

Privacy is a fundamental architectural requirement, not merely a design feature.

- Do not require user accounts.
- Do not expose IP addresses or identifying metadata to other visitors.
- Avoid unnecessary tracking and analytics.
- Never expose Supabase service-role credentials.
- Store access-code hashes rather than plaintext codes.
- Implement server-side authorization.
- Use RLS for database protection.
- Prevent unauthorized access to private responses.
- Protect submission and retrieval endpoints against abuse.

Be transparent that anonymous participation does not necessarily mean that infrastructure providers process zero technical metadata.

## 8. What Echora Must NOT Become

Do not introduce:

- User profiles.
- Followers or following.
- Likes or reaction counts.
- Public comment sections.
- Chat rooms.
- Direct messaging.
- Public identities.
- Social popularity rankings.
- Unnecessary gamification.

The platform should preserve its original one-post-to-many-independent-responses concept.

## 9. The Intended Experience

Imagine someone having a difficult day.

They open Echora and write something they cannot comfortably express elsewhere.

A stranger reads it and leaves a thoughtful response.

The original poster returns later, enters their private code, and discovers that someone took the time to respond.

Neither person knows the other's name.

Neither needs to.

That is Echora.

## 10. Final Development Objective

Build Echora as a production-ready, privacy-conscious anonymous communication platform.

Prioritize:

1. Backend architecture.
2. Database integrity.
3. Security and anonymity.
4. Reliable post and response management.
5. Simple, elegant UI/UX.
6. Accessibility and responsiveness.
7. Performance and scalability.

Do not compromise the fundamental one-way interaction model for conventional social media functionality.

**ECHORA — Leave a thought. Receive an echo.**
