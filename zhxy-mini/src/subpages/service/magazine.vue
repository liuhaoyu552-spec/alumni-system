<template>
  <view class="page-list">
    <view class="section-title">校友刊物</view>
    <view v-for="item in list" :key="item.id" class="magazine-item" @click="viewDetail(item)">
      <image v-if="item.cover_img" :src="item.cover_img" class="magazine-cover" mode="aspectFill" />
      <view class="magazine-info">
        <text class="magazine-title">{{ item.title }}</text>
        <view class="magazine-date"><u-icon name="calendar" size="22" color="#999" /> {{ item.publish_date }}</view>
        <text class="magazine-desc" v-if="item.description">{{ item.description }}</text>
      </view>
    </view>
    <view v-if="!list.length" class="empty">暂未发布刊物</view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get } from '@/api/request';

const list = ref([]);

onMounted(async () => {
  try {
    const res = await get('/wx/service/magazines', { page: 1, size: 20 });
    list.value = res.records || [];
  } catch (e) { /* ignore */ }
});

function viewDetail(item) {
  uni.navigateTo({ url: `/subpages/service/magazine?id=${item.id}` });
}
</script>

<style lang="scss" scoped>
.page-list { min-height: 100vh; background: #f5f5f5; }
.section-title { font-size: 30rpx; font-weight: 600; padding: 24rpx 30rpx 16rpx; }
.magazine-item { display: flex; background: #fff; margin: 0 30rpx 16rpx; border-radius: 12rpx; overflow: hidden; }
.magazine-cover { width: 160rpx; height: 200rpx; flex-shrink: 0; }
.magazine-info { flex: 1; padding: 20rpx; display: flex; flex-direction: column; justify-content: center; }
.magazine-title { font-size: 30rpx; font-weight: 600; display: block; }
.magazine-date { font-size: 24rpx; color: #999; margin-top: 6rpx; display: block; }
.magazine-desc { font-size: 24rpx; color: #666; margin-top: 6rpx; display: block; }
.empty { text-align: center; padding: 60rpx; color: #999; font-size: 28rpx; }
</style>
