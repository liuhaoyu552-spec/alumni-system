<template>
  <view class="page-user">
    <!-- Personal Info Area (includes nav bar) -->
    <view class="profile-section" :style="{ paddingTop: (statusBarHeight + 10) + 'px' }">
      <view class="profile-bg" />
      <!-- Navigation Bar -->
      <view class="nav-bar">
        <text class="nav-title">我的</text>
        <view class="nav-capsule">
          <view class="capsule-dot" />
          <view class="capsule-circle" />
        </view>
      </view>
      <!-- Profile Content -->
      <view class="profile-content">
        <view class="avatar-wrap" @click="goToSettings">
          <image :src="resolveImage(userInfo?.avatar)" class="avatar" mode="aspectFill" />
        </view>
        <view class="profile-info">
          <view class="name-row">
            <text class="user-name">{{ displayName }}</text>
            <view v-if="identityAuthStatus === 1" class="auth-badge">
              <text class="auth-badge-text">已认证</text>
            </view>
            <view v-else class="unauth-badge" @click="goToIdentityAuth">
              <text class="unauth-badge-text">未认证</text>
            </view>
          </view>
        </view>
        <view v-if="identityAuthStatus === 1" class="profile-btn" @click="goToUserHome">
          <u-icon name="account" size="26" color="#fff" />
          <text class="profile-btn-text">个人主页</text>
        </view>
        <view v-else class="profile-btn unauth-btn" @click="goToIdentityAuth">
          <u-icon name="info-circle" size="26" color="#fff" />
          <text class="profile-btn-text">去认证</text>
        </view>
      </view>
    </view>

    <!-- Alumni Card Section -->
    <view class="card-section" v-if="showAlumniCard">
      <view class="alumni-card">
        <!-- Watermark background -->
        <view class="card-watermark">
          <image src="/static/images/school-logo.png" class="card-watermark-img" mode="aspectFit" />
        </view>
        <!-- Top bar -->
        <view class="card-top">
          <view class="card-top-left">
            <image src="/static/images/school-logo.png" class="card-logo" mode="aspectFit" />
            <view class="card-school">
              <text class="card-school-name">商丘师范学院</text>
              <text class="card-school-en">SHANGQIU NORMAL UNIVERSITY</text>
            </view>
          </view>
          <text class="card-title">校友卡</text>
        </view>
        <!-- Middle content -->
        <view class="card-middle">
          <view class="card-info">
            <text class="card-name">{{ alumniCard.name || userInfo?.realName || '-' }}</text>
            <text class="card-degree">{{ alumniCard.educationLevel || alumniCard.education || '-' }}</text>
            <text class="card-detail" v-if="alumniCard.graduationYear">毕业时间：{{ alumniCard.graduationYear }}年</text>
            <text class="card-detail" v-if="alumniCard.college">所属院部：{{ alumniCard.college }}</text>
            <text class="card-detail" v-if="alumniCard.major">所学专业：{{ alumniCard.major }}</text>
            <text class="card-no">No.{{ alumniCard.cardNo }}</text>
          </view>
          <view class="card-photo-box" @click="showCardPhotoSheet = true">
            <image v-if="alumniCard.photo" :src="resolveImage(alumniCard.photo)" class="card-photo" mode="aspectFill" />
            <view v-else class="card-photo-placeholder" @click="showCardPhotoSheet = true">
              <u-icon name="camera" size="36" color="#CCBBBB" />
            </view>
          </view>
        </view>
        <!-- Bottom bar -->
        <view class="card-bottom">
          <text class="card-motto">应天归德 智圆行方</text>
          <view class="card-time-box">
            <text class="card-time">{{ currentTime }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- Stats Area -->
    <view class="stats-section">
      <view class="stat-item" @click="navigateTo('/subpages/user/cards')">
        <text class="stat-num">{{ cardCount }}</text>
        <text class="stat-label">名片夹</text>
      </view>
      <view class="stat-divider" />
      <view class="stat-item" @click="navigateTo('/subpages/user/coupons')">
        <text class="stat-num">{{ couponCount }}</text>
        <text class="stat-label">卡包</text>
      </view>
      <view class="stat-divider" />
      <view class="stat-item" @click="navigateTo('/subpages/user/points')">
        <text class="stat-num">{{ points }}</text>
        <text class="stat-label">积分</text>
      </view>
    </view>

    <!-- Function List -->
    <view class="menu-section">
      <view class="menu-item" @click="navigateTo('/subpages/user/cards')">
        <view class="menu-icon-box menu-icon-card">
          <u-icon name="file-text" size="36" color="#1677FF" />
        </view>
        <text class="menu-text">我的名片</text>
        <u-icon name="arrow-right" size="24" color="#CCCCCC" class="menu-arrow" />
      </view>
      <view class="menu-item" @click="navigateTo('/subpages/user/messages')">
        <view class="menu-icon-box menu-icon-msg">
          <u-icon name="bell" size="36" color="#FA8C16" />
        </view>
        <text class="menu-text">我的消息</text>
        <u-icon name="arrow-right" size="24" color="#CCCCCC" class="menu-arrow" />
      </view>
      <view class="menu-item" @click="navigateTo('/subpages/user/archive')">
        <view class="menu-icon-box menu-icon-archive">
          <u-icon name="bookmark" size="36" color="#722ED1" />
        </view>
        <text class="menu-text">我的学籍</text>
        <u-icon name="arrow-right" size="24" color="#CCCCCC" class="menu-arrow" />
      </view>
      <view class="menu-item" @click="navigateTo('/subpages/user/orgs')">
        <view class="menu-icon-box menu-icon-org">
          <u-icon name="grid" size="36" color="#52C41A" />
        </view>
        <text class="menu-text">我的组织</text>
        <text class="menu-right-text">已加入{{ orgCount }}个组织</text>
        <u-icon name="arrow-right" size="24" color="#CCCCCC" class="menu-arrow" />
      </view>
      <view class="menu-item" @click="navigateTo('/subpages/user/activities')">
        <view class="menu-icon-box menu-icon-activity">
          <u-icon name="calendar" size="36" color="#EB2F96" />
        </view>
        <text class="menu-text">我的活动</text>
        <text class="menu-right-text">加入的活动，管理的活动</text>
        <u-icon name="arrow-right" size="24" color="#CCCCCC" class="menu-arrow" />
      </view>
      <view class="menu-item" @click="navigateTo('/subpages/user/posts')">
        <view class="menu-icon-box menu-icon-post">
          <u-icon name="edit-pen" size="36" color="#13C2C2" />
        </view>
        <text class="menu-text">我的贴子</text>
        <u-icon name="arrow-right" size="24" color="#CCCCCC" class="menu-arrow" />
      </view>
      <view class="menu-item" @click="navigateTo('/subpages/user/settings')">
        <view class="menu-icon-box menu-icon-settings">
          <u-icon name="setting" size="36" color="#666666" />
        </view>
        <text class="menu-text">账号设置</text>
        <u-icon name="arrow-right" size="24" color="#CCCCCC" class="menu-arrow" />
      </view>
    </view>

    <view class="safe-bottom" />

    <!-- 校友卡照片选择弹窗 -->
    <view class="modal-mask" v-if="showCardPhotoSheet" @click="showCardPhotoSheet = false">
      <view class="modal-box" @click.stop>
        <text class="modal-title">更换校友卡照片</text>
        <view class="avatar-options">
          <view class="btn-avatar-option" @click="takeCardPhoto">
            <u-icon name="camera-fill" size="40" color="#FA8C16" />
            <text class="option-text">拍照</text>
          </view>
          <view class="btn-avatar-option" @click="chooseCardPhotoFromAlbum">
            <u-icon name="photo" size="40" color="#1677FF" />
            <text class="option-text">从相册选择</text>
          </view>
        </view>
        <text class="cancel-text" @click="showCardPhotoSheet = false">取消</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/user';
import { get, BASE_URL } from '@/api/request';
import ZhxyIcon from '@/components/zhxy-icon.vue';

const userStore = useUserStore();
const { userInfo, realAuthStatus, identityAuthStatus } = storeToRefs(userStore);

// 服务器基础URL（去掉 /api 后缀），用于拼接上传文件的完整URL
const SERVER_BASE = BASE_URL.replace(/\/api\/?$/, '');

function resolveImage(url) {
  if (!url) return '/static/images/default-avatar.png';
  if (url.startsWith('http')) return url;
  if (url.startsWith('/uploads/')) return SERVER_BASE + url;
  if (url.startsWith('/static/')) return url;
  return url;
}

const statusBarHeight = ref(20);
const alumniCard = ref(null);
const points = ref(0);
const couponCount = ref(0);
const cardCount = ref(0);
const orgCount = ref(0);

const currentTime = ref('');
const showCardPhotoSheet = ref(false);

let timer = null;

const isAuth = computed(() => realAuthStatus.value === 1 && identityAuthStatus.value === 1);
const showAlumniCard = computed(() => {
  return alumniCard.value && alumniCard.value.hasCard && alumniCard.value.cardStatus === 1;
});
const displayName = computed(() => {
  if (!userInfo.value) return '校友';
  if (identityAuthStatus.value === 1) {
    return userInfo.value.realName || userInfo.value.username || '校友';
  }
  return userInfo.value.username || userInfo.value.realName || userInfo.value.nickname || '校友';
});

function updateTime() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  currentTime.value = `${y}-${m}-${d} | ${hh}:${mm}:${ss}`;
}

onMounted(async () => {
  const systemInfo = uni.getSystemInfoSync();
  statusBarHeight.value = systemInfo.statusBarHeight || 20;

  await userStore.loginIfNeeded();
  if (userStore.token) {
    await userStore.fetchUserInfo();
    if (userStore.needRegister) {
      uni.navigateTo({ url: '/pages/auth/register' });
      return;
    }
    loadProfileData();
  } else {
    // 未登录时清空本地数据，防止显示上一次登录用户的残留信息
    alumniCard.value = null;
    points.value = 0;
    couponCount.value = 0;
    cardCount.value = 0;
    orgCount.value = 0;
  }
  updateTime();
  timer = setInterval(updateTime, 1000);
});

onUnmounted(() => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
});

onShow(async () => {
  // 每次切换到"我的"标签时刷新卡片数据（认证完成后需要重新加载）
  if (userStore.token) {
    await userStore.fetchUserInfo();
    loadProfileData();
  }
});

async function loadProfileData() {
  try {
    const card = await get('/wx/alumni-card/my');
    if (card && card.hasCard) alumniCard.value = card;
  } catch (e) { /* ignore */ }
  try {
    const pts = await get('/wx/points/my');
    if (pts) points.value = pts.totalPoints || 0;
  } catch (e) { /* ignore */ }
  try {
    const coupons = await get('/wx/service/my-coupons');
    if (Array.isArray(coupons)) couponCount.value = coupons.length;
  } catch (e) { /* ignore */ }
  try {
    const nc = await get('/wx/social/namecard/count');
    if (nc) cardCount.value = nc.count || 0;
  } catch (e) { /* ignore */ }
  try {
    const orgs = await get('/wx/social/orgs/my/count');
    if (orgs) orgCount.value = orgs.count || 0;
  } catch (e) { /* ignore */ }
}

function takeCardPhoto() {
  showCardPhotoSheet.value = false;
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['camera'],
    success: (res) => uploadCardPhoto(res.tempFilePaths[0]),
    fail: () => uni.showToast({ title: '取消拍照', icon: 'none' }),
  });
}

function chooseCardPhotoFromAlbum() {
  showCardPhotoSheet.value = false;
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album'],
    success: (res) => uploadCardPhoto(res.tempFilePaths[0]),
    fail: () => uni.showToast({ title: '取消选择', icon: 'none' }),
  });
}

async function uploadCardPhoto(filePath) {
  try {
    const token = uni.getStorageSync('token');
    const uploadRes = await new Promise((resolve, reject) => {
      uni.uploadFile({
        url: BASE_URL + '/wx/alumni-card/upload-photo',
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
    if (uploadRes && uploadRes.photo) {
      alumniCard.value = { ...alumniCard.value, photo: uploadRes.photo };
    }
    await loadProfileData();
    uni.showToast({ title: '校友卡照片更新成功', icon: 'success' });
  } catch (e) {
    uni.showToast({ title: '上传失败，请重试', icon: 'none' });
  }
}

function navigateTo(path) { uni.navigateTo({ url: path }); }
function goToSettings() { uni.navigateTo({ url: '/subpages/user/settings' }); }
function goToUserHome() {
  if (identityAuthStatus.value === 1) {
    uni.navigateTo({ url: '/subpages/user/archive' });
  } else {
    uni.navigateTo({ url: '/pages/auth/identity' });
  }
}
function goToIdentityAuth() {
  uni.navigateTo({ url: '/pages/auth/identity' });
}
</script>

<style lang="scss" scoped>
.page-user {
  min-height: 100vh;
  background: #F5F7FA;
}

/* ========== Navigation Bar ========== */
.nav-bar {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88rpx;
}
.nav-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #FFFFFF;
}
.nav-capsule {
  position: absolute;
  right: 24rpx;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 10rpx 16rpx;
  border: 1rpx solid rgba(255,255,255,0.3);
  border-radius: 32rpx;
}
.capsule-dot {
  width: 8rpx; height: 8rpx;
  border-radius: 50%;
  background: #FFFFFF;
}
.capsule-circle {
  width: 24rpx; height: 24rpx;
  border-radius: 50%;
  border: 3rpx solid #FFFFFF;
}

/* ========== Profile Section ========== */
.profile-section {
  position: relative;
  padding: 0 32rpx 36rpx;
  overflow: hidden;
}
.profile-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(160deg, #194fbb 0%, #2b6dd4 30%, #8db8e8 70%, #d4e4f5 100%);
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: url('/static/images/default-banner.png') center/cover no-repeat;
    opacity: 0.08;
  }
}
.profile-content {
  position: relative;
  display: flex;
  align-items: center;
  z-index: 1;
}
.avatar-wrap {
  flex-shrink: 0;
}
.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  border: 4rpx solid rgba(255,255,255,0.5);
}
.profile-info {
  flex: 1;
  margin-left: 24rpx;
  min-width: 0;
}
.name-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}
.user-name {
  font-size: 36rpx;
  font-weight: 600;
  color: #FFFFFF;
}
.auth-badge {
  background: rgba(22, 119, 255, 0.2);
  border: 1rpx solid rgba(22, 119, 255, 0.5);
  border-radius: 20rpx;
  padding: 4rpx 16rpx;
}
.auth-badge-text {
  font-size: 22rpx;
  color: #4096FF;
}
.unauth-badge {
  background: rgba(255, 77, 79, 0.2);
  border: 1rpx solid rgba(255, 77, 79, 0.5);
  border-radius: 20rpx;
  padding: 4rpx 16rpx;
}
.unauth-badge:active {
  background: rgba(255, 77, 79, 0.35);
}
.unauth-badge-text {
  font-size: 22rpx;
  color: #FF4D4F;
}
.profile-btn {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 6rpx;
  background: rgba(22, 119, 255, 0.7);
  padding: 12rpx 24rpx;
  border-radius: 32rpx;
}
.profile-btn-text {
  font-size: 24rpx;
  color: #FFFFFF;
}
.profile-btn.unauth-btn {
  background: rgba(255, 77, 79, 0.7);
}

/* ========== Alumni Card ========== */
.card-section {
  margin: -16rpx 24rpx 20rpx;
  position: relative;
  z-index: 2;
}
.alumni-card {
  position: relative;
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 8rpx 32rpx rgba(230, 74, 25, 0.25);
}
.card-watermark {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  z-index: 0;
}
.card-watermark-img {
  width: 300rpx;
  height: 300rpx;
  opacity: 0.06;
}

/* Top bar */
.card-top {
  position: relative;
  z-index: 1;
  background: linear-gradient(135deg, #e64a19, #f4511e);
  padding: 20rpx 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.card-top-left {
  display: flex;
  align-items: center;
  gap: 16rpx;
}
.card-logo {
  width: 56rpx;
  height: 56rpx;
  border-radius: 8rpx;
  background: #fff;
}
.card-school-name {
  font-size: 26rpx;
  font-weight: 600;
  color: #FFFFFF;
  display: block;
}
.card-school-en {
  font-size: 18rpx;
  color: rgba(255,255,255,0.8);
  display: block;
  margin-top: 2rpx;
}
.card-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #FFFFFF;
  letter-spacing: 6rpx;
}

/* Middle */
.card-middle {
  position: relative;
  z-index: 1;
  background: #fff3e0;
  padding: 24rpx 28rpx;
  display: flex;
  justify-content: space-between;
}
.card-info {
  flex: 1;
  min-width: 0;
}
.card-name {
  font-size: 32rpx;
  font-weight: 700;
  color: #d84315;
  display: block;
  margin-bottom: 4rpx;
}
.card-degree {
  font-size: 24rpx;
  color: #e64a19;
  margin-left: 8rpx;
}
.card-detail {
  font-size: 24rpx;
  color: #8d6e63;
  display: block;
  margin-top: 6rpx;
  line-height: 1.5;
}
.card-no {
  font-size: 24rpx;
  color: #bf360c;
  font-weight: 500;
  margin-top: 10rpx;
  display: block;
}
.card-photo-box {
  flex-shrink: 0;
  width: 140rpx;
  height: 170rpx;
  border: 4rpx solid #fff;
  border-radius: 8rpx;
  overflow: hidden;
  background: #f5f5f5;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.1);
}
.card-photo {
  width: 100%;
  height: 100%;
}
.card-photo-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fafafa;
}

/* Bottom bar */
.card-bottom {
  position: relative;
  z-index: 1;
  background: linear-gradient(135deg, #e64a19, #ff8a65);
  padding: 16rpx 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.card-motto {
  font-size: 24rpx;
  color: #FFFFFF;
  font-weight: 500;
  letter-spacing: 4rpx;
}
.card-time-box {
  background: rgba(255,255,255,0.2);
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
}
.card-time {
  font-size: 20rpx;
  color: #FFFFFF;
  font-family: monospace;
}

/* ========== Stats Section ========== */
.stats-section {
  display: flex;
  background: #FFFFFF;
  margin: 0 24rpx 20rpx;
  border-radius: 16rpx;
  padding: 28rpx 0;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04);
}
.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.stat-num {
  font-size: 40rpx;
  font-weight: 700;
  color: #1A1A1A;
}
.stat-label {
  font-size: 24rpx;
  color: #999999;
  margin-top: 6rpx;
}
.stat-divider {
  width: 2rpx;
  height: 48rpx;
  background: #EBEDF0;
  align-self: center;
}

/* ========== Function List ========== */
.menu-section {
  background: #FFFFFF;
  margin: 0 24rpx 20rpx;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04);
}
.menu-item {
  display: flex;
  align-items: center;
  padding: 28rpx 24rpx;
  border-bottom: 1rpx solid #F5F5F5;
  &:last-child {
    border-bottom: none;
  }
  &:active {
    background: #F9F9F9;
  }
}
.menu-icon-box {
  width: 68rpx;
  height: 68rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
  flex-shrink: 0;
}
.menu-icon-card { background: #E6F4FF; }
.menu-icon-msg { background: #FFF3E0; }
.menu-icon-archive { background: #F9F0FF; }
.menu-icon-org { background: #F0FFF4; }
.menu-icon-activity { background: #FFF0F6; }
.menu-icon-post { background: #E6FFFB; }
.menu-icon-settings { background: #F5F5F5; }

.menu-text {
  flex: 1;
  font-size: 28rpx;
  color: #333333;
  min-width: 0;
}
.menu-right-text {
  font-size: 24rpx;
  color: #999999;
  margin-right: 8rpx;
  flex-shrink: 0;
}
.menu-arrow {
  flex-shrink: 0;
  margin-left: 8rpx;
}

.safe-bottom {
  height: 40rpx;
}

/* ========== Card Photo Modal ========== */
.modal-mask { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 999; }
.modal-box { width: 620rpx; background: #fff; border-radius: 20rpx; padding: 40rpx; }
.modal-title { font-size: 34rpx; font-weight: 600; display: block; margin-bottom: 24rpx; text-align: center; }
.avatar-options { display: flex; gap: 24rpx; margin-bottom: 24rpx; }
.btn-avatar-option {
  flex: 1; display: flex; flex-direction: column; align-items: center; gap: 12rpx;
  padding: 32rpx 0; background: #F7F8FA; border-radius: 16rpx;
  border: 2rpx solid transparent; font-size: 26rpx;
}
.btn-avatar-option:active { border-color: #1677FF; background: #E6F4FF; }
.option-text { font-size: 24rpx; color: #666; }
.cancel-text { display: block; text-align: center; font-size: 28rpx; color: #999; padding-top: 16rpx; }
</style>
