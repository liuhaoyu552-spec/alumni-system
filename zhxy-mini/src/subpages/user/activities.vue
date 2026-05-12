<template>
  <view class="page-list">
    <view class="section-title">我的活动</view>
    <view v-for="item in list" :key="item.id" class="list-item" @click="viewDetail(item)">
      <image :src="item.cover || '/static/images/default-avatar.png'" class="item-cover" mode="aspectFill" />
      <view class="item-info">
        <text class="item-name">{{ item.title || item.activityName }}</text>
        <text class="item-desc">{{ item.startTime }}</text>
      </view>
      <text class="arrow">›</text>
    </view>
    <view v-if="!list.length" class="empty">暂无活动</view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get } from '@/api/request';

const list = ref([]);

onMounted(async () => {
  try {
    const res = await get('/wx/social/activities/my', { page: 1, size: 50 });
    if (res) list.value = res.records || [];
  } catch (e) { /* ignore */ }
});
function viewDetail(item) { uni.navigateTo({ url: `/subpages/activity/detail?id=${item.id}` }); }
</script>

<style lang="scss" scoped>
.page-list { min-height: 100vh; background: #f5f5f5; }
.section-title { font-size: 30rpx; font-weight: 600; padding: 24rpx 30rpx 16rpx; }
.list-item { display: flex; align-items: center; background: #fff; margin: 0 30rpx 2rpx; padding: 24rpx; }
.item-cover { width: 120rpx; height: 80rpx; border-radius: 8rpx; margin-right: 20rpx; }
.item-info { flex: 1; }
.item-name { font-size: 28rpx; font-weight: 500; display: block; }
.item-desc { font-size: 24rpx; color: #999; }
.arrow { color: #ccc; font-size: 36rpx; }
.empty { text-align: center; padding: 60rpx; color: #999; }
</style>
