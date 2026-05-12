<template>
  <view class="page-list">
    <view class="section-title">我的班级</view>
    <view v-for="item in list" :key="item.id" class="list-item">
      <view class="item-info">
        <text class="item-name">{{ item.className }}</text>
        <text class="item-desc">{{ item.college }} · {{ item.enrollmentYear }}级</text>
      </view>
      <text class="badge">{{ item.memberCount || 0 }}人</text>
    </view>
    <view v-if="!list.length" class="empty">暂无班级</view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get } from '@/api/request';

const list = ref([]);

onMounted(async () => {
  try {
    const res = await get('/wx/social/classes/my', { page: 1, size: 50 });
    if (res) list.value = res.records || [];
  } catch (e) { /* ignore */ }
});
</script>

<style lang="scss" scoped>
.page-list { min-height: 100vh; background: #f5f5f5; }
.section-title { font-size: 30rpx; font-weight: 600; padding: 24rpx 30rpx 16rpx; }
.list-item { display: flex; justify-content: space-between; align-items: center; background: #fff; margin: 0 30rpx 2rpx; padding: 24rpx; }
.item-info { flex: 1; }
.item-name { font-size: 28rpx; font-weight: 500; display: block; }
.item-desc { font-size: 24rpx; color: #999; }
.badge { font-size: 24rpx; color: #1677FF; background: #E6F7FF; padding: 4rpx 16rpx; border-radius: 20rpx; }
.empty { text-align: center; padding: 60rpx; color: #999; }
</style>
