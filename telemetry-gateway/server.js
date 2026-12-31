const http = require('http');
const express = require('express');
const { WebSocketServer } = require('ws');
const { initializeApp, cert, getApps } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');

let firestoreAdmin = null;
let messagingAdmin = null;
try {
  const serviceAccount = require('./serviceAccountKey.json');
  if (!getApps().length) {
    initializeApp({
      credential: cert(serviceAccount),
    });
  }
  firestoreAdmin = getFirestore();
  messagingAdmin = getMessaging();
  console.log('[FCM Step 3 Init] Firebase Admin initialized successfully');
} catch (err) {
  console.error('[FCM Step 3 Init ERROR] Failed loading serviceAccountKey.json:', err.message);
}

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 4000;

const SURGE_CELLS = [
  { id: 'zone_station', label: 'Surat Station', lng: 72.8407, lat: 21.2049, radiusKm: 1.8, multiplier: 1.9 },
  { id: 'zone_vesu', label: 'Vesu', lng: 72.7723, lat: 21.1418, radiusKm: 2.2, multiplier: 1.6 },
  { id: 'zone_adajan', label: 'Adajan', lng: 72.7965, lat: 21.1959, radiusKm: 2.0, multiplier: 1.3 },
];

async function sendFcmToUser(uid, title, body, data = {}) {
  console.log('[FCM Step 3] sendFcmToUser -> uid:', uid, '| title:', title);
  if (!uid || !firestoreAdmin || !messagingAdmin) {
    console.warn('[FCM Step 3 WARN] Missing uid or Firebase Admin SDK');
    return;
  }

  const userSnap = await firestoreAdmin.collection('users').doc(uid).get();
  if (!userSnap.exists) {
    console.warn('[FCM Step 3 WARN] Firestore doc users/' + uid + ' does not exist');
    return;
  }

  const fcmToken = userSnap.data()?.fcmToken;
  if (!fcmToken) {
    console.warn('[FCM Step 3 WARN] No fcmToken field on users/' + uid);
    return;
  }

  console.log('[FCM Step 3] Sending to token:', fcmToken.slice(0, 22) + '...');

  const messageId = await messagingAdmin.send({
    token: fcmToken,
    notification: { title, body },
    data: Object.fromEntries(
      Object.entries({ ...data, title, body }).map(([k, v]) => [k, String(v)])
    ),
    android: {
      priority: 'high',
      notification: {
        channelId: 'ride_updates',
        sound: 'default',
      },
    },
  });

  console.log('[FCM Step 3 SUCCESS] Sent! messageId:', messageId);
}

async function notifyOnlineDrivers(trip) {
  if (!firestoreAdmin || !messagingAdmin) return;
  const driversSnap = await firestoreAdmin
    .collection('drivers')
    .where('isAvailable', '==', true)
    .get();

  const driverIds = driversSnap.docs.map((d) => d.data().uid || d.id);
  console.log('[FCM Step 3] Online drivers matching isAvailable==true:', driverIds);

  if (driverIds.length === 0) {
    console.warn('[FCM Step 3 WARN] 0 online drivers found in Firestore drivers collection');
    return;
  }

  await Promise.all(
    driverIds.map((driverUid) =>
      sendFcmToUser(
        driverUid,
        `New Ride Request · ₹${trip.estimatedFare || ''}`,
        `${trip.pickupAddress || 'Pickup'} → ${trip.destinationAddress || 'Destination'}`,
        { type: 'NEW_RIDE_OFFER', tripId: trip.tripId || '' }
      ).catch((e) => console.error('[FCM Step 3 SEND ERROR]', driverUid, e.message))
    )
  );
}

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'telemetry-gateway', port: PORT });
});

app.post('/v1/trips/notify', async (req, res) => {
  try {
    const { event, trip } = req.body || {};
    console.log('[FCM Step 3 HTTP] Received /v1/trips/notify -> event:', event, '| tripId:', trip?.tripId);

    if (!trip) {
      return res.status(400).json({ ok: false, error: 'Missing trip payload' });
    }

    if (event === 'TRIP_REQUESTED') {
      await notifyOnlineDrivers(trip);
    } else if (event === 'DRIVER_ARRIVED' && trip.customerId) {
      await sendFcmToUser(
        trip.customerId,
        'Driver Has Arrived!',
        `${trip.driverName || 'Your driver'} is at pickup. Your ride OTP is ${trip.otp || ''}.`,
        { type: 'DRIVER_ARRIVED', tripId: trip.tripId }
      );
    } else if (event === 'TRIP_STARTED' && trip.customerId) {
      await sendFcmToUser(
        trip.customerId,
        'Ride Started!',
        `Heading to ${trip.destinationAddress || 'your destination'}. Have a safe trip!`,
        { type: 'TRIP_STARTED', tripId: trip.tripId }
      );
    } else {
      console.log('[FCM Step 3] Ignored event or missing customerId:', event, trip?.customerId);
    }

    res.json({ ok: true });
  } catch (err) {
    console.error('[FCM Step 3 ERROR]', err.message);
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/v1/scenario/offer', async (req, res) => {
  const offer = req.body || {};
  broadcastToRole('driver', {
    type: 'trip.offer',
    seq: ++serverSeq,
    ts: Date.now(),
    payload: offer,
  });

  async function notifyOnlineDrivers(trip) {
  if (!firestoreAdmin || !messagingAdmin) return;

  const requestedType = String(trip.vehicleType || 'auto').toLowerCase();
  const onlineSnap = await firestoreAdmin
    .collection('onlineDrivers')
    .where('isAvailable', '==', true)
    .where('vehicleType', '==', requestedType)
    .get();

  const driverIds = onlineSnap.docs.map((d) => d.data().driverId || d.id);
  console.log(
    '[FCM Step 3] Online drivers matching vehicleType=' + requestedType + ':',
    driverIds
  );

  if (driverIds.length === 0) {
    console.warn('[FCM Step 3 WARN] 0 online ' + requestedType + ' drivers found');
    return;
  }

  await Promise.all(
    driverIds.map((driverUid) =>
      sendFcmToUser(
        driverUid,
        `New ${requestedType.toUpperCase()} Ride · ₹${trip.estimatedFare || ''}`,
        `${trip.pickupAddress || 'Pickup'} → ${trip.destinationAddress || 'Destination'}`,
        { type: 'NEW_RIDE_OFFER', tripId: trip.tripId || '' }
      ).catch((e) => console.error('[FCM Step 3 SEND ERROR]', driverUid, e.message))
    )
  );
}


  res.json({ ok: true, offer });
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/v1/stream' });

let serverSeq = 0;
const clients = new Map();

function broadcastToRole(targetRole, frame) {
  const encoded = JSON.stringify(frame);
  clients.forEach((meta, ws) => {
    if (ws.readyState === 1 && (!targetRole || meta.role === targetRole)) {
      ws.send(encoded);
    }
  });
}

wss.on('connection', (ws, req) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const clientId = url.searchParams.get('clientId') || `cli_${Date.now()}`;
  const role = url.searchParams.get('role') || 'driver';

  clients.set(ws, { clientId, role });

  ws.send(
    JSON.stringify({
      type: 'pricing.surge.snapshot',
      seq: ++serverSeq,
      ts: Date.now(),
      payload: { cells: SURGE_CELLS },
    })
  );

  ws.on('message', (raw) => {
    try {
      const msg = JSON.parse(String(raw));

      if (msg.type === 'ping') {
        ws.send(
          JSON.stringify({
            type: 'pong',
            seq: ++serverSeq,
            ts: Date.now(),
            payload: msg.payload || {},
          })
        );
        return;
      }

      if (msg.type === 'telemetry.location.batch') {
        const points = msg.payload?.points || [];
        const latest = points[points.length - 1];
        if (latest) {
          broadcastToRole('customer', {
            type: 'driver.location.live',
            seq: ++serverSeq,
            ts: Date.now(),
            payload: {
              driverId: msg.payload?.driverId,
              tripId: msg.payload?.tripId || null,
              point: latest,
              edge: msg.payload?.edge || {},
            },
          });
        }
        return;
      }

      if (msg.type === 'trip.arrived') {
        broadcastToRole('customer', {
          type: 'trip.arrived',
          seq: ++serverSeq,
          ts: Date.now(),
          payload: msg.payload || {},
        });
      }
    } catch (_err) {}
  });

  ws.on('close', () => {
    clients.delete(ws);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Telemetry Gateway running on http://0.0.0:${PORT}`);
  console.log(`WebSocket stream ready at ws://0.0.0.0:${PORT}/v1/stream`);
});
