import { auth, authReady } from "./firebase.js";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

const page = document.body.dataset.accountPage;
const loginForm = document.querySelector("#loginForm");
const signupForm = document.querySelector("#signupForm");
const message = document.querySelector("#loginMessage, #signupMessage, #dashboardMessage");

const showMessage = (text, kind = "error") => {
  if (!message) return;
  message.textContent = text;
  message.dataset.kind = kind;
};

const errorText = (error) => {
  const code = error?.code || "";
  const messages = {
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/invalid-login-credentials": "Email or password is incorrect.",
    "auth/user-not-found": "Email or password is incorrect.",
    "auth/wrong-password": "Email or password is incorrect.",
    "auth/email-already-in-use": "An account already exists for this email. Try signing in instead.",
    "auth/weak-password": "Choose a stronger password and try again.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/user-disabled": "This account has been disabled. Contact support for help.",
    "auth/too-many-requests": "Too many attempts. Wait a moment and try again.",
    "auth/network-request-failed": "Connection problem. Check your internet connection and try again.",
    "auth/unauthorized-domain": "This site address is not authorized in Firebase Authentication settings.",
    "auth/operation-not-allowed": "This sign-in method is not enabled in Firebase Authentication settings.",
    "auth/popup-blocked": "Your browser blocked the Google sign-in window. Allow pop-ups and try again.",
    "auth/popup-closed-by-user": "Google sign-in was closed before it finished.",
    "auth/account-exists-with-different-credential": "An account already uses this email with another sign-in method. Sign in with that method first.",
  };
  return messages[code] || "We couldn’t complete that request. Please try again.";
};

const setBusy = (button, busy, busyText) => {
  if (!button) return;
  if (busy) {
    button.dataset.idleHtml = button.innerHTML;
    button.textContent = busyText;
    button.disabled = true;
  } else {
    if (button.dataset.idleHtml) button.innerHTML = button.dataset.idleHtml;
    button.disabled = false;
  }
};

document.querySelectorAll("[data-password-toggle], #passwordToggle").forEach((toggle) => {
  toggle.addEventListener("click", () => {
    const inputId = toggle.dataset.passwordToggle || "password";
    const input = document.getElementById(inputId);
    if (!input) return;
    const reveal = input.type === "password";
    input.type = reveal ? "text" : "password";
    toggle.textContent = reveal ? "Hide" : "Show";
    toggle.setAttribute("aria-label", `${reveal ? "Hide" : "Show"} password`);
    toggle.setAttribute("aria-pressed", String(reveal));
  });
});

const googleButton = document.querySelector("#googleSignInButton");
googleButton?.addEventListener("click", async () => {
  setBusy(googleButton, true, "Connecting to Google…");
  showMessage("");
  try {
    await authReady;
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const shouldRedirect = window.matchMedia("(max-width: 700px), (pointer: coarse)").matches;
    if (shouldRedirect) {
      await signInWithRedirect(auth, provider);
      return;
    }
    await signInWithPopup(auth, provider);
  } catch (error) {
    showMessage(errorText(error));
    setBusy(googleButton, false);
  }
});

loginForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!loginForm.reportValidity()) return;
  const button = loginForm.querySelector('[type="submit"]');
  const email = document.querySelector("#email").value.trim();
  const password = document.querySelector("#password").value;
  setBusy(button, true, "Signing in…");
  showMessage("");

  try {
    await authReady;
    const credential = await signInWithEmailAndPassword(auth, email, password);
    if (!credential.user.emailVerified) {
      await sendEmailVerification(credential.user);
      await signOut(auth);
      showMessage("Verify your email first. We sent a fresh verification link to your inbox.", "info");
      setBusy(button, false);
      return;
    }
    window.location.assign("dashboard.html");
  } catch (error) {
    showMessage(errorText(error));
    setBusy(button, false);
  }
});

signupForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!signupForm.reportValidity()) return;
  const name = document.querySelector("#signupName").value.trim();
  const email = document.querySelector("#signupEmail").value.trim();
  const password = document.querySelector("#signupPassword").value;
  const confirmPassword = document.querySelector("#confirmPassword").value;
  const button = signupForm.querySelector('[type="submit"]');

  if (password !== confirmPassword) {
    showMessage("Those passwords don’t match.");
    document.querySelector("#confirmPassword").focus();
    return;
  }

  setBusy(button, true, "Creating account…");
  showMessage("");
  try {
    await authReady;
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName: name });
    await sendEmailVerification(credential.user, {
      url: new URL("login.html?verified=1", window.location.href).href,
    });
    await signOut(auth);
    showMessage("Your account is ready. Check your email to verify it, then sign in.", "info");
    signupForm.reset();
  } catch (error) {
    showMessage(errorText(error));
  } finally {
    setBusy(button, false);
  }
});

document.querySelector("#resetPassword")?.addEventListener("click", async (event) => {
  event.preventDefault();
  const emailInput = document.querySelector("#email");
  if (!emailInput.value.trim()) {
    emailInput.focus();
    showMessage("Enter your email address first, then choose Forgot password.", "info");
    return;
  }
  if (!emailInput.reportValidity()) return;

  try {
    await authReady;
    await sendPasswordResetEmail(auth, emailInput.value.trim());
    showMessage("If an account exists for that address, a password reset email is on its way.", "info");
  } catch (error) {
    showMessage(errorText(error));
  }
});

authReady.then(async () => {
  if (page === "login") {
    if (new URLSearchParams(window.location.search).has("verified")) {
      showMessage("Email verified. You can sign in now.", "info");
    }
    try {
      await getRedirectResult(auth);
    } catch (error) {
      showMessage(errorText(error));
    }
  }

  onAuthStateChanged(auth, (user) => {
    if (page === "dashboard") {
      if (!user || !user.emailVerified) {
        window.location.replace("login.html");
        return;
      }
      const signedInAs = document.querySelector("#signedInAs");
      if (signedInAs) signedInAs.textContent = `Signed in as ${user.displayName || user.email}.`;
      return;
    }

    if (user?.emailVerified) window.location.replace("dashboard.html");
  });
}).catch((error) => {
  showMessage(errorText(error));
});

document.querySelector("#logoutButton")?.addEventListener("click", async (event) => {
  const button = event.currentTarget;
  setBusy(button, true, "Signing out…");
  try {
    await authReady;
    await signOut(auth);
    window.location.assign("login.html");
  } catch (error) {
    showMessage(errorText(error));
    setBusy(button, false);
  }
});
