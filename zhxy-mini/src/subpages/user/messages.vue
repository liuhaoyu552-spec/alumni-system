<template>
  <view class="messages-page">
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

    <!-- 消息列表 -->
    <scroll-view
      class="msg-scroll"
      scroll-y
      :refresher-enabled="true"
      :refresher-triggered="refreshing"
      @refresherrefresh="onRefresh"
      @scrolltolower="loadMore"
    >
      <view v-if="list.length > 0" class="msg-list">
        <view
          v-for="msg in list"
          :key="msg.id"
          class="msg-item"
          @click="handleMsgClick(msg)"
        >
          <view class="msg-left">
            <view class="unread-dot" :class="{ hidden: msg.isRead === 1 }" />
          </view>
          <view class="msg-center">
            <view class="msg-header">
              <text class="msg-title">{{ msg.title || '系统消息' }}</text>
              <text class="msg-date">{{ formatDate(msg.createTime) }}</text>
            </view>
            <text class="msg-preview">{{ msg.content }}</text>
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-if="!list.length && !loading" class="empty-state">
        <view class="empty-icon">
          <svg width="160" height="160" viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="80" cy="80" r="72" fill="#E8F4FD" />
            <path d="M48 88 L80 52 L112 88 L100 88 L100 116 L60 116 L60 88 Z" fill="#B0D4F0" />
            <rect x="64" y="96" width="32" height="4" rx="2" fill="#7CB8E4" />
            <rect x="60" y="104" width="40" height="4" rx="2" fill="#7CB8E4" />
            <rect x="72" y="112" width="16" height="4" rx="2" fill="#7CB8E4" />
            <path d="M36 72 L56 60 L76 72 L70 72 L70 88 L42 88 L42 72 Z" fill="#C8E2F8" />
          </svg>
        </view>
        <text class="empty-text">暂无消息</text>
      </view>

      <view v-if="loading" class="loading-tip">加载中...</view>
      <view v-if="noMore && list.length > 0" class="loading-tip">— 没有更多了 —</view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get, put } from '@/api/request';

const tabs = reactive([
  { key: 'all', label: '全部' },
  { key: 'unread', label: '未读' },
  { key: 'read', label: '已读' },
]);

const activeTab = ref('all');
const list = ref([]);
const loading = ref(false);
const refreshing = ref(false);
const page = ref(1);
const noMore = ref(false);

const cache = {
  all: { list: [], page: 1, noMore: false },
  unread: { list: [], page: 1, noMore: false },
  read: { list: [], page: 1, noMore: false },
};

onMounted(() => fetchMessages());

function getIsReadParam() {
  if (activeTab.value === 'unread') return 0;
  if (activeTab.value === 'read') return 1;
  return undefined;
}

function switchTab(key) {
  if (activeTab.value === key) return;
  activeTab.value = key;
  const c = cache[key];
  list.value = c.list;
  page.value = c.page;
  noMore.value = c.noMore;
  if (c.list.length === 0) {
    fetchMessages();
  }
}

async function fetchMessages() {
  loading.value = true;
  try {
    const params = { page: page.value, size: 20 };
    const isRead = getIsReadParam();
    if (isRead !== undefined) params.isRead = isRead;
    const res = await get('/wx/user/messages', params);
    if (res) {
      const records = res.records || [];
      const merged = page.value === 1 ? records : [...list.value, ...records];
      list.value = merged;
      const hasNoMore = records.length < 20;
      noMore.value = hasNoMore;
      cache[activeTab.value] = { list: merged, page: page.value, noMore: hasNoMore };
    }
  } catch (e) { /* request interceptor handles toast */ }
  loading.value = false;
}

function loadMore() {
  if (loading.value || noMore.value) return;
  page.value++;
  fetchMessages();
}

async function onRefresh() {
  refreshing.value = true;
  page.value = 1;
  noMore.value = false;
  await fetchMessages();
  refreshing.value = false;
}

async function handleMsgClick(msg) {
  if (msg.isRead === 0) {
    try {
      await put(`/wx/user/messages/${msg.id}/read`);
      msg.isRead = 1;
      // 从已读/未读缓存中同步
      if (activeTab.value === 'unread') {
        const idx = list.value.findIndex(m => m.id === msg.id);
        if (idx >= 0) list.value.splice(idx, 1);
        cache.unread.list = [...list.value];
      }
    } catch (e) { /* ignore */ }
  }
}

function formatDate(str) {
  if (!str) return '';
  const s = String(str);
  return s.substring(0, 10);
}
</script>

<style lang="scss" scoped>
.messages-page {
  min-height: 100vh;
  background: #FFFFFF;
  display: flex;
  flex-direction: column;
}

/* 标签栏 */
.tab-bar {
  display: flex;
  background: #FFFFFF;
  padding: 0 32rpx;
  border-bottom: 1rpx solid #F0F0F0;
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

/* 消息列表 */
.msg-scroll {
  flex: 1;
  height: 0;
}

.msg-list {
  padding: 0 32rpx;
}

.msg-item {
  display: flex;
  align-items: flex-start;
  padding: 28rpx 0;
  border-bottom: 1rpx solid #F5F5F5;
}

.msg-left {
  width: 40rpx;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  padding-top: 8rpx;
}

.unread-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  background: #FF6B35;
  flex-shrink: 0;
}

.unread-dot.hidden {
  visibility: hidden;
}

.msg-center {
  flex: 1;
  min-width: 0;
}

.msg-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8rpx;
}

.msg-title {
  font-size: 30rpx;
  font-weight: 500;
  color: #1A1A1A;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.msg-date {
  font-size: 24rpx;
  color: #B0B0B0;
  flex-shrink: 0;
  margin-left: 20rpx;
}

.msg-preview {
  font-size: 26rpx;
  color: #888888;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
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
</style>
