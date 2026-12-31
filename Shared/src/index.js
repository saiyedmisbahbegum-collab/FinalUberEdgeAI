
// App utilities
export { APP_INFO, getAppName } from './utils/appInfo';

// Theme
export * from './theme/colors';

// Firebase
export * from './firebase/native';

// Authentication ViewModels
export { default as usePhoneAuthViewModel } from './viewmodels/usePhoneAuthViewModel';
export { default as useGoogleAuthViewModel } from './viewmodels/useGoogleAuthViewModel';

//DOMAIN
export { KalmanFilter } from './domain/KalmanFilter';
export { EtaCalculator } from './domain/EtaCalculator';
export * from './config/gatewayConfig';

// User ViewModel
export { default as useUserViewModel } from './viewmodels/useUserViewModel';
export { default as useDriverViewModel } from './viewmodels/useDriverViewModel';
export { default as useCustomerViewModel } from './viewmodels/useCustomerViewModel';
export { default as useAddressViewModel } from './viewmodels/useAddressViewModel';
export { default as useTripFirestoreViewModel } from './viewmodels/useTripFirestoreViewModel';
export { default as useTripEventViewModel } from './viewmodels/useTripEventViewModel';
export {
    updateTelemetryMetrics, 
    appendTelemetryLog, 
    useTelemetryMetrics,
} from './viewmodels/useTelemetryDiagnosticsStore';

// Persistent Storage ViewModel
export { default as usePersistentStorageViewModel } from './viewmodels/usePersistentStorageViewModel';

// Services
export { PersistentStorageService } from './services/PersistentStorageService';
export { default as GoogleAuthService } from './services/GoogleAuthService';
export { TelemetrySocketService } from './services/TelemetrySocketService';
export {  OutboxSyncService,  mergeTripState,} from './services/OutboxSyncService';
export { default as PushNotificationService } from './services/PushNotificationService';

// Models
export { default as UserModel } from './models/UserModel';
export { default as DriverModel } from './models/DriverModel';
export { default as CustomerModel } from './models/CustomerModel';
export { default as AddressModel } from './models/AddressModel';
export { default as TripModel } from './models/TripModel';
export { default as TripEventModel } from './models/TripEventModel';


// Repositories
export { default as UserRepository } from './repositories/UserRepository';
export { default as PhoneAuthRepository } from './repositories/PhoneAuthRepository';
export { default as DriverRepository } from './repositories/DriverRepository';
export { default as CustomerRepository } from './repositories/CustomerRepository';
export { default as AddressRepository } from './repositories/AddressRepository';
export { default as TripRepository } from './repositories/TripRepository';
export { default as TripEventRepository } from './repositories/TripEventRepository';


// hooks
export { default as usePushNotifications  } from './hooks/usePushNotifications';