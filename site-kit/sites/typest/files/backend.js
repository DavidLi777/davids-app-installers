/* typest — Firebase backend for the self-hosted release.
   Active only when firebase-config.js defines window.TYPEST_FIREBASE and the Firebase SDK has loaded.
   Provides: real accounts (email/password, Google, Apple, Microsoft, Facebook, GitHub, X), Firestore storage
   with the same collections the site already uses, and owner detection from an admin e-mail list. */
(function () {
  const cfg = window.TYPEST_FIREBASE;
  if (!cfg || !window.firebase || !firebase.initializeApp) return;
  firebase.initializeApp(cfg.firebaseConfig);
  const auth = firebase.auth(), fs = firebase.firestore();
  const admins = (cfg.admins || []).map(e => e.toLowerCase());
  const providers = {
    google: () => new firebase.auth.GoogleAuthProvider(), apple: () => new firebase.auth.OAuthProvider('apple.com'), microsoft: () => new firebase.auth.OAuthProvider('microsoft.com'),
    facebook: () => new firebase.auth.FacebookAuthProvider(), github: () => new firebase.auth.GithubAuthProvider(), twitter: () => new firebase.auth.TwitterAuthProvider()
  };
  const userInfo = u => ({uid: u.uid, email: u.email || '', name: u.displayName || (u.email || '').split('@')[0] || 'Typist'});
  const B = {
    kind: 'firebase', db: fs, uid: null,
    isOwner: async () => !!(auth.currentUser && auth.currentUser.email && admins.includes(auth.currentUser.email.toLowerCase())),
    email: async () => (auth.currentUser && auth.currentUser.email) || '',
    signIn: async p => { const prov = providers[p] && providers[p](); if (!prov) throw new Error('Unknown sign-in provider'); const r = await auth.signInWithPopup(prov); return userInfo(r.user); },
    signUpEmail: async (e, pw) => { if (!pw || pw.length < 8) throw new Error('Use a password of at least 8 characters'); const r = await auth.createUserWithEmailAndPassword(e, pw); try { await r.user.sendEmailVerification(); } catch (x) {} return userInfo(r.user); },
    signInEmail: async (e, pw) => userInfo((await auth.signInWithEmailAndPassword(e, pw)).user),
    resetPassword: e => auth.sendPasswordResetEmail(e),
    signOut: () => auth.signOut()
  };
  window.T = window.T || {}; T.backend = B;
  auth.onAuthStateChanged(u => {
    B.uid = u ? u.uid : null;
    if (T.caps) { T.caps.db = u ? fs : null; T.caps.uid = B.uid; T.caps.user = u ? {id: async () => u.uid, isOwner: B.isOwner, profiles: async ids => Object.fromEntries(ids.map(i => [i, {name: i === u.uid ? (u.displayName || '') : ''}]))} : null; }
    if (T.onBackendReady) T.onBackendReady();
    if (u && T.route) T.route();
  });
})();
