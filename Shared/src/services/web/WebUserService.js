import WebUserRepository from '../../repositories/web/WebUserRepository';

class WebUserService {
  async getUserProfile(uid) {
    return WebUserRepository.getUserProfile(uid);
  }

  async getAdminProfile(uid) {
    const user = await this.getUserProfile(uid);

    if (!user || user.role !== 'admin') {
      throw new Error('Admin account not found or access denied.');
    }

    return user;
  }
}

export default new WebUserService();