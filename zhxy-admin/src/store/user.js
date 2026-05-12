import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { post, get } from '@/api/request';
import router from '@/router';

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '');
  const userInfo = ref(JSON.parse(localStorage.getItem('user') || 'null'));

  const isLoggedIn = computed(() => !!token.value);
  const nickname = computed(() => userInfo.value?.nickname || userInfo.value?.username || '管理员');

  async function login(username, password) {
    const data = await post('/admin/auth/login', { username, password });
    token.value = data.token;
    userInfo.value = { username: data.username, nickname: data.nickname, avatar: data.avatar };
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(userInfo.value));
    return data;
  }

  async function fetchUserInfo() {
    try {
      const data = await get('/admin/auth/userinfo');
      userInfo.value = data;
      localStorage.setItem('user', JSON.stringify(data));
    } catch (e) { /* ignore */ }
  }

  function logout() {
    token.value = '';
    userInfo.value = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  }

  return { token, userInfo, isLoggedIn, nickname, login, fetchUserInfo, logout };
});
