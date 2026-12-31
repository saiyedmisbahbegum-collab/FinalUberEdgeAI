const CustomerModel = {
  create(data = {}) {
    return {
      cid: data.cid || data.uid || '',
      uid: data.uid || data.cid || '',
      state: data.state || '',
      defaultAddress: data.defaultAddress || '',
      createdAt: data.createdAt || null,
      updatedAt: data.updatedAt || null,
    };
  },

  toFirestore(customer = {}, serverTimestamp) {
    return {
      cid: customer.cid || customer.uid,
      uid: customer.uid || customer.cid,
      state: String(customer.state || '').trim(),
      defaultAddress: String(customer.defaultAddress || '').trim(),
      updatedAt: serverTimestamp,
      ...(customer.isNew ? { createdAt: serverTimestamp } : {}),
    };
  },
};

export default CustomerModel;
