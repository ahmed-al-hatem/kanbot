# Security policy

## Supported versions

Kanbot is updated continuously. Only the current version is supported: the app deployed at
https://kanbot.ahmadhatem.dev and the API at https://kanbot-api.onrender.com/api, both from the `main` branch.

## What is in scope

Kanbot has a React app and an Express API with accounts, JWT sign-in and an AI assistant. Reports about these are
welcome, for example:

- reading or changing another user's projects, sprints or todos, or acting as another user;
- getting around sign-in, token checks or the rate limits on log in and sign up;
- script injection (XSS) through a todo, a project, a sprint goal or an AI answer (Markdown is meant to be shown
  without raw HTML);
- an open redirect through the `?redirect=` parameter after log in;
- prompt injection that makes the AI assistant leak data from another account or save changes without the user's
  confirmation;
- leaking the token or other secrets, or a dependency vulnerability that is reachable from Kanbot's code.

Out of scope:

- the demo account `demo@kanbot.dev` / `password123`: its password is public on purpose;
- data on the live app disappearing: the free API host has no persistent disk, so data resets on every restart;
- the AI giving a wrong or unhelpful answer, or hitting its daily limit (please open a normal issue);
- denial of service by flooding the free-tier servers, and reports about third-party sites.

Please test only with accounts you create yourself, and don't access or change other people's data.

## Reporting a vulnerability

**Please do not open a public issue.** Report it privately through GitHub:

1. Open the repository's **Security** tab.
2. Choose **Report a vulnerability** and fill in the form.

Include what an attacker could do, the steps to show it, and the browser or tool you used. You can write in English
or Arabic.

The aim is a first reply within 7 days. Once the problem is confirmed, a fix goes out as soon as it is ready, and you
will be credited in the advisory unless you prefer not to be.

<div dir="rtl">

**بالعربية:** لا تنشر الثغرة الأمنية في Issue عام. افتح تبويب **Security** في المستودع واختر **Report a vulnerability**، واشرح ما يمكن للمهاجم فعله مع خطوات توضّح المشكلة. استخدم حسابات أنشأتها بنفسك فقط. نسعى للرد خلال 7 أيام.

</div>
