<template>
  <view class="page-list">
    <view class="section-title">校友相册</view>
    <view v-for="item in list" :key="item.id" class="album-item">
      <image :src="item.cover || item.coverImage" class="album-cover" mode="aspectFill" />
      <text class="album-name">{{ item.albumName || item.title }}</text>
      <text class="album-count">{{ item.photoCount || 0 }}张</text>
    </view>
    <view v-if="!list.length" class="empty">暂无相册</view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get } from '@/api/request';

const list = ref([]);

onMounted(async () => {
  try {
    const res = await get('/wx/social/albums', { page: 1, size: 50 });
    list.value = res.records || [];
  } catch (e) { /* ignore */ }
});
</script>

<style lang="scss" scoped>
.page-list { min-height: 100vh; background: #f5f5f5; }
.section-title { font-size: 30rpx; font-weight: 600; padding: 24rpx 30rpx 16rpx; }
.album-item { background: #fff; margin: 0 30rpx 16rpx; border-radius: 12rpx; overflow: hidden; }
.album-cover { width: 100%; height: 320rpx; }
.album-name { font-size: 28rpx; font-weight: 500; padding: 16rpx 20rpx 4rpx; display: block; }
.album-count { font-size: 24rpx; color: #999; padding: 0 20rpx 16rpx; display: block; }
.empty { text-align: center; padding: 60rpx; color: #999; }
</style>
