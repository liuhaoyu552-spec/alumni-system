<template>
  <view class="page-login">
    <view class="nav-back" @click="goBack">
      <u-icon name="arrow-left" size="40" color="#333" />
    </view>
    <view class="login-header">
      <text class="login-brand">智慧校友</text>
      <text class="login-subtitle">欢迎回来，请登录您的账号</text>
    </view>

    <view class="login-form">
      <view class="form-item">
        <view class="input-row">
          <u-icon name="phone" size="36" color="#1677FF" />
          <input
            class="form-input"
            v-model="phone"
            type="number"
            maxlength="11"
            placeholder="请输入手机号"
            placeholder-style="color:#CCCCCC"
          />
        </view>
      </view>

      <view class="form-item">
        <view class="input-row">
          <u-icon name="lock-fill" size="36" color="#1677FF" />
          <input
            class="form-input"
            v-model="password"
            :password="!showPwd"
            placeholder="请输入密码"
            placeholder-style="color:#CCCCCC"
          />
          <u-icon
            :name="showPwd ? 'eye' : 'eye-off'"
            size="36"
            color="#BBBBBB"
            @click="showPwd = !showPwd"
          />
        </view>
      </view>

      <button class="btn-primary" @click="handleLogin" :loading="submitting">
        登录
      </button>
    </view>

    <view class="login-footer">
      <text class="footer-text">还没有账号？</text>
      <text class="footer-link" @click="goRegister">去注册</text>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { useUserStore } from '@/store/user';

const userStore = useUserStore();

const phone = ref('');
const password = ref('');
const showPwd = ref(false);
const submitting = ref(false);

async function handleLogin() {
  if (!phone.value || phone.value.length !== 11) {
    return uni.showToast({ title: '请输入正确的手机号', icon: 'none' });
  }
  if (!password.value || password.value.length < 6) {
    return uni.showToast({ title: '密码至少6位', icon: 'none' });
  }

  submitting.value = true;
  try {
    await userStore.passwordLogin(phone.value, password.value);
    uni.showToast({ title: '登录成功', icon: 'success' });
    setTimeout(() => {
      uni.switchTab({ url: '/pages/user/index' });
    }, 800);
  } catch (e) {
    // error handled by request interceptor
  }
  submitting.value = false;
}

function goRegister() {
  uni.redirectTo({ url: '/pages/auth/register' });
}

function goBack() {
  uni.redirectTo({ url: '/pages/auth/welcome' });
}
</script>

<style lang="scss" scoped>
.page-login {
  min-height: 100vh;
  background: linear-gradient(160deg, #E6F0FF 0%, #F5F7FA 40%, #FFFFFF 100%);
  padding: 60rpx 40rpx;
}

.nav-back {
  position: absolute;
  top: 40rpx;
  left: 24rpx;
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.login-header {
  margin-bottom: 48rpx;
  text-align: center;
}

.login-brand {
  font-size: 52rpx;
  font-weight: 700;
  color: #1677FF;
  display: block;
  letter-spacing: 4rpx;
}

.login-subtitle {
  font-size: 26rpx;
  color: #999;
  margin-top: 16rpx;
  display: block;
}

.login-form {
  background: #fff;
  border-radius: 24rpx;
  padding: 48rpx 32rpx;
  box-shadow: 0 8rpx 32rpx rgba(22, 119, 255, 0.08);
}

.form-item { margin-bottom: 28rpx; }

.input-row {
  display: flex; align-items: center;
  background: #F7F8FA; border-radius: 16rpx;
  padding: 0 24rpx; height: 96rpx;
}

.form-input {
  width: 400rpx; height: 96rpx; line-height: 96rpx;
  font-size: 30rpx; color: #333; margin-left: 16rpx;
}

.btn-primary {
  width: 100%; height: 96rpx; line-height: 96rpx;
  background: linear-gradient(135deg, #1677FF, #4096FF);
  color: #fff; border-radius: 48rpx; font-size: 32rpx; font-weight: 600;
  border: none; margin-top: 40rpx;
  box-shadow: 0 8rpx 24rpx rgba(22, 119, 255, 0.3);
}

.login-footer {
  text-align: center;
  margin-top: 36rpx;
}

.footer-text {
  font-size: 26rpx;
  color: #999;
}

.footer-link {
  font-size: 26rpx;
  color: #1677FF;
  margin-left: 8rpx;
}
</style>
