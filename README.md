# Leadzilla

Leadzilla is a lead generation website and dashboard built with HTML, CSS, and JavaScript. Firebase Authentication supports email/password accounts, email verification, password reset, and Google sign-in.

## Run locally

Use Node.js 18 or newer:

```sh
npm start
```

Open [http://localhost:5173](http://localhost:5173). The site needs an HTTP origin for Firebase modules and sign-in redirects; opening the HTML files directly with `file://` will not work.

## Firebase setup

The Firebase web configuration is loaded from a local `firebase-config.js` file that is ignored by Git. Start with the example:

```sh
copy assets/js/firebase-config.example.js assets/js/firebase-config.js
```

Replace the example values with your Firebase web app config. If a key was exposed, revoke or rotate it in Google Cloud Console first, then restrict the replacement key to the domains and APIs this app uses. Never add service-account credentials to this project.

In Firebase Console:

1. Enable **Email/Password** and **Google** under **Authentication → Sign-in method**.
2. Add `localhost` under **Authentication → Settings → Authorized domains** for local development.
3. Add the production hostname before deploying.
4. Review the email verification and password reset templates under **Authentication → Templates**.

`index.html` is the home page. `login.html`, `signup.html`, and `dashboard.html` use the shared Firebase Auth module in `assets/js/`. Images and styles are under `assets/`.

## Production data

The dashboard currently shows sample metrics. Firebase Authentication handles user identity, but private lead data must be protected separately with Firestore Security Rules or a trusted backend. Do not put service-account credentials in this repository.
