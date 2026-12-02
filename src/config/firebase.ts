import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

// QA-01: VITE_E2E=1 (local Playwright runs only) never touches Firebase. Without it, Vite folds this to the normal path.
export const E2E = import.meta.env.VITE_E2E === '1';

const app = E2E ? null : initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
});
export const auth = app && getAuth(app);
