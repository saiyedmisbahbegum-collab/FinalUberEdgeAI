

import { normalizeVehicleType } from './VehicleModel';

export const TRIP_STATUS_ENUM = {
  SEARCHING: 'SEARCHING',
  EN_ROUTE_TO_PICKUP: 'EN_ROUTE_TO_PICKUP',
  ARRIVED_AT_PICKUP: 'ARRIVED_AT_PICKUP',
  ON_TRIP: 'ON_TRIP',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
};

export const TripModel = {
  create(data = {}) {
    const tripId = data.tripId || data.id || '';
    return {
      id: tripId,
      tripId,
      customerId: data.customerId || '',
      customerName: data.customerName || 'Customer',
      customerPhone: data.customerPhone || '',
      driverId: data.driverId || null,
      driverName: data.driverName || null,
      driverPhone: data.driverPhone || null,
      vehicleType: normalizeVehicleType(data.vehicleType),
      vehicleNumber: data.vehicleNumber || null,
      vehicleModel: data.vehicleModel || null,
      pickupAddress: data.pickupAddress || '',
      pickupLatitude: Number(data.pickupLatitude || 0),
      pickupLongitude: Number(data.pickupLongitude || 0),
      destinationAddress: data.destinationAddress || '',
      destinationLatitude: Number(data.destinationLatitude || 0),
      destinationLongitude: Number(data.destinationLongitude || 0),
      distance: Number(data.distance || 0),
      estimatedDuration: Number(data.estimatedDuration || 0),
      actualDuration: data.actualDuration ?? null,
      estimatedFare: Number(data.estimatedFare || 0),
      finalFare: data.finalFare ?? null,
      surgeMultiplier: Number(data.surgeMultiplier || 1),
      paymentMethod: data.paymentMethod || 'CASH',
      paymentStatus: data.paymentStatus || 'PENDING',
      otp: String(data.otp || ''),
      tripStatus: data.tripStatus || TRIP_STATUS_ENUM.SEARCHING,
      stopNotes: Array.isArray(data.stopNotes) ? data.stopNotes : [],
      cancellationReason: data.cancellationReason || null,
      requestedAt: data.requestedAt || null,
      acceptedAt: data.acceptedAt || null,
      startedAt: data.startedAt || null,
      completedAt: data.completedAt || null,
      cancelledAt: data.cancelledAt || null,
    };
  },
};

export default TripModel;
