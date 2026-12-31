
class Driver {
  constructor({
    did = null,
    uid = '',
    state = '',
    city = '',
    vehicleType = '',
    registrationStatus = 'in_progress',
    registrationReason = '',
    isProfileComplete = false,
    isAvailable = false,
    approvedAt = null,
    approvedBy = '',
    createdAt = null,
    updatedAt = null,
  } = {}) {
    this.did = did;
    this.uid = uid;
    this.state = state;
    this.city = city;
    this.vehicleType = vehicleType;
    this.registrationStatus = registrationStatus;
    this.registrationReason = registrationReason;
    this.isProfileComplete = isProfileComplete;
    this.isAvailable = isAvailable;
    this.approvedAt = approvedAt;
    this.approvedBy = approvedBy;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  toFirestore() {
    return {
      did: this.did,
      uid: this.uid,
      state: this.state,
      city: this.city,
      vehicleType: this.vehicleType,
      registrationStatus: this.registrationStatus,
      registrationReason: this.registrationReason,
      isProfileComplete: this.isProfileComplete,
      isAvailable: this.isAvailable,
      approvedAt: this.approvedAt,
      approvedBy: this.approvedBy,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  static fromFirestore(data = {}, did = null) {
    return new Driver({
      ...data,
      did: did || data.did || null,
    });
  }
}

export default Driver;
