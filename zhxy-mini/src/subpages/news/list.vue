<template>
  <view class="page-news-list">
    <!-- 顶部横幅 -->
    <view class="header-banner">
      <view class="header-overlay">
        <text class="header-title">新闻资讯</text>
        <text class="header-sub">商丘师范学院校友会 · 官方发布</text>
      </view>
    </view>

    <!-- 新闻列表 -->
    <scroll-view
      class="news-scroll"
      scroll-y
      :refresher-enabled="true"
      :refresher-triggered="refreshing"
      @refresherrefresh="onRefresh"
      @scrolltolower="loadMore"
    >
      <view v-if="list.length > 0" class="list-body">
        <view
          v-for="(item, idx) in list"
          :key="idx"
          class="news-card"
          @click="goNews(item)"
        >
          <image
            v-if="item.coverImg"
            :src="item.coverImg"
            class="news-thumb"
            mode="aspectFill"
          />
          <view class="news-info">
            <view class="news-title-row">
              <text class="news-title ellipsis-2">{{ item.title }}</text>
              <view class="news-tag" v-if="item.newsType === 1">
                <text class="tag-text">转载</text>
              </view>
            </view>
            <text class="news-summary ellipsis" v-if="item.summary">{{ item.summary }}</text>
            <view class="news-meta">
              <view class="meta-left">
                <u-icon name="calendar" size="22" color="#C0392B" />
                <text class="meta-date">{{ formatDate(item.publishTime || item.createTime) }}</text>
              </view>
              <view class="meta-right">
                <u-icon name="eye" size="22" color="#999" />
                <text class="meta-views">{{ item.viewCount || 0 }}阅读</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-if="!list.length && !loading" class="empty-state">
        <u-icon name="newspaper" size="80" color="#DDD" />
        <text class="empty-text">暂无新闻资讯</text>
      </view>

      <view v-if="loading" class="loading-row">
        <u-loading-icon mode="circle" size="36" color="#C0392B" />
        <text class="loading-text">加载中...</text>
      </view>

      <view v-if="noMore && list.length > 0" class="end-row">
        <text class="end-text">— 没有更多了 —</text>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get } from '@/api/request';

const list = ref([]);
const loading = ref(false);
const refreshing = ref(false);
const page = ref(1);
const noMore = ref(false);

onMounted(() => {
  fetchNews();
});

async function fetchNews() {
  loading.value = true;
  try {
    const res = await get('/cms/wx/news', { page: page.value, size: 15 });
    if (res && res.records) {
      const records = res.records || [];
      list.value = page.value === 1 ? records : [...list.value, ...records];
      noMore.value = records.length < 15;
    }
  } catch (e) { /* request interceptor handles toast */ }
  loading.value = false;
}

function loadMore() {
  if (loading.value || noMore.value) return;
  page.value++;
  fetchNews();
}

async function onRefresh() {
  refreshing.value = true;
  page.value = 1;
  noMore.value = false;
  await fetchNews();
  refreshing.value = false;
}

function formatDate(str) {
  if (!str) return '';
  const s = String(str);
  if (s.length >= 10) return s.slice(0, 10);
  return s;
}

function goNews(item) {
  if (!item || !item.id) return;

  if (item.newsType === 1 && item.sourceUrl) {
    uni.navigateTo({
      url: `/subpages/news/webview?url=${encodeURIComponent(item.sourceUrl)}&title=${encodeURIComponent(item.title || '')}`
    });
    return;
  }
  uni.navigateTo({ url: `/subpages/news/detail?id=${item.id}` });
}
</script>

<style lang="scss" scoped>
$primary: #C0392B;
$primary-light: #E74C3C;
$text-dark: #1A1A1A;
$text-gray: #888;
$bg: #F5F5F5;

.page-news-list {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: $bg;
}

/* ========== 顶部横幅 ========== */
.header-banner {
  height: 280rpx;
  background: linear-gradient(135deg, #8B0000 0%, $primary 50%, $primary-light 100%);
  position: relative;
  overflow: hidden;
  flex-shrink: 0;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="10" y="10" width="80" height="2" fill="rgba(255,255,255,0.06)"/><rect x="20" y="30" width="60" height="2" fill="rgba(255,255,255,0.06)"/><rect x="15" y="50" width="70" height="2" fill="rgba(255,255,255,0.06)"/><rect x="5" y="70" width="90" height="2" fill="rgba(255,255,255,0.06)"/></svg>');
    opacity: 0.5;
  }
}

.header-overlay {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.header-title {
  font-size: 40rpx;
  font-weight: 700;
  color: #fff;
  letter-spacing: 6rpx;
  text-shadow: 0 2rpx 8rpx rgba(0,0,0,0.15);
}

.header-sub {
  font-size: 24rpx;
  color: rgba(255,255,255,0.8);
  margin-top: 10rpx;
  letter-spacing: 2rpx;
}

/* ========== 滚动区 ========== */
.news-scroll {
  flex: 1;
  height: 0;
}

/* ========== 列表 ========== */
.list-body {
  padding: 20rpx 24rpx;
}

.news-card {
  display: flex;
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 16rpx;
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04);

  &:active {
    background: #FFFAFA;
  }
}

.news-thumb {
  width: 200rpx;
  height: 140rpx;
  border-radius: 10rpx;
  flex-shrink: 0;
  margin-right: 20rpx;
  background: #F0F0F0;
}

.news-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.news-title-row {
  display: flex;
  align-items: flex-start;
  gap: 10rpx;
}

.news-title {
  flex: 1;
  font-size: 30rpx;
  font-weight: 600;
  color: $text-dark;
  line-height: 1.5;
}

.news-tag {
  background: $primary-light;
  border-radius: 6rpx;
  padding: 2rpx 10rpx;
  flex-shrink: 0;
  margin-top: 4rpx;

  .tag-text {
    font-size: 20rpx;
    color: #fff;
  }
}

.news-summary {
  font-size: 24rpx;
  color: $text-gray;
  margin-top: 8rpx;
}

.news-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 12rpx;
}

.meta-left, .meta-right {
  display: flex;
  align-items: center;
  gap: 6rpx;
}

.meta-date {
  font-size: 22rpx;
  color: $primary;
}

.meta-views {
  font-size: 22rpx;
  color: #BBB;
}

/* ========== 状态行 ========== */
.loading-row {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32rpx 0;
  gap: 12rpx;
}
.loading-text { font-size: 24rpx; color: #999; }

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 180rpx 0;
  gap: 20rpx;
}
.empty-text { font-size: 28rpx; color: #CCC; }

.end-row {
  padding: 32rpx 0 60rpx;
  text-align: center;
}
.end-text { font-size: 24rpx; color: #CCC; }
</style>
