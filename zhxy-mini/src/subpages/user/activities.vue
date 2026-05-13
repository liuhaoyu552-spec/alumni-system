<template>
  <view class="activities-page">
    <!-- 顶部标签栏 -->
    <view class="tab-bar">
      <view
        v-for="tab in tabs"
        :key="tab.key"
        class="tab-item"
        :class="{ active: activeTab === tab.key }"
        @click="switchTab(tab.key)"
      >
        <text class="tab-text">{{ tab.label }}</text>
        <view v-if="activeTab === tab.key" class="tab-underline" />
      </view>
    </view>

    <!-- 活动列表 -->
    <scroll-view
      class="activity-scroll"
      scroll-y
      :refresher-enabled="true"
      :refresher-triggered="refreshing"
      @refresherrefresh="onRefresh"
      @scrolltolower="loadMore"
    >
      <view v-if="list.length > 0" class="activity-list">
        <view
          v-for="item in list"
          :key="item.id"
          class="activity-card"
          @click="handleClick(item)"
        >
          <!-- 封面图区域 -->
          <view class="card-cover">
            <image
              v-if="item.coverImg"
              :src="item.coverImg"
              class="cover-img"
              mode="aspectFill"
            />
            <view v-else class="cover-placeholder">
              <view class="placeholder-icon">
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="8" y="6" width="32" height="36" rx="4" fill="#D0D0D0" />
                  <rect x="12" y="12" width="24" height="16" rx="2" fill="#E8E8E8" />
                  <circle cx="24" cy="34" r="4" fill="#E8E8E8" />
                </svg>
              </view>
            </view>
            <!-- 状态标签 -->
            <view class="status-tag" :class="statusTagClass(item.status)">
              {{ statusLabel(item.status) }}
            </view>
          </view>

          <!-- 信息区域 -->
          <view class="card-body">
            <text class="card-title ellipsis-2">{{ item.title }}</text>
            <view class="card-meta">
              <view class="meta-line">
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="14" cy="14" r="10" stroke="#B0B0B0" stroke-width="2" fill="none" />
                  <path d="M14 8v6l4 4" stroke="#B0B0B0" stroke-width="2" stroke-linecap="round" />
                </svg>
                <text class="meta-text">{{ formatDateTime(item.startTime) }}</text>
              </view>
              <view class="meta-line">
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M14 6C10.5 6 7 9 6 14c1 5 4 8 8 8s7-3 8-8c-1-5-4.5-8-8-8z" stroke="#B0B0B0" stroke-width="2" fill="none" />
                  <circle cx="14" cy="14" r="3" stroke="#B0B0B0" stroke-width="2" fill="none" />
                </svg>
                <text class="meta-text ellipsis">{{ item.address || '待定' }}</text>
              </view>
            </view>

            <!-- 底部操作栏 -->
            <view class="card-footer">
              <view class="footer-left">
                <text class="signup-count">已报名 {{ item.signupCount || item.currentParticipants || 0 }}人</text>
                <text class="price-text">免费</text>
              </view>
              <view class="footer-right">
                <view
                  v-if="canCheckIn(item)"
                  class="checkin-btn"
                  @click.stop="handleCheckIn(item)"
                >
                  签到
                </view>
                <view v-else-if="item.checkedIn === 1" class="checked-in-label">
                  已签到
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-if="!list.length && !loading" class="empty-state">
        <view class="empty-icon">
          <svg width="160" height="160" viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="80" cy="80" r="72" fill="#E8F4FD" />
            <rect x="44" y="52" width="72" height="56" rx="6" fill="#B0D4F0" />
            <rect x="52" y="60" width="56" height="28" rx="4" fill="#C8E2F8" />
            <circle cx="80" cy="96" r="6" fill="#7CB8E4" />
            <rect x="60" y="118" width="40" height="4" rx="2" fill="#7CB8E4" />
            <rect x="68" y="126" width="24" height="4" rx="2" fill="#7CB8E4" />
          </svg>
        </view>
        <text class="empty-text">暂无活动</text>
      </view>

      <view v-if="loading" class="loading-tip">加载中...</view>
      <view v-if="noMore && list.length > 0" class="loading-tip">— 没有更多了 —</view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get, post } from '@/api/request';

const tabs = reactive([
  { key: 'signed', label: '我报名的' },
  { key: 'published', label: '我发布的' },
]);

const activeTab = ref('signed');
const list = ref([]);
const loading = ref(false);
const refreshing = ref(false);
const page = ref(1);
const noMore = ref(false);

const cache = {
  signed: { list: [], page: 1, noMore: false },
  published: { list: [], page: 1, noMore: false },
};

onMounted(() => fetchData());

function switchTab(key) {
  if (activeTab.value === key) return;
  activeTab.value = key;
  const c = cache[key];
  list.value = c.list;
  page.value = c.page;
  noMore.value = c.noMore;
  if (c.list.length === 0) {
    fetchData();
  }
}

function getApiUrl() {
  return activeTab.value === 'signed'
    ? '/wx/social/activities/my'
    : '/wx/social/activities/published';
}

async function fetchData() {
  loading.value = true;
  try {
    const res = await get(getApiUrl(), { page: page.value, size: 10 });
    if (res) {
      const records = res.records || [];
      const merged = page.value === 1 ? records : [...list.value, ...records];
      list.value = merged;
      const hasNoMore = records.length < 10;
      noMore.value = hasNoMore;
      cache[activeTab.value] = { list: merged, page: page.value, noMore: hasNoMore };
    }
  } catch (e) { /* request interceptor handles toast */ }
  loading.value = false;
}

function loadMore() {
  if (loading.value || noMore.value) return;
  page.value++;
  fetchData();
}

async function onRefresh() {
  refreshing.value = true;
  page.value = 1;
  noMore.value = false;
  await fetchData();
  refreshing.value = false;
}

function handleClick(item) {
  uni.navigateTo({ url: `/subpages/activity/detail?id=${item.id}` });
}

async function handleCheckIn(item) {
  try {
    await post(`/wx/social/activities/${item.id}/check-in`);
    item.checkedIn = 1;
    uni.showToast({ title: '签到成功', icon: 'success' });
  } catch (e) { /* ignore */ }
}

function canCheckIn(item) {
  // 状态为进行中(1) 且未签到
  return item.status === 1 && item.checkedIn !== 1;
}

function statusLabel(status) {
  if (status === 0) return '即将开始';
  if (status === 1) return '报名中';
  if (status === 2) return '已结束';
  return '未知';
}

function statusTagClass(status) {
  if (status === 0) return 'upcoming';
  if (status === 1) return 'ongoing';
  return 'ended';
}

function formatDateTime(str) {
  if (!str) return '';
  const s = String(str);
  return s.substring(0, 16).replace('T', ' ');
}
</script>

<style lang="scss" scoped>
.activities-page {
  min-height: 100vh;
  background: #F5F6FA;
  display: flex;
  flex-direction: column;
}

/* 标签栏 */
.tab-bar {
  display: flex;
  background: #FFFFFF;
  padding: 0 32rpx;
  flex-shrink: 0;
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24rpx 0 0 0;
  position: relative;
}

.tab-text {
  font-size: 30rpx;
  color: #999999;
  padding-bottom: 20rpx;
}

.tab-item.active .tab-text {
  color: #1677FF;
  font-weight: 600;
}

.tab-underline {
  width: 48rpx;
  height: 6rpx;
  background: #1677FF;
  border-radius: 3rpx;
}

/* 滚动区 */
.activity-scroll {
  flex: 1;
  height: 0;
}

.activity-list {
  padding: 24rpx;
}

/* 活动卡片 */
.activity-card {
  background: #FFFFFF;
  border-radius: 16rpx;
  overflow: hidden;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

/* 封面区域 */
.card-cover {
  position: relative;
  width: 100%;
  height: 320rpx;
  background: #F0F1F5;
}

.cover-img {
  width: 100%;
  height: 100%;
}

.cover-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #E8ECF1 0%, #D5DAE0 100%);
}

.placeholder-icon {
  opacity: 0.6;
}

/* 状态标签 */
.status-tag {
  position: absolute;
  top: 20rpx;
  left: 20rpx;
  font-size: 22rpx;
  padding: 6rpx 18rpx;
  border-radius: 8rpx;
  font-weight: 500;
}

.status-tag.ongoing {
  background: #1677FF;
  color: #FFFFFF;
}

.status-tag.upcoming {
  background: #FA8C16;
  color: #FFFFFF;
}

.status-tag.ended {
  background: rgba(0, 0, 0, 0.45);
  color: #FFFFFF;
}

/* 信息区域 */
.card-body {
  padding: 24rpx;
}

.card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #1A1A1A;
  line-height: 1.4;
  margin-bottom: 16rpx;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.card-meta {
  margin-bottom: 16rpx;
}

.meta-line {
  display: flex;
  align-items: center;
  margin-bottom: 8rpx;
}

.meta-text {
  font-size: 24rpx;
  color: #888888;
  margin-left: 8rpx;
}

/* 底部操作栏 */
.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 20rpx;
  border-top: 1rpx solid #F0F0F0;
}

.footer-left {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.signup-count {
  font-size: 24rpx;
  color: #888888;
}

.price-text {
  font-size: 24rpx;
  color: #FF6B35;
  font-weight: 500;
}

.footer-right {
  display: flex;
  align-items: center;
}

.checkin-btn {
  background: #FF6B35;
  color: #FFFFFF;
  font-size: 26rpx;
  font-weight: 500;
  padding: 12rpx 36rpx;
  border-radius: 32rpx;
  line-height: 1.2;
}

.checked-in-label {
  font-size: 26rpx;
  color: #B0B0B0;
  padding: 12rpx 24rpx;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 240rpx;
}

.empty-icon {
  margin-bottom: 24rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #B0B0B0;
}

.loading-tip {
  text-align: center;
  padding: 32rpx;
  font-size: 24rpx;
  color: #C0C0C0;
}

.ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ellipsis-2 {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}
</style>
