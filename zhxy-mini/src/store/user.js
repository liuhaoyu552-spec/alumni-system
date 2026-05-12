import { defineStore } from 'pinia';
import { post, get } from '@/api/request';

export const useUserStore = defineStore('user', {
  state: () => ({
    token: uni.getStorageSync('token') || '',
    userId: uni.getStorageSync('userId') || '',
    openid: '',
    userInfo: null,
    isLogin: false,
    realAuthStatus: 0,
    identityAuthStatus: 0,
    needRegister: false,
    skipAutoLogin: !!uni.getStorageSync('skipAutoLogin'),
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
    isAuth: (state) => state.realAuthStatus === 1 && state.identityAuthStatus === 1,
  },

  actions: {
    async wxLogin() {
      return new Promise((resolve, reject) => {
        uni.login({
          provider: 'weixin',
          success: async (loginRes) => {
            if (!loginRes.code) {
              uni.showToast({ title: '微信登录失败，请重试', icon: 'none' });
              return reject(new Error('wx.login returned no code'));
            }
            try {
              const data = await post('/wx/login', { code: loginRes.code });
              await this._saveLoginData(data);
              resolve(data);
            } catch (e) {
              reject(e);
            }
          },
          fail: (err) => {
            uni.showToast({ title: '微信登录失败，请重试', icon: 'none' });
            reject(err);
          },
        });
      });
    },

    async passwordLogin(phone, password) {
      const data = await post('/wx/login/password', { phone, password });
      await this._saveLoginData(data);
      // password login implies user is already registered
      this.needRegister = false;
      return data;
    },

    async _saveLoginData(data) {
      this.token = data.token;
      this.userId = data.userId;
      this.openid = data.openid;
      this.isLogin = true;
      this.realAuthStatus = data.realAuthStatus || 0;
      this.identityAuthStatus = data.identityAuthStatus || 0;
      this.needRegister = data.needRegister || false;
      this.skipAutoLogin = false;
      uni.setStorageSync('token', this.token);
      uni.setStorageSync('userId', this.userId);
      uni.removeStorageSync('skipAutoLogin');
    },

    async fetchUserInfo() {
      if (!this.token) return;
      try {
        const data = await get('/wx/userinfo');
        this.userInfo = data;
        this.realAuthStatus = data.realAuthStatus || 0;
        this.identityAuthStatus = data.identityAuthStatus || 0;
        this.needRegister = !data.phone;
        this.isLogin = true;
      } catch (e) {
        console.error('获取用户信息失败', e);
      }
    },

    async loginIfNeeded() {
      if (this.skipAutoLogin) {
        return;
      }
      if (this.token) {
        await this.fetchUserInfo();
        return;
      }
      await this.wxLogin();
      this.skipAutoLogin = false;
      await this.fetchUserInfo();
    },

    logout() {
      this.token = '';
      this.userId = '';
      this.openid = '';
      this.userInfo = null;
      this.isLogin = false;
      this.realAuthStatus = 0;
      this.identityAuthStatus = 0;
      this.needRegister = false;
      this.skipAutoLogin = true;
      uni.removeStorageSync('token');
      uni.removeStorageSync('userId');
      uni.setStorageSync('skipAutoLogin', '1');
    },
    clearSkipAutoLogin() {
      this.skipAutoLogin = false;
      uni.removeStorageSync('skipAutoLogin');
    },
  },
});
