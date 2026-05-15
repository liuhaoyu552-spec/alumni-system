<template>
  <view class="page-find-alumni">
    <!-- 附近校友横幅 -->
    <view class="nearby-banner" @click="goNearby">
      <view class="nearby-bg">
        <view class="bg-road bg-road-1" />
        <view class="bg-road bg-road-2" />
        <view class="bg-road bg-road-3" />
        <view class="bg-pin" />
      </view>
      <view class="nearby-left">
        <text class="nearby-title">附近校友</text>
        <text class="nearby-sub">快去看看你附近的校友吧~</text>
      </view>
      <view class="nearby-right">
        <view class="btn-nearby">
          <text>去看看</text>
          <text class="btn-arrow">›</text>
        </view>
      </view>
    </view>

    <!-- 搜索栏 -->
    <view class="search-bar">
      <view class="search-box">
        <u-icon name="search" size="36" color="#B0B0B0" />
        <input
          class="search-input"
          v-model="keyword"
          placeholder="请输入姓名/手机号/班级/单位等关键词"
          placeholder-style="color:#C0C0C0;font-size:28rpx"
          @confirm="doSearch"
        />
      </view>
    </view>

    <!-- 分类标签栏 -->
    <scroll-view scroll-x class="category-tabs" :show-scrollbar="false">
      <view
        v-for="tab in categoryTabs"
        :key="tab.key"
        class="tab-item"
        :class="{ active: activeTab === tab.key }"
        @click="switchTab(tab.key)"
      >
        <text class="tab-text">{{ tab.label }}</text>
        <view v-if="activeTab === tab.key" class="tab-indicator" />
      </view>
    </scroll-view>

    <!-- 校友列表 -->
    <scroll-view
      scroll-y
      class="alumni-list"
      @scrolltolower="loadMore"
      :refresher-enabled="true"
      @refresherrefresh="onRefresh"
      :refresher-triggered="refreshing"
    >
      <view v-for="user in list" :key="user.id" class="alumni-card" @click="goDetail(user)">
        <image
          :src="user.avatar || '/static/images/default-avatar.png'"
          class="alumni-avatar"
          mode="aspectFill"
        />
        <view class="alumni-info">
          <view class="alumni-name-row">
            <text class="alumni-name">{{ user.realName }}</text>
            <text
              v-if="user.gender === '男'"
              class="gender-icon male"
            >♂</text>
            <text
              v-else-if="user.gender === '女'"
              class="gender-icon female"
            >♀</text>
            <template v-if="getMatchTags(user).length > 0">
              <text
                v-for="tag in getMatchTags(user).slice(0, 2)"
                :key="tag"
                class="match-badge"
              >{{ tag }}</text>
            </template>
          </view>
          <text class="alumni-meta">
            {{ user.enrollmentYear ? user.enrollmentYear + '级' : (user.graduationYear ? user.graduationYear + '级' : '') }}{{ (user.enrollmentYear || user.graduationYear) && user.major ? ' · ' : '' }}{{ user.major || '' }}
          </text>
          <text v-if="user.phone" class="alumni-phone">{{ user.phone }}</text>
          <view class="alumni-tags-row">
            <text v-if="user.college" class="alumni-tag-chip">{{ user.college }}</text>
            <text v-if="user.industry" class="alumni-tag-chip">{{ user.industry }}</text>
            <text v-if="user.currentCity" class="alumni-tag-chip location">{{ user.currentCity }}</text>
          </view>
        </view>
        <u-icon name="arrow-right" size="32" color="#CCCCCC" />
      </view>

      <view v-if="list.length === 0 && !loading" class="empty-state">
        <u-icon name="search" size="80" color="#DDD" />
        <text class="empty-text">暂无校友数据</text>
      </view>

      <view v-if="loading" class="loading-more">
        <text>加载中...</text>
      </view>

      <view v-if="!loading && list.length > 0" class="view-more" @click="loadMore">
        <text>查看更多校友</text>
        <u-icon name="arrow-down" size="28" color="#1677FF" />
      </view>
    </scroll-view>

    <!-- 校友详情弹窗 -->
    <view v-if="detailVisible" class="detail-overlay" @click="detailVisible = false">
      <view class="detail-modal" @click.stop>
        <image
          :src="detailUser.avatar || '/static/images/default-avatar.png'"
          class="detail-avatar"
          mode="aspectFill"
          @click="openMessage(detailUser)"
        />
        <text class="detail-avatar-hint">点击头像发送消息</text>
        <text class="detail-name">{{ detailUser.realName }}</text>
        <view class="detail-meta">
          <text v-if="detailUser.gender" class="detail-tag">{{ detailUser.gender }}</text>
          <text v-if="detailUser.graduationYear" class="detail-tag">{{ detailUser.graduationYear }}级</text>
          <text v-if="detailUser.major" class="detail-tag">{{ detailUser.major }}</text>
        </view>
        <view class="detail-info-grid">
          <view class="detail-info-item" v-if="detailUser.phone">
            <text class="info-label">手机号</text>
            <text class="info-value phone-value">{{ detailUser.phone }}</text>
          </view>
          <view class="detail-info-item" v-if="detailUser.college">
            <text class="info-label">学院</text>
            <text class="info-value">{{ detailUser.college }}</text>
          </view>
          <view class="detail-info-item" v-if="detailUser.company">
            <text class="info-label">单位</text>
            <text class="info-value">{{ detailUser.company }}</text>
          </view>
          <view class="detail-info-item" v-if="detailUser.position">
            <text class="info-label">职务</text>
            <text class="info-value">{{ detailUser.position }}</text>
          </view>
          <view class="detail-info-item" v-if="detailUser.industry">
            <text class="info-label">行业</text>
            <text class="info-value">{{ detailUser.industry }}</text>
          </view>
          <view class="detail-info-item" v-if="detailUser.currentCity">
            <text class="info-label">城市</text>
            <text class="info-value">{{ detailUser.currentCity }}</text>
          </view>
        </view>
        <view class="detail-actions">
          <button class="btn-message" @click="openMessage(detailUser)">发送消息</button>
          <button class="btn-exchange" @click="exchangeCard(detailUser)">交换名片</button>
        </view>
        <text class="detail-close" @click="detailVisible = false">关闭</text>
      </view>
    </view>

    <!-- 发送消息弹窗 -->
    <view v-if="msgVisible" class="detail-overlay" @click="msgVisible = false">
      <view class="msg-modal" @click.stop>
        <view class="msg-header">
          <image
            :src="msgUser.avatar || '/static/images/default-avatar.png'"
            class="msg-avatar"
            mode="aspectFill"
          />
          <view class="msg-user-info">
            <text class="msg-user-name">{{ msgUser.realName }}</text>
            <text class="msg-user-phone" v-if="msgUser.phone">{{ msgUser.phone }}</text>
          </view>
        </view>
        <textarea
          class="msg-textarea"
          v-model="msgContent"
          placeholder="输入消息内容..."
          placeholder-style="color:#C0C0C0;font-size:28rpx"
          :maxlength="500"
          :auto-height="true"
        />
        <view class="msg-actions">
          <button class="btn-cancel" @click="msgVisible = false">取消</button>
          <button class="btn-send" :disabled="!msgContent.trim() || sending" @click="doSendMessage">
            {{ sending ? '发送中...' : '发送' }}
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { get, post } from '@/api/request';
import { useUserStore } from '@/store/user';

const userStore = useUserStore();
const { identityAuthStatus } = storeToRefs(userStore);

// 分类标签
const categoryTabs = [
  { key: 'recommend', label: '推荐' },
  { key: 'city', label: '同城' },
  { key: 'year', label: '同届' },
  { key: 'college', label: '同学院' },
  { key: 'major', label: '同专业' },
  { key: 'industry', label: '同行业' },
];

const keyword = ref('');
const activeTab = ref('recommend');
const page = ref(1);
const list = ref([]);
const loading = ref(false);
const refreshing = ref(false);
const noMore = ref(false);

const myInfo = reactive({
  city: '',
  graduationYear: null,
  college: '',
  major: '',
  industry: '',
  company: '',
});

// 详情弹窗
const detailVisible = ref(false);
const detailUser = ref({});

// 消息弹窗
const msgVisible = ref(false);
const msgUser = ref({});
const msgContent = ref('');
const sending = ref(false);

function buildParams() {
  const params = {
    page: page.value,
    size: 20,
  };
  const kw = keyword.value.trim();
  if (kw) params.keyword = kw;

  switch (activeTab.value) {
    case 'recommend':
      params.mode = 'recommend';
      break;
    case 'city':
      if (myInfo.city) params.city = myInfo.city;
      break;
    case 'year':
      if (myInfo.graduationYear) params.graduationYear = myInfo.graduationYear;
      break;
    case 'college':
      if (myInfo.college) params.college = myInfo.college;
      break;
    case 'major':
      if (myInfo.major) params.major = myInfo.major;
      break;
    case 'industry':
      if (myInfo.industry) params.industry = myInfo.industry;
      break;
  }

  return params;
}

function getMatchTags(user) {
  const tags = [];
  if (myInfo.college && user.college === myInfo.college) tags.push('同学院');
  if (myInfo.major && user.major === myInfo.major) tags.push('同专业');
  if (myInfo.industry && user.industry === myInfo.industry) tags.push('同行业');
  if (myInfo.city && user.currentCity === myInfo.city) tags.push('同城');
  if (myInfo.graduationYear && user.graduationYear === myInfo.graduationYear) tags.push('同届');
  if (myInfo.company && user.company === myInfo.company) tags.push('同单位');
  return tags;
}

function switchTab(key) {
  if (activeTab.value === key) return;
  activeTab.value = key;
  doSearch();
}

async function doSearch() {
  page.value = 1;
  list.value = [];
  noMore.value = false;
  await loadMore();
}

async function loadMore() {
  if (loading.value || noMore.value) return;
  loading.value = true;
  try {
    const params = buildParams();
    console.log('[找校友] 请求参数:', JSON.stringify(params));
    const res = await get('/wx/social/alumni/search', params);
    console.log('[找校友] 返回mode:', res && res.mode, '记录数:', res && res.records ? res.records.length : 0);
    const records = res && res.records ? res.records : [];
    list.value = [...list.value, ...records];
    if (records.length >= 20) {
      page.value++;
    } else {
      noMore.value = true;
    }
  } catch (e) {
    console.error('[找校友] 加载失败:', e);
    uni.showToast({ title: '加载失败', icon: 'none' });
  }
  loading.value = false;
}

async function onRefresh() {
  refreshing.value = true;
  await doSearch();
  refreshing.value = false;
}

function goDetail(user) {
  detailUser.value = user;
  detailVisible.value = true;
}

function goNearby() {
  uni.showToast({ title: '附近校友功能开发中', icon: 'none' });
}

function openMessage(user) {
  msgUser.value = user;
  msgContent.value = '';
  msgVisible.value = true;
}

async function doSendMessage() {
  const content = msgContent.value.trim();
  if (!content) return;
  sending.value = true;
  try {
    await post('/wx/user/messages/send', {
      toUserId: msgUser.value.id,
      content,
    });
    uni.showToast({ title: '发送成功', icon: 'success' });
    msgVisible.value = false;
    detailVisible.value = false;
  } catch (e) { /* request interceptor handles toast */ }
  sending.value = false;
}

async function exchangeCard(user) {
  const token = uni.getStorageSync('token');
  if (!token) return uni.showToast({ title: '请先登录', icon: 'none' });
  try {
    await post(`/wx/social/namecard/exchange/${user.id}`);
    uni.showToast({ title: '名片交换成功', icon: 'success' });
  } catch (e) { /* ignore */ }
}

// 初始化 myInfo
function initMyInfo() {
  const info = userStore.userInfo;
  if (info) {
    myInfo.city = info.currentCity || '';
    myInfo.graduationYear = info.graduationYear || null;
    myInfo.college = info.college || '';
    myInfo.major = info.major || '';
    myInfo.industry = info.industry || '';
    myInfo.company = info.company || '';
  }
}

// 后台登录（不阻塞数据加载）
async function ensureLogin() {
  if (userStore.skipAutoLogin) {
    userStore.clearSkipAutoLogin();
  }
  if (!userStore.token) {
    try {
      await userStore.wxLogin();
      await userStore.fetchUserInfo();
    } catch (e) { /* 游客模式 */ }
  } else if (!userStore.userInfo) {
    await userStore.fetchUserInfo();
  }
  initMyInfo();
  if (identityAuthStatus.value !== 1) {
    uni.showToast({ title: '完成校友卡认证后可被其他校友搜索到', icon: 'none', duration: 2000 });
  }
}

onMounted(() => {
  // 1. 立即加载数据 —— 不等待登录
  doSearch();
  // 2. 后台静默登录 —— 登录完成后后续切 tab 自动使用推荐模式
  ensureLogin();
});
</script>

<style lang="scss" scoped>
.page-find-alumni {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}

// ========== 附近校友横幅 ==========
.nearby-banner {
  margin: 20rpx 24rpx;
  height: 180rpx;
  background: linear-gradient(135deg, #E8F4FD 0%, #D0EBFA 40%, #C8E6F5 100%);
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  padding: 0 32rpx;
  position: relative;
  overflow: hidden;
}

.nearby-bg {
  position: absolute;
  inset: 0;
  .bg-road {
    position: absolute;
    background: rgba(255,255,255,0.5);
    border-radius: 6rpx;
  }
  .bg-road-1 {
    width: 120rpx; height: 6rpx;
    top: 60rpx; left: 320rpx;
    transform: rotate(-15deg);
  }
  .bg-road-2 {
    width: 80rpx; height: 6rpx;
    top: 90rpx; left: 370rpx;
    transform: rotate(10deg);
  }
  .bg-road-3 {
    width: 100rpx; height: 6rpx;
    top: 120rpx; left: 310rpx;
    transform: rotate(-5deg);
  }
  .bg-pin {
    position: absolute;
    width: 40rpx; height: 40rpx;
    background: #4DA6FF;
    border-radius: 50% 50% 50% 0;
    transform: rotate(-45deg);
    top: 36rpx;
    right: 40rpx;
    &::after {
      content: '';
      position: absolute;
      width: 14rpx; height: 14rpx;
      background: #fff;
      border-radius: 50%;
      top: 13rpx; left: 13rpx;
    }
  }
}

.nearby-left {
  flex: 1;
  z-index: 1;
  .nearby-title {
    font-size: 36rpx;
    font-weight: 700;
    color: #1A1A1A;
    display: block;
  }
  .nearby-sub {
    font-size: 24rpx;
    color: #888;
    margin-top: 6rpx;
    display: block;
  }
}

.nearby-right {
  z-index: 1;
  flex-shrink: 0;
  .btn-nearby {
    display: flex;
    align-items: center;
    background: linear-gradient(135deg, #FF8C42, #FF6B2B);
    color: #fff;
    font-size: 26rpx;
    font-weight: 500;
    padding: 14rpx 28rpx;
    border-radius: 32rpx;
    box-shadow: 0 4rpx 12rpx rgba(255,107,43,0.3);
  }
  .btn-arrow {
    font-size: 32rpx;
    margin-left: 4rpx;
    font-weight: 300;
  }
}

// ========== 搜索栏 ==========
.search-bar {
  padding: 16rpx 24rpx;
  background: #f5f5f5;
}

.search-box {
  display: flex;
  align-items: center;
  background: #fff;
  height: 76rpx;
  border-radius: 38rpx;
  padding: 0 28rpx;
  box-shadow: 0 1rpx 6rpx rgba(0,0,0,0.04);
}

.search-input {
  flex: 1;
  margin-left: 14rpx;
  font-size: 28rpx;
  color: #333;
}

// ========== 分类标签 ==========
.category-tabs {
  background: #fff;
  white-space: nowrap;
  padding: 20rpx 0 0;
  margin-bottom: 16rpx;
}

.tab-item {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  padding: 0 28rpx 18rpx;
  position: relative;
}

.tab-text {
  font-size: 28rpx;
  color: #999;
  transition: color 0.2s;
}

.tab-item.active .tab-text {
  color: #1A1A1A;
  font-weight: 600;
}

.tab-indicator {
  position: absolute;
  bottom: 0;
  width: 40rpx;
  height: 6rpx;
  background: #1677FF;
  border-radius: 3rpx;
}

// ========== 校友列表 ==========
.alumni-list {
  padding: 0 24rpx;
  height: calc(100vh - 440rpx);
}

.alumni-card {
  display: flex;
  align-items: center;
  background: #fff;
  border-radius: 16rpx;
  padding: 28rpx 24rpx;
  margin-bottom: 14rpx;
  box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.03);

  .alumni-avatar {
    width: 96rpx;
    height: 96rpx;
    border-radius: 48rpx;
    margin-right: 22rpx;
    flex-shrink: 0;
    background: #F0F0F0;
  }

  .alumni-info {
    flex: 1;
    min-width: 0;
  }

  .alumni-name-row {
    display: flex;
    align-items: center;
    margin-bottom: 8rpx;
  }

  .alumni-name {
    font-size: 32rpx;
    font-weight: 600;
    color: #1A1A1A;
    margin-right: 10rpx;
  }

  .gender-icon {
    font-size: 28rpx;
    font-weight: 600;
    &.male { color: #4DA6FF; }
    &.female { color: #FF7EB3; }
  }

  .alumni-meta {
    font-size: 26rpx;
    color: #888;
    display: block;
  }

  .alumni-phone {
    font-size: 24rpx;
    color: #1677FF;
    margin-top: 4rpx;
    display: block;
  }
}

.match-badge {
  font-size: 20rpx;
  color: #FF6B2B;
  background: rgba(255,107,43,0.1);
  padding: 2rpx 10rpx;
  border-radius: 8rpx;
  margin-left: 8rpx;
  font-weight: 500;
  flex-shrink: 0;
}

.alumni-tags-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-top: 8rpx;
}

.alumni-tag-chip {
  font-size: 20rpx;
  color: #888;
  background: #F5F5F5;
  padding: 2rpx 12rpx;
  border-radius: 8rpx;
  &.location {
    color: #52C41A;
    background: rgba(82,196,26,0.08);
  }
}

// ========== 空态 & 加载 ==========
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 0;
  .empty-text {
    font-size: 28rpx;
    color: #BBB;
    margin-top: 20rpx;
  }
}

.loading-more {
  text-align: center;
  padding: 30rpx;
  font-size: 26rpx;
  color: #BBB;
}

.view-more {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24rpx;
  font-size: 26rpx;
  color: #1677FF;
  gap: 6rpx;
}

// ========== 详情弹窗 ==========
.detail-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.detail-modal {
  width: 600rpx;
  background: #fff;
  border-radius: 24rpx;
  padding: 48rpx 40rpx 32rpx;
  text-align: center;
  max-height: 80vh;
  overflow-y: auto;
}

.detail-avatar {
  width: 140rpx;
  height: 140rpx;
  border-radius: 70rpx;
  background: #F0F0F0;
  margin-bottom: 8rpx;

  &:active {
    opacity: 0.8;
    transform: scale(0.95);
  }
}

.detail-avatar-hint {
  font-size: 20rpx;
  color: #BBB;
  display: block;
  margin-bottom: 20rpx;
}

.detail-name {
  font-size: 36rpx;
  font-weight: 700;
  color: #1A1A1A;
  display: block;
}

.detail-meta {
  display: flex;
  justify-content: center;
  gap: 16rpx;
  margin: 12rpx 0 30rpx;
  flex-wrap: wrap;
}

.detail-tag {
  font-size: 22rpx;
  color: #1677FF;
  background: rgba(22,119,255,0.08);
  padding: 6rpx 16rpx;
  border-radius: 16rpx;
}

.detail-info-grid {
  text-align: left;
  margin-bottom: 30rpx;
}

.detail-info-item {
  display: flex;
  justify-content: space-between;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
  .info-label { font-size: 26rpx; color: #999; }
  .info-value { font-size: 26rpx; color: #333; }
  .phone-value { color: #1677FF; font-weight: 500; }
}

.detail-actions {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.btn-message {
  width: 100%;
  height: 84rpx;
  line-height: 84rpx;
  background: linear-gradient(135deg, #1677FF, #4096FF);
  color: #fff;
  border-radius: 42rpx;
  font-size: 30rpx;
  border: none;

  &:active { opacity: 0.85; }
}

.btn-exchange {
  width: 100%;
  height: 84rpx;
  line-height: 84rpx;
  background: linear-gradient(135deg, #1677FF, #52C41A);
  color: #fff;
  border-radius: 42rpx;
  font-size: 30rpx;
  border: none;
}

.detail-close {
  font-size: 26rpx;
  color: #BBB;
  margin-top: 20rpx;
  display: block;
}

// ========== 消息弹窗 ==========
.msg-modal {
  width: 600rpx;
  background: #fff;
  border-radius: 24rpx;
  padding: 40rpx 36rpx 28rpx;
}

.msg-header {
  display: flex;
  align-items: center;
  margin-bottom: 28rpx;
}

.msg-avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 40rpx;
  margin-right: 20rpx;
  background: #F0F0F0;
  flex-shrink: 0;
}

.msg-user-info {
  flex: 1;
  min-width: 0;
}

.msg-user-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #1A1A1A;
  display: block;
}

.msg-user-phone {
  font-size: 24rpx;
  color: #1677FF;
  margin-top: 4rpx;
  display: block;
}

.msg-textarea {
  width: 100%;
  min-height: 160rpx;
  background: #F5F7FA;
  border-radius: 12rpx;
  padding: 20rpx;
  font-size: 28rpx;
  color: #333;
  box-sizing: border-box;
  margin-bottom: 28rpx;
}

.msg-actions {
  display: flex;
  gap: 20rpx;
}

.btn-cancel {
  flex: 1;
  height: 76rpx;
  line-height: 76rpx;
  background: #F5F5F5;
  color: #666;
  border-radius: 38rpx;
  font-size: 28rpx;
  border: none;
}

.btn-send {
  flex: 2;
  height: 76rpx;
  line-height: 76rpx;
  background: linear-gradient(135deg, #1677FF, #4096FF);
  color: #fff;
  border-radius: 38rpx;
  font-size: 28rpx;
  border: none;

  &[disabled] { background: #CCC; color: #999; }
}
</style>
