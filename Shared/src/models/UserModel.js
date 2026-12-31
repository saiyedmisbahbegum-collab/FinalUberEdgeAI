
class User {
  constructor({
    uid = null,
    firstName = '',
    lastName = '',
    email = '',
    phoneNo = '',
    photoURL = '',
    role = '',
    authProvider = '',
    emailVerified = false,
    phoneVerified = false,
    accountStatus = 'pending',
    createdAt = null,
    updatedAt = null,
  } = {}) {
    this.uid = uid;
    this.firstName = firstName;
    this.lastName = lastName;
    this.email = email;
    this.phoneNo = phoneNo;
    this.photoURL = photoURL;
    this.role = role;
    this.authProvider = authProvider;
    this.emailVerified = emailVerified;
    this.phoneVerified = phoneVerified;
    this.accountStatus = accountStatus;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  toFirestore() {
    return {
      firstName: this.firstName,
      lastName: this.lastName,
      email: this.email,
      phoneNo: this.phoneNo,
      photoURL: this.photoURL,
      role: this.role,
      authProvider: this.authProvider,
      emailVerified: this.emailVerified,
      phoneVerified: this.phoneVerified,
      accountStatus: this.accountStatus,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  static fromFirestore(data = {}, uid = null) {
    return new User({ ...data, uid });
  }
}

export default User;
