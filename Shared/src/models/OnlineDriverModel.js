import { normalizeVehicleType } from './VehicleModel';

export const OnlineDriverModel = {
  create(data = {}) {
    const driverId = data.driverId || data.uid || data.id || '';
    return {
      driverId,
      driverName: data.driverName || 'Driver Partner',
      driverPhone: data.driverPhone || '',
      vehicleType: normalizeVehicleType(data.vehicleType),
      vehicleModel: data.vehicleModel || '',
      vehicleNumber: String(data.vehicleNumber || 'GJ-05-AB-1234').toUpperCase(),
      isAvailable: data.isAvailable !== undefined ? Boolean(data.isAvailable) : true,
      latitude: Number(data.latitude || 21.1702),
      longitude: Number(data.longitude || 72.8311),
      city: data.city || 'Surat',
      onlineSince: data.onlineSince || null,
      lastHeartbeatAt: data.lastHeartbeatAt || null,
    };
  },
};

export default OnlineDriverModel;
