export const ADDRESS_LABELS = ['Home', 'Work', 'Other'];

const AddressModel = {
  create(data = {}) {
    return {
      aid: data.aid || data.id || '',
      cid: data.cid || '',
      isCoordinates: Boolean(data.isCoordinates),
      label: data.label || 'Other',
      houseNo: data.houseNo || '',
      streetName: data.streetName || '',
      city: data.city || 'Surat',
      pincode: data.pincode || '',
      latitude: Number(data.latitude || 0),
      longitude: Number(data.longitude || 0),
      createdAt: data.createdAt || null,
      updatedAt: data.updatedAt || null,
    };
  },

  formatFullAddress(address = {}) {
    return [
      address.houseNo,
      address.streetName,
      address.city,
      address.pincode,
    ]
      .map((p) => String(p || '').trim())
      .filter(Boolean)
      .join(', ');
  },

  toFirestore(address = {}, serverTimestamp) {
    return {
      aid: address.aid,
      cid: address.cid,
      isCoordinates: Boolean(address.isCoordinates),
      label: address.label || 'Other',
      houseNo: String(address.houseNo || '').trim(),
      streetName: String(address.streetName || '').trim(),
      city: String(address.city || 'Surat').trim(),
      pincode: String(address.pincode || '').trim(),
      latitude: Number(address.latitude || 0),
      longitude: Number(address.longitude || 0),
      updatedAt: serverTimestamp,
      ...(address.isNew ? { createdAt: serverTimestamp } : {}),
    };
  },
};

export default AddressModel;
