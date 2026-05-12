<template>
  <view class="page-settings">
    <view class="section">
      <view class="section-title">基本信息</view>
      <view class="setting-item" @click="showAvatarSheet = true">
        <text class="label">头像</text>
        <view class="value-row">
          <image :src="avatarSrc" class="avatar" mode="aspectFill" />
          <text class="arrow">›</text>
        </view>
      </view>
      <view class="setting-item" @click="openNicknameModal">
        <text class="label">昵称</text>
        <view class="value-row">
          <text class="value">{{ userInfo.nickname || '-' }}</text>
          <text class="arrow">›</text>
        </view>
      </view>
      <view class="setting-item"><text class="label">手机号</text><text class="value">{{ userInfo.phone || '-' }}</text></view>
    </view>
    <view class="section">
      <view class="section-title">账号安全</view>
      <view class="setting-item" @click="showPwdModal = true"><text class="label">修改密码</text><text class="arrow">›</text></view>
      <view class="setting-item" @click="showPhoneModal = true"><text class="label">修改手机号</text><text class="arrow">›</text></view>
    </view>
    <button class="btn-logout" @click="handleLogout">退出登录</button>

    <!-- 修改头像弹窗 -->
    <view class="modal-mask" v-if="showAvatarSheet" @click="showAvatarSheet = false">
      <view class="modal-box" @click.stop>
        <text class="modal-title">更换头像</text>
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
        <text class="cancel-text" @click="showAvatarSheet = false">取消</text>
      </view>
    </view>

    <!-- 修改密码弹窗 -->
    <view class="modal-mask" v-if="showPwdModal" @click="showPwdModal = false">
      <view class="modal-box" @click.stop>
        <text class="modal-title">修改密码</text>
        <input class="modal-input" v-model="pwdForm.oldPassword" password placeholder="旧密码" />
        <input class="modal-input" v-model="pwdForm.newPassword" password placeholder="新密码" />
        <input class="modal-input" v-model="pwdForm.confirmPassword" password placeholder="确认新密码" />
        <button class="btn-submit" @click="submitChangePassword" :loading="changingPwd">确认修改</button>
      </view>
    </view>

    <!-- 修改昵称弹窗 -->
    <view class="modal-mask" v-if="showNicknameModal" @click="showNicknameModal = false">
      <view class="modal-box" @click.stop>
        <text class="modal-title">修改昵称</text>
        <input class="modal-input" v-model="nicknameForm.nickname" maxlength="32" placeholder="请输入昵称" />
        <button class="btn-submit" @click="submitNickname" :loading="changingNickname">确认修改</button>
      </view>
    </view>

    <!-- 修改手机弹窗 -->
    <view class="modal-mask" v-if="showPhoneModal" @click="showPhoneModal = false">
      <view class="modal-box" @click.stop>
        <text class="modal-title">修改手机号</text>
        <input class="modal-input" v-model="phoneForm.phone" type="number" maxlength="11" placeholder="请输入新手机号" />
        <text class="phone-tip">修改后将立即生效</text>
        <button class="btn-submit" @click="submitBindPhone" :loading="bindingPhone">确认修改</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, reactive, computed } from 'vue';
import { storeToRefs } from 'pinia';
import { post, BASE_URL } from '@/api/request';
import { useUserStore } from '@/store/user';

const userStore = useUserStore();
const { userInfo } = storeToRefs(userStore);

const SERVER_BASE = BASE_URL.replace(/\/api\/?$/, '');
function resolveImage(url) {
  if (!url) return '/static/images/default-avatar.png';
  if (url.startsWith('http')) return url;
  if (url.startsWith('/uploads/')) return SERVER_BASE + url;
  if (url.startsWith('/static/')) return url;
  return url;
}

const avatarSrc = computed(() => {
  const avatar = userInfo.value?.avatar;
  return avatar ? resolveImage(avatar) : '/static/images/default-avatar.png';
});

const showPwdModal = ref(false);
const showPhoneModal = ref(false);
const showNicknameModal = ref(false);
const showAvatarSheet = ref(false);
const uploadingAvatar = ref(false);
const changingPwd = ref(false);
const bindingPhone = ref(false);
const changingNickname = ref(false);

const pwdForm = reactive({ oldPassword: '', newPassword: '', confirmPassword: '' });
const phoneForm = reactive({ phone: '' });
const nicknameForm = reactive({ nickname: '' });

onMounted(async () => {
  await userStore.fetchUserInfo();
});

async function submitChangePassword() {
  if (!pwdForm.oldPassword || !pwdForm.newPassword) {
    return uni.showToast({ title: '请填写密码', icon: 'none' });
  }
  if (pwdForm.newPassword.length < 6) {
    return uni.showToast({ title: '密码至少6位', icon: 'none' });
  }
  if (pwdForm.newPassword !== pwdForm.confirmPassword) {
    return uni.showToast({ title: '两次密码不一致', icon: 'none' });
  }
  changingPwd.value = true;
  try {
    await post('/wx/user/change-password', {
      oldPassword: pwdForm.oldPassword,
      newPassword: pwdForm.newPassword,
    });
    uni.showToast({ title: '修改成功', icon: 'success' });
    showPwdModal.value = false;
    pwdForm.oldPassword = ''; pwdForm.newPassword = ''; pwdForm.confirmPassword = '';
  } catch (e) {
    uni.showToast({ title: '修改失败，请重试', icon: 'none' });
  }
  changingPwd.value = false;
}

function openNicknameModal() {
  nicknameForm.nickname = (userInfo.value && userInfo.value.nickname) || '';
  showNicknameModal.value = true;
}

async function submitNickname() {
  if (!nicknameForm.nickname || !nicknameForm.nickname.trim()) {
    return uni.showToast({ title: '请输入昵称', icon: 'none' });
  }
  changingNickname.value = true;
  try {
    await post('/wx/user/update-profile', { nickname: nicknameForm.nickname.trim() });
    uni.showToast({ title: '修改成功', icon: 'success' });
    showNicknameModal.value = false;
    nicknameForm.nickname = '';
    await userStore.fetchUserInfo();
  } catch (e) {
    uni.showToast({ title: '修改失败，请重试', icon: 'none' });
  }
  changingNickname.value = false;
}

async function submitBindPhone() {
  if (!phoneForm.phone || phoneForm.phone.length !== 11) {
    return uni.showToast({ title: '请输入正确手机号', icon: 'none' });
  }
  bindingPhone.value = true;
  try {
    await post('/wx/user/bind-phone', { phone: phoneForm.phone });
    uni.showToast({ title: '修改成功', icon: 'success' });
    showPhoneModal.value = false;
    phoneForm.phone = '';
    userStore.fetchUserInfo();
  } catch (e) {
    uni.showToast({ title: '修改失败，请重试', icon: 'none' });
  }
  bindingPhone.value = false;
}

function onChooseAvatar(e) {
  const url = e.detail?.avatarUrl;
  if (url) uploadAvatar(url);
}

function chooseFromAlbum() {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album'],
    success: (res) => uploadAvatar(res.tempFilePaths[0]),
    fail: () => uni.showToast({ title: '取消选择', icon: 'none' }),
  });
}

function takePhoto() {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['camera'],
    success: (res) => uploadAvatar(res.tempFilePaths[0]),
    fail: () => uni.showToast({ title: '取消拍照', icon: 'none' }),
  });
}

async function uploadAvatar(filePath) {
  showAvatarSheet.value = false;
  uploadingAvatar.value = true;
  try {
    const token = uni.getStorageSync('token');
    const uploadRes = await new Promise((resolve, reject) => {
      uni.uploadFile({
        url: BASE_URL + '/wx/upload/avatar',
        filePath,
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
    // 直接更新 store 中的头像，确保 UI 立即刷新
    if (uploadRes && uploadRes.avatar) {
      userStore.userInfo = { ...userStore.userInfo, avatar: uploadRes.avatar };
    }
    await userStore.fetchUserInfo();
    uni.showToast({ title: '头像更新成功', icon: 'success' });
  } catch (e) {
    uni.showToast({ title: '上传失败，请重试', icon: 'none' });
  }
  uploadingAvatar.value = false;
}

async function handleLogout() {
  userStore.logout();
  uni.reLaunch({
    url: '/pages/auth/welcome',
    fail() {
      // reLaunch 失败时，先回到主包页面再重定向
      uni.switchTab({
        url: '/pages/user/index',
        success() { uni.redirectTo({ url: '/pages/auth/welcome' }); },
        fail() { uni.redirectTo({ url: '/pages/auth/welcome' }); },
      });
    },
  });
}
</script>

<style lang="scss" scoped>
.page-settings { min-height: 100vh; background: #f5f5f5; }
.section { background: #fff; margin: 20rpx 30rpx; border-radius: 16rpx; padding: 0 24rpx; }
.section-title { font-size: 26rpx; color: #999; padding: 24rpx 0 12rpx; }
.setting-item { display: flex; justify-content: space-between; align-items: center; padding: 24rpx 0; border-bottom: 1rpx solid #f0f0f0; font-size: 28rpx; }
.setting-item:last-child { border-bottom: none; }
.label { color: #333; }
.value { color: #999; }
.arrow { color: #ccc; font-size: 36rpx; }
.value-row { display: flex; align-items: center; gap: 8rpx; }
.avatar { width: 80rpx; height: 80rpx; border-radius: 40rpx; }
.btn-logout { width: calc(100% - 60rpx); height: 88rpx; line-height: 88rpx; background: #FF4D4F; color: #fff; border-radius: 44rpx; font-size: 30rpx; border: none; margin: 40rpx 30rpx; }
.modal-mask { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 999; }
.modal-box { width: 620rpx; background: #fff; border-radius: 20rpx; padding: 40rpx; }
.modal-title { font-size: 34rpx; font-weight: 600; display: block; margin-bottom: 24rpx; }
.modal-input { height: 80rpx; background: #f5f5f5; border-radius: 12rpx; padding: 0 20rpx; margin-bottom: 16rpx; font-size: 28rpx; }
.btn-submit { width: 100%; height: 80rpx; line-height: 80rpx; background: #1677FF; color: #fff; border-radius: 40rpx; font-size: 30rpx; border: none; margin-top: 16rpx; }
.phone-tip { font-size: 24rpx; color: #999; display: block; margin-bottom: 8rpx; text-align: center; }
.avatar-options { display: flex; gap: 16rpx; margin-bottom: 24rpx; }
.btn-avatar-option {
  flex: 1; display: flex; flex-direction: column; align-items: center; gap: 8rpx;
  padding: 24rpx 8rpx; background: #F7F8FA; border-radius: 16rpx;
  border: 2rpx solid transparent; font-size: 26rpx;
}
.btn-avatar-option:active { border-color: #1677FF; background: #E6F4FF; }
.option-text { font-size: 22rpx; color: #666; }
.cancel-text { display: block; text-align: center; font-size: 28rpx; color: #999; padding-top: 16rpx; }
</style>
