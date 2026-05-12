<template>
  <view class="page-register">
    <view class="nav-back" @click="goBack">
      <u-icon name="arrow-left" size="40" color="#333" />
    </view>
    <view class="register-header">
      <text class="register-brand">智慧校友</text>
      <text class="register-subtitle">首次登录需注册账号，完成后可申请校友卡</text>
    </view>

    <!-- 步骤条 -->
    <view class="steps">
      <view class="step-item active">
        <view class="step-circle">1</view>
        <text class="step-label">手机注册</text>
      </view>
      <view class="step-line" :class="{ active: step === 1 }" />
      <view class="step-item" :class="{ active: step === 1, done: step === 2 }">
        <view class="step-circle">{{ step === 2 ? '' : '2' }}<u-icon v-if="step === 2" name="checkmark" size="24" color="#fff" /></view>
        <text class="step-label">选择头像</text>
      </view>
    </view>

    <!-- 步骤1: 手机号注册 -->
    <view v-if="step === 0" class="register-form">
      <view class="form-item">
        <view class="input-row">
          <u-icon name="account" size="36" color="#1677FF" />
          <input
            class="form-input"
            v-model="username"
            maxlength="32"
            placeholder="请输入用户名"
            placeholder-style="color:#CCCCCC"
          />
        </view>
      </view>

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
            placeholder="请设置密码（至少6位）"
            placeholder-style="color:#CCCCCC"
          />
          <u-icon :name="showPwd ? 'eye' : 'eye-off'" size="36" color="#BBBBBB" @click="showPwd = !showPwd" />
        </view>
      </view>

      <view class="form-item">
        <view class="input-row">
          <u-icon name="lock-fill" size="36" color="#1677FF" />
          <input
            class="form-input"
            v-model="confirmPwd"
            :password="!showPwd"
            placeholder="请再次输入密码"
            placeholder-style="color:#CCCCCC"
          />
        </view>
      </view>

      <button class="btn-primary" @click="handleRegister" :loading="submitting">
        注册
      </button>
    </view>

    <!-- 步骤2: 选择头像 -->
    <view v-if="step === 1" class="avatar-section">
      <view class="avatar-form">
        <text class="section-title">选择头像</text>
        <text class="section-desc">选择一张照片作为您的校友头像</text>

        <view class="avatar-preview-wrap" @click="showAvatarSheet = true">
          <image v-if="avatarUrl" :src="avatarUrl" class="avatar-preview" mode="aspectFill" />
          <view v-else class="avatar-placeholder">
            <u-icon name="camera" size="64" color="#CCCCCC" />
            <text class="avatar-hint">点击选择头像</text>
          </view>
        </view>

        <view class="avatar-options">
          <button class="btn-avatar-option" open-type="chooseAvatar" @chooseavatar="onChooseAvatar">
            <u-icon name="weixin-fill" size="40" color="#09BB07" />
            <text class="option-text">使用微信头像</text>
          </button>
          <view class="btn-avatar-option" @click="chooseFromAlbum">
            <u-icon name="photo" size="40" color="#1677FF" />
            <text class="option-text">从相册选择</text>
          </view>
          <view class="btn-avatar-option" @click="takePhoto">
            <u-icon name="camera-fill" size="40" color="#FA8C16" />
            <text class="option-text">拍照</text>
          </view>
        </view>

        <button class="btn-primary" @click="handleSubmitAvatar()" :loading="uploadingAvatar">
          完成注册
        </button>
        <text class="skip-text" @click="handleSubmitAvatar('skip')">暂不设置，以后再说</text>
      </view>
    </view>

    <!-- 步骤3: 注册完成 -->
    <view v-if="step === 2" class="result-section">
      <view class="result-card">
        <u-icon name="checkmark-circle-fill" size="72" color="#52C41A" />
        <text class="result-title">注册成功</text>
        <text class="result-desc">您可以前往"我的"页面进行校友卡认证</text>
        <button class="btn-primary" @click="goToUser">前往我的页面</button>
      </view>
    </view>

    <view class="agreement-tip" v-if="step === 0">
      <text class="tip-text">注册即表示同意</text>
      <text class="tip-link" @click="navigateTo('/subpages/user/agreement')">《用户协议》</text>
      <text class="tip-text">和</text>
      <text class="tip-link" @click="navigateTo('/subpages/user/privacy')">《隐私政策》</text>
    </view>

    <view class="login-tip" v-if="step === 0">
      <text class="tip-text">已有账号？</text>
      <text class="tip-link" @click="goLogin">去登录</text>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { post, BASE_URL } from '@/api/request';
import { useUserStore } from '@/store/user';

const userStore = useUserStore();

const step = ref(0);
const username = ref('');
const phone = ref('');
const password = ref('');
const confirmPwd = ref('');
const showPwd = ref(false);
const submitting = ref(false);
const uploadingAvatar = ref(false);

const avatarUrl = ref('');
const avatarFile = ref(null);
const showAvatarSheet = ref(false);

function getWxCode() {
  return new Promise((resolve, reject) => {
    uni.login({
      provider: 'weixin',
      success: (res) => {
        if (res.code) resolve(res.code);
        else reject(new Error('wx.login returned no code'));
      },
      fail: reject,
    });
  });
}

async function ensureLogin() {
  if (userStore.token) return;
  try {
    await userStore.wxLogin();
  } catch (e) {
    uni.showToast({ title: '请先授权微信登录', icon: 'none' });
    throw e;
  }
}

async function handleRegister() {
  if (!username.value || !username.value.trim()) {
    return uni.showToast({ title: '请输入用户名', icon: 'none' });
  }
  if (!phone.value || phone.value.length !== 11) {
    return uni.showToast({ title: '请输入正确的手机号', icon: 'none' });
  }
  if (!password.value || password.value.length < 6) {
    return uni.showToast({ title: '密码至少6位', icon: 'none' });
  }
  if (password.value !== confirmPwd.value) {
    return uni.showToast({ title: '两次密码输入不一致', icon: 'none' });
  }

  submitting.value = true;
  try {
    await ensureLogin();
    const wxCode = await getWxCode();
    const res = await post('/wx/register', {
      username: username.value.trim(),
      phone: phone.value,
      password: password.value,
      code: wxCode,
    });
    // 二次注册时后端返回新 token，需立即更新本地存储
    if (res.token) {
      userStore.token = res.token;
      userStore.userId = res.userId;
      uni.setStorageSync('token', res.token);
      uni.setStorageSync('userId', res.userId);
    }
    uni.showToast({ title: '注册成功', icon: 'success' });
    await userStore.fetchUserInfo();
    step.value = 1;
  } catch (e) {
    // error handled by request interceptor
  }
  submitting.value = false;
}

function onChooseAvatar(e) {
  const url = e.detail?.avatarUrl;
  if (url) {
    avatarUrl.value = url;
    // 将微信头像 temp path 保存作为文件
    avatarFile.value = url;
  }
}

function chooseFromAlbum() {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album'],
    success: (res) => {
      const tempFilePath = res.tempFilePaths[0];
      avatarUrl.value = tempFilePath;
      avatarFile.value = tempFilePath;
    },
    fail: () => {
      uni.showToast({ title: '取消选择', icon: 'none' });
    },
  });
}

function takePhoto() {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['camera'],
    success: (res) => {
      const tempFilePath = res.tempFilePaths[0];
      avatarUrl.value = tempFilePath;
      avatarFile.value = tempFilePath;
    },
    fail: () => {
      uni.showToast({ title: '取消拍照', icon: 'none' });
    },
  });
}

async function handleSubmitAvatar(skip) {
  uploadingAvatar.value = true;
  try {
    if (avatarFile.value && skip !== 'skip') {
      try {
        const token = uni.getStorageSync('token');
        const uploadRes = await new Promise((resolve, reject) => {
          uni.uploadFile({
            url: BASE_URL + '/wx/upload/avatar',
            filePath: avatarFile.value,
            name: 'file',
            header: { Authorization: token ? `Bearer ${token}` : '' },
            success: (res) => {
              try {
                const data = JSON.parse(res.data);
                if (data.code === 200) resolve(data.data);
                else reject(new Error(data.msg || '上传失败'));
              } catch (e) { resolve(res); }
            },
            fail: reject,
          });
        });
        // 直接更新 userInfo 中的头像，避免 fetchUserInfo 延迟导致未刷新
        if (uploadRes && uploadRes.avatar) {
          userStore.userInfo = { ...userStore.userInfo, avatar: uploadRes.avatar };
        }
        await userStore.fetchUserInfo();
      } catch (e) {
        console.error('头像上传失败:', e);
      }
    }
    step.value = 2;
  } finally {
    uploadingAvatar.value = false;
  }
}

function goToUser() {
  uni.switchTab({ url: '/pages/user/index' });
}

function goLogin() {
  uni.redirectTo({ url: '/pages/auth/login' });
}

function goBack() {
  if (step.value === 1) {
    step.value = 0;
    return;
  }
  uni.redirectTo({ url: '/pages/auth/welcome' });
}

function navigateTo(path) {
  uni.navigateTo({ url: path });
}
</script>

<style lang="scss" scoped>
.page-register {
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

.register-header {
  margin-bottom: 48rpx;
  text-align: center;
}

.register-brand {
  font-size: 52rpx;
  font-weight: 700;
  color: #1677FF;
  display: block;
  letter-spacing: 4rpx;
}

.register-subtitle {
  font-size: 26rpx;
  color: #999;
  margin-top: 16rpx;
  display: block;
}

.steps {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 40rpx;
  .step-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    &.done .step-circle { background: #52C41A; }
    &.active .step-circle { background: #1677FF; }
  }
  .step-circle {
    width: 48rpx; height: 48rpx; border-radius: 50%;
    background: #e8e8e8; color: #999; font-size: 24rpx;
    display: flex; align-items: center; justify-content: center;
  }
  .step-label { font-size: 22rpx; color: #999; margin-top: 6rpx; }
  .step-line { width: 80rpx; height: 2rpx; background: #e8e8e8; margin: 0 12rpx 24rpx; &.active { background: #1677FF; } }
}

.register-form {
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

.form-input { width: 400rpx; height: 96rpx; line-height: 96rpx; font-size: 30rpx; color: #333; margin-left: 16rpx; }
.sms-input { flex: 1; }
.code-btn { flex-shrink: 0; font-size: 26rpx; color: #1677FF; padding: 8rpx 0; margin-left: 12rpx; }
.code-btn.disabled { color: #CCCCCC; }

.btn-primary {
  width: 100%; height: 96rpx; line-height: 96rpx;
  background: linear-gradient(135deg, #1677FF, #4096FF);
  color: #fff; border-radius: 48rpx; font-size: 32rpx; font-weight: 600;
  border: none; margin-top: 40rpx;
  box-shadow: 0 8rpx 24rpx rgba(22, 119, 255, 0.3);
}

.agreement-tip { text-align: center; margin-top: 28rpx; }
.login-tip { text-align: center; margin-top: 16rpx; }
.tip-text { font-size: 24rpx; color: #BBBBBB; }
.tip-link { font-size: 24rpx; color: #1677FF; }

/* 头像选择 */
.avatar-section { background: #fff; border-radius: 24rpx; padding: 48rpx 32rpx; box-shadow: 0 8rpx 32rpx rgba(22, 119, 255, 0.08); }
.section-title { font-size: 34rpx; font-weight: 600; color: #333; display: block; text-align: center; }
.section-desc { font-size: 26rpx; color: #999; display: block; text-align: center; margin-top: 8rpx; }

.avatar-preview-wrap { margin: 40rpx auto; width: 200rpx; height: 200rpx; border-radius: 50%; overflow: hidden; background: #F5F7FA; display: flex; align-items: center; justify-content: center; }
.avatar-preview { width: 100%; height: 100%; }
.avatar-placeholder { text-align: center; }
.avatar-hint { font-size: 24rpx; color: #CCCCCC; display: block; margin-top: 8rpx; }

.avatar-options { display: flex; gap: 24rpx; margin-bottom: 40rpx; }
.btn-avatar-option {
  flex: 1; display: flex; flex-direction: column; align-items: center; gap: 12rpx;
  padding: 32rpx 0; background: #F7F8FA; border-radius: 16rpx;
  border: 2rpx solid transparent; font-size: 26rpx;
  &.active { border-color: #1677FF; background: #E6F4FF; }
}
.option-text { font-size: 24rpx; color: #666; }
.skip-text { display: block; text-align: center; font-size: 26rpx; color: #999; margin-top: 20rpx; }

/* 结果 */
.result-section { background: #fff; border-radius: 24rpx; padding: 64rpx 32rpx; text-align: center; }
.result-title { font-size: 36rpx; font-weight: 600; color: #333; display: block; margin: 16rpx 0 8rpx; }
.result-desc { font-size: 26rpx; color: #999; display: block; margin-bottom: 40rpx; }
</style>
