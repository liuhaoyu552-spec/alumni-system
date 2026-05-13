<template>
  <view class="posts-page">
    <!-- 顶部四选项卡标签栏 -->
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

    <!-- 帖子列表 -->
    <scroll-view
      class="post-scroll"
      scroll-y
      :refresher-enabled="true"
      :refresher-triggered="refreshing"
      @refresherrefresh="onRefresh"
      @scrolltolower="loadMore"
    >
      <view v-if="list.length > 0" class="post-list">
        <view
          v-for="item in list"
          :key="item.id"
          class="post-card"
        >
          <!-- 内容文本 -->
          <text class="post-content">{{ item.content }}</text>

          <!-- 图片区域 -->
          <view v-if="imageList(item).length > 0" class="post-images">
            <image
              v-for="(img, idx) in imageList(item)"
              :key="idx"
              :src="img"
              class="post-image"
              mode="aspectFill"
              @click.stop="previewImage(img, imageList(item))"
            />
          </view>

          <!-- 底部状态栏 -->
          <view class="post-footer">
            <text class="post-status" :class="statusClass(item.status)">
              {{ statusLabel(item.status) }}
            </text>
            <text class="post-date">{{ formatDate(item.createTime) }}</text>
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
        <text class="empty-text">当前无数据</text>
      </view>

      <view v-if="loading" class="loading-tip">加载中...</view>
      <view v-if="noMore && list.length > 0" class="loading-tip">— 没有更多了 —</view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get } from '@/api/request';

const tabs = reactive([
  { key: 'all', label: '全部' },
  { key: 'published', label: '已发布' },
  { key: 'pending', label: '审核中' },
  { key: 'rejected', label: '未通过' },
]);

const activeTab = ref('all');
const list = ref([]);
const loading = ref(false);
const refreshing = ref(false);
const page = ref(1);
const noMore = ref(false);

const cache = {
  all: { list: [], page: 1, noMore: false },
  published: { list: [], page: 1, noMore: false },
  pending: { list: [], page: 1, noMore: false },
  rejected: { list: [], page: 1, noMore: false },
};

onMounted(() => fetchPosts());

function getStatusParam() {
  if (activeTab.value === 'published') return 1;
  if (activeTab.value === 'pending') return 0;
  if (activeTab.value === 'rejected') return 2;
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
    fetchPosts();
  }
}

async function fetchPosts() {
  loading.value = true;
  try {
    const params = { page: page.value, size: 10 };
    const status = getStatusParam();
    if (status !== undefined) params.status = status;
    const res = await get('/wx/social/posts/my', params);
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
  fetchPosts();
}

async function onRefresh() {
  refreshing.value = true;
  page.value = 1;
  noMore.value = false;
  await fetchPosts();
  refreshing.value = false;
}

function imageList(item) {
  if (!item.images) return [];
  // 支持逗号分隔的URL字符串 或 JSON数组
  const raw = item.images.trim();
  if (raw.startsWith('[')) {
    try { return JSON.parse(raw); } catch { return []; }
  }
  return raw.split(',').map(s => s.trim()).filter(Boolean);
}

function previewImage(current, urls) {
  uni.previewImage({ current, urls });
}

function statusLabel(status) {
  if (status === 1) return '已发布';
  if (status === 0) return '审核中';
  if (status === 2) return '未通过';
  return '未知';
}

function statusClass(status) {
  if (status === 1) return 'published';
  if (status === 0) return 'pending';
  return 'rejected';
}

function formatDate(str) {
  if (!str) return '';
  const s = String(str);
  return s.substring(0, 10);
}
</script>

<style lang="scss" scoped>
.posts-page {
  min-height: 100vh;
  background: #FFFFFF;
  display: flex;
  flex-direction: column;
}

/* 标签栏 */
.tab-bar {
  display: flex;
  background: #FFFFFF;
  padding: 0 24rpx;
  flex-shrink: 0;
  border-bottom: 1rpx solid #F0F0F0;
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
  font-size: 28rpx;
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
.post-scroll {
  flex: 1;
  height: 0;
}

.post-list {
  padding: 0 32rpx;
}

/* 帖子卡片 */
.post-card {
  padding: 28rpx 0;
  border-bottom: 1rpx solid #F5F5F5;
}

.post-content {
  font-size: 30rpx;
  color: #1A1A1A;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
  margin-bottom: 16rpx;
}

/* 图片区域 */
.post-images {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-bottom: 18rpx;
}

.post-image {
  width: 200rpx;
  height: 200rpx;
  border-radius: 8rpx;
  background: #F5F5F5;
  flex-shrink: 0;
}

/* 底部状态栏 */
.post-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.post-status {
  font-size: 24rpx;
  font-weight: 500;
}

.post-status.published {
  color: #52C41A;
}

.post-status.pending {
  color: #FA8C16;
}

.post-status.rejected {
  color: #FF4D4F;
}

.post-date {
  font-size: 24rpx;
  color: #B0B0B0;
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
