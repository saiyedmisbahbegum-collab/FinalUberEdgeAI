const PersistentStorageModel = ({
  uid = null,
  userCreated = false,
  profileCreated = false,
  profileApproved = false,
} = {}) => ({
  uid,
  userCreated,
  profileCreated,
  profileApproved,
});

export default PersistentStorageModel;