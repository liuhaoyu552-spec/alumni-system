<template>
  <view class="page-list">
    <view class="section-header">
      <text class="section-title">校友相册</text>
      <text class="section-subtitle">记录校友美好瞬间</text>
    </view>

    <view v-if="list.length" class="album-grid">
      <view v-for="item in list" :key="item.id" class="album-item" @click="goDetail(item)">
        <image :src="getCoverUrl(item.coverImg)" class="album-cover" mode="aspectFill" />
        <view class="album-info">
          <text class="album-name">{{ item.albumName || '校友相册' }}</text>
          <view class="album-meta">
            <u-icon name="camera-fill" size="24" color="#999" />
            <text class="album-count">{{ item.photoCount || 0 }}张</text>
          </view>
        </view>
      </view>
    </view>

    <view v-else class="empty-block">
      <image src="/static/images/default-banner.png" class="empty-img" mode="aspectFit" />
      <text class="empty-text">暂无相册</text>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get, BASE_URL } from '@/api/request';

const list = ref([]);

onMounted(() => {
  loadAlbums();
});

async function loadAlbums() {
  try {
    const res = await get('/wx/social/albums', { page: 1, size: 50 });
    list.value = res.records || [];
  } catch (e) { /* ignore */ }
}

function getCoverUrl(url) {
  if (!url) return '/static/images/default-banner.png';
  if (url.startsWith('http')) return url;
  if (url.startsWith('/uploads/')) {
    return BASE_URL.replace('/api', '') + url;
  }
  return url;
}

function goDetail(item) {
  if (item && item.id) {
    uni.navigateTo({ url: `/subpages/service/album-detail?id=${item.id}` });
  }
}
</script>

<style lang="scss" scoped>
.page-list {
  min-height: 100vh;
  background: #f5f5f5;
}

.section-header {
  padding: 32rpx 30rpx 20rpx;
  background: #fff;
}

.section-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #1A1A1A;
  display: block;
}

.section-subtitle {
  font-size: 24rpx;
  color: #999;
  margin-top: 8rpx;
  display: block;
}

.album-grid {
  display: flex;
  flex-wrap: wrap;
  padding: 16rpx 20rpx;
}

.album-item {
  width: calc(50% - 24rpx);
  margin: 12rpx;
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.06);

  &:active {
    opacity: 0.9;
    transform: scale(0.98);
  }
}

.album-cover {
  width: 100%;
  height: 240rpx;
  background: #F0F0F0;
}

.album-info {
  padding: 16rpx 16rpx 20rpx;
}

.album-name {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.album-meta {
  display: flex;
  align-items: center;
  gap: 6rpx;
  margin-top: 8rpx;
}

.album-count {
  font-size: 22rpx;
  color: #999;
}

.empty-block {
  text-align: center;
  padding: 120rpx 0;
}

.empty-img {
  width: 280rpx;
  height: 280rpx;
  opacity: 0.4;
}

.empty-text {
  font-size: 28rpx;
  color: #ccc;
  margin-top: 20rpx;
  display: block;
}
</style>
