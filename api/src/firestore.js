const path = require('path');
const admin = require('firebase-admin');

const keyPath = process.env.FIREBASE_KEY_PATH
  ? path.resolve(process.env.FIREBASE_KEY_PATH)
  : path.resolve(__dirname, '..', 'serviceAccountKey.json');

if (!admin.apps.length) {
  const serviceAccount = require(keyPath);
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db = admin.firestore();

module.exports = { db, admin };