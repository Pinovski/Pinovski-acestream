import { cert, initializeApp } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';

const serviceAccountText = process.env.FIREBASE_SERVICE_ACCOUNT;
const projectId = process.env.FIREBASE_PROJECT_ID;
const messageBody = process.env.MESSAGE_BODY;

if (!serviceAccountText || !projectId || !messageBody) {
  throw new Error('Faltan FIREBASE_SERVICE_ACCOUNT, FIREBASE_PROJECT_ID o MESSAGE_BODY.');
}

const serviceAccount = JSON.parse(serviceAccountText);
if (serviceAccount.project_id && serviceAccount.project_id !== projectId) {
  throw new Error('FIREBASE_PROJECT_ID no coincide con el project_id de FIREBASE_SERVICE_ACCOUNT.');
}
const app = initializeApp({
  credential: cert(serviceAccount),
  projectId
});

const messageId = await getMessaging(app).send({
  topic: 'catalog_updates',
  notification: {
    title: 'Nuevos canales en Gabriel AceStream',
    body: messageBody
  },
  android: {
    priority: 'normal',
    collapseKey: 'catalog_updates',
    notification: {
      channelId: 'catalog_updates',
      tag: 'catalog_updates',
      priority: 'low',
      defaultSound: false,
      defaultVibrateTimings: false
    }
  },
  data: {
    type: 'catalog_update',
    destination: 'catalog'
  }
});

console.log(`Notificación enviada a catalog_updates: ${messageId}`);
