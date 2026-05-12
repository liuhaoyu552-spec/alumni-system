<template>
  <view class="page-service">
    <!-- 顶部轮播 -->
    <swiper
      class="service-banner"
      :indicator-dots="true"
      :autoplay="true"
      :circular="true"
      :interval="4000"
      :duration="500"
    >
      <swiper-item v-for="(item, idx) in bannerList" :key="idx">
        <image :src="item" class="banner-img" mode="aspectFill" />
      </swiper-item>
    </swiper>

    <!-- 功能导航（3行×4列） -->
    <view class="service-grid">
      <view
        v-for="item in services"
        :key="item.key"
        class="service-item"
        @click="handleNav(item)"
      >
        <view class="service-icon-box">
          <u-icon :name="item.icon" :size="item.size || 44" :color="item.color" />
        </view>
        <text class="service-name">{{ item.name }}</text>
      </view>
    </view>

    <!-- 底部安全区 -->
    <view class="safe-bottom" />
  </view>
</template>

<script setup>
import { ref } from 'vue';

// 默认校园图片（后续可替换为实际图片链接）
const defaultBanners = [
  '/static/images/campus-1.png',
  '/static/images/campus-2.png',
  '/static/images/campus-3.png',
];

const bannerList = ref([...defaultBanners]);

// 功能入口配置（3行×4列）
const services = ref([
  // ===== 第一行 =====
  {
    key: 'alumni-intro',
    name: '校友会介绍',
    icon: 'star-fill',
    size: 42,
    color: '#1677FF',
    path: '/subpages/service/home',
  },
  {
    key: 'card-rights',
    name: '校友卡权益',
    icon: 'file-text-fill',
    size: 42,
    color: '#1677FF',
    path: '/pages/alumni-card/index',
  },
  {
    key: 'org',
    name: '校友组织',
    icon: 'grid-fill',
    size: 42,
    color: '#1677FF',
    path: '/pages/find/organization',
  },
  {
    key: 'album',
    name: '校友相册',
    icon: 'camera-fill',
    size: 42,
    color: '#1677FF',
    path: '/subpages/service/album',
  },
  // ===== 第二行 =====
  {
    key: 'enterprise',
    name: '校友企业',
    icon: 'bag-fill',
    size: 42,
    color: '#1677FF',
    path: '/pages/find/enterprise',
  },
  {
    key: 'campus-view',
    name: '校园风光',
    icon: 'photo-fill',
    size: 42,
    color: '#1677FF',
    path: '/subpages/service/album',
  },
  {
    key: 'fund',
    name: '基金网',
    icon: 'reload',
    size: 42,
    color: '#1677FF',
    path: '/pages/donate/index',
  },
  {
    key: 'alumni-web',
    name: '校友网',
    icon: 'server-fill',
    size: 42,
    color: '#1677FF',
    path: '/subpages/service/home',
  },
  // ===== 第三行 =====
  {
    key: 'find-alumni',
    name: '找校友',
    icon: 'account-fill',
    size: 42,
    color: '#1677FF',
  },
  {
    key: 'shop',
    name: '印象商丘',
    icon: 'bookmark-fill',
    size: 42,
    color: '#1677FF',
    path: '/subpages/service/shop',
  },
  {
    key: 'activity-hall',
    name: '活动大厅',
    icon: 'heart-fill',
    size: 42,
    color: '#1677FF',
    path: '/pages/activity/index',
  },
  {
    key: 'donate-invoice',
    name: '捐赠发票申请',
    icon: 'red-packet-fill',
    size: 42,
    color: '#1677FF',
    path: '/pages/donate/index',
  },
]);

function handleNav(item) {
  if (item.key === 'find-alumni') {
    uni.switchTab({ url: '/pages/find/alumni' });
  } else if (item.key === 'org') {
    uni.switchTab({ url: '/pages/find/organization' });
  } else if (item.path) {
    uni.navigateTo({ url: item.path });
  } else {
    uni.showToast({ title: '功能开发中', icon: 'none' });
  }
}
</script>

<style lang="scss" scoped>
.page-service {
  min-height: 100vh;
  background: #fff;
}

// ========== 轮播 ==========
.service-banner {
  width: 100%;
  height: 340rpx;
}

.banner-img {
  width: 100%;
  height: 100%;
}

// ========== 功能导航 ==========
.service-grid {
  display: flex;
  flex-wrap: wrap;
  padding: 32rpx 20rpx 0;
}

.service-item {
  width: 25%;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 36rpx;
}

.service-icon-box {
  width: 90rpx;
  height: 90rpx;
  border-radius: 22rpx;
  background: #F0F5FF;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12rpx;
}

.service-name {
  font-size: 24rpx;
  color: #333;
  text-align: center;
}

.safe-bottom {
  height: 40rpx;
}
</style>
