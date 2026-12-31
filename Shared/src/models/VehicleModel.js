export const VEHICLE_TYPE_ENUM = {
  AUTO: 'auto',
  BIKE: 'bike',
  CAR: 'car',
};

export function normalizeVehicleType(rawType = '') {
  const val = String(rawType).trim().toLowerCase();
  if (val.includes('bike') || val.includes('moto') || val.includes('scooter')) {
    return VEHICLE_TYPE_ENUM.BIKE;
  }
  if (
    val.includes('car') ||
    val.includes('go') ||
    val.includes('sedan') ||
    val.includes('premier') ||
    val.includes('xl')
  ) {
    return VEHICLE_TYPE_ENUM.CAR;
  }
  return VEHICLE_TYPE_ENUM.AUTO;
}

export const VehicleModel = {
  create(data = {}) {
    const driverId = data.driverId || data.uid || data.id || '';
    return {
      vid: data.vid || driverId,
      driverId,
      vehicleType: normalizeVehicleType(data.vehicleType),
      vehicleModel: data.vehicleModel || '',
      vehicleNumber: String(data.vehicleNumber || data.plateNumber || '').toUpperCase(),
      vehicleColor: data.vehicleColor || '',
      rcNumber: String(data.rcNumber || '').toUpperCase(),
      isVerified: Boolean(data.isVerified),
      createdAt: data.createdAt || null,
      updatedAt: data.updatedAt || null,
    };
  },
};

export default VehicleModel;
