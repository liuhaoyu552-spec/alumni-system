<template>
  <view class="page-list">
    <view class="section-title">校友之家</view>
    <view v-for="item in list" :key="item.id" class="home-card">
      <image v-if="item.cover_image" :src="item.cover_image" class="home-img" mode="aspectFill" />
      <view class="home-info">
        <text class="home-name">{{ item.home_name }}</text>
        <view class="home-addr"><u-icon name="map" size="22" color="#999" /> {{ item.address || '-' }}</view>
        <view class="home-phone" v-if="item.phone"><u-icon name="phone" size="22" color="#999" /> {{ item.phone }}</view>
        <text class="home-desc" v-if="item.description">{{ item.description }}</text>
      </view>
    </view>
    <view v-if="!list.length" class="empty">暂无校友之家信息</view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get } from '@/api/request';

const list = ref([]);

onMounted(async () => {
  try {
    list.value = await get('/wx/service/homes') || [];
  } catch (e) { /* ignore */ }
});
</script>

<style lang="scss" scoped>
.page-list { min-height: 100vh; background: #f5f5f5; }
.section-title { font-size: 30rpx; font-weight: 600; padding: 24rpx 30rpx 16rpx; }
.home-card { background: #fff; margin: 0 30rpx 16rpx; border-radius: 12rpx; overflow: hidden; }
.home-img { width: 100%; height: 280rpx; }
.home-info { padding: 20rpx; }
.home-name { font-size: 32rpx; font-weight: 600; display: block; }
.home-addr, .home-phone { font-size: 24rpx; color: #666; display: block; margin-top: 6rpx; }
.home-desc { font-size: 24rpx; color: #999; display: block; margin-top: 6rpx; }
.empty { text-align: center; padding: 60rpx; color: #999; font-size: 28rpx; }
</style>
