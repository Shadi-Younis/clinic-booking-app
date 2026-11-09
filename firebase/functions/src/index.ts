import { FIREBASE_REGION } from '@clinic/core';
import { initializeApp } from 'firebase-admin/app';
import { setGlobalOptions } from 'firebase-functions/v2';

initializeApp();
setGlobalOptions({ region: FIREBASE_REGION, maxInstances: 10 });

export {
  cancelBooking,
  createBooking,
  createDeskBooking,
  updateAppointmentStatus,
} from './booking';
export { setUserRole } from './users';
