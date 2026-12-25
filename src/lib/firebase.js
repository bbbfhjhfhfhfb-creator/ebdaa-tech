import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

let cachedApp = null;

export function getFirebaseConfig() {
  const fromEnv = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
  };
  if (fromEnv.apiKey && fromEnv.projectId) return fromEnv;
  try {
    const saved = localStorage.getItem('ebdaa_firebase_config');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.apiKey && parsed.projectId) return parsed;
    }
  } catch {
    // ignore invalid json
  }
  return null;
}

export function initFirebase() {
  const cfg = getFirebaseConfig();
  if (!cfg) return null;
  if (!cachedApp) {
    cachedApp = getApps().length ? getApps()[0] : initializeApp(cfg);
  }
  return {
    app: cachedApp,
    auth: getAuth(cachedApp),
    db: getFirestore(cachedApp),
    projectId: cfg.projectId
  };
}

export async function syncProjectToFirestore(project, files, ownerId) {
  const fb = initFirebase();
  if (!fb) {
    throw new Error('لم يتم ربط إعدادات Firebase بعد. أضف مفاتيح Firebase في الإعدادات أو ملف .env.');
  }
  await setDoc(doc(fb.db, 'projects', project.id), {
    name: project.name,
    description: project.description || '',
    ownerId: ownerId || project.user_id,
    files,
    updatedAt: new Date().toISOString()
  });
  return fb.projectId;
}
