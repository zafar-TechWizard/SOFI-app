/**
 * src/services/firebase.ts
 *
 * Firebase initialization for the Sofi app.
 *
 * @react-native-firebase initializes automatically from google-services.json
 * at the native (Gradle) level. This module just re-exports the database and
 * storage references so the rest of the app has a single import point.
 *
 * If google-services.json is not present (pre-setup), all imports from this
 * module will throw at runtime — that's expected and acceptable.
 */

import { firebase } from '@react-native-firebase/database';
import database from '@react-native-firebase/database';
import storage from '@react-native-firebase/storage';

const DB_URL = 'https://ai-sofi-assistant-default-rtdb.asia-southeast1.firebasedatabase.app';

/** Always use the correct regional database URL (asia-southeast1).
 *  app().database(url) is the correct react-native-firebase API — not database(url). */
export const db = () => firebase.app().database(DB_URL);

export { database, storage };

/** The outbox node where SOFi writes cards. */
export const outboxRef = () => db().ref('/sofi/outbox');
