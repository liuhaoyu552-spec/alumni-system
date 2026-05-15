<template>
  <view class="page-detail">
    <!-- 相册信息头部 -->
    <view class="album-header">
      <text class="album-title">{{ album.albumName || '校友相册' }}</text>
      <text class="album-count">{{ photos.length }}张照片</text>
    </view>

    <!-- Swiper 轮播 -->
    <view class="swiper-container" v-if="photos.length">
      <swiper
        class="photo-swiper"
        :current="currentIndex"
        :indicator-dots="true"
        :autoplay="false"
        :circular="true"
        duration="300"
        indicator-color="rgba(255,255,255,0.5)"
        indicator-active-color="#fff"
        @change="onSwiperChange"
        previous-margin="0rpx"
        next-margin="0rpx"
      >
        <swiper-item v-for="(photo, idx) in photos" :key="idx">
          <view class="swiper-item-wrap">
            <image
              :src="getPhotoUrl(photo.photoUrl)"
              class="photo-image"
              mode="aspectFit"
              @click="previewImage(idx)"
            />
          </view>
        </swiper-item>
      </swiper>
      <!-- 当前页码 -->
      <view class="swiper-counter">{{ currentIndex + 1 }} / {{ photos.length }}</view>
    </view>

    <!-- 空态 -->
    <view v-else class="empty-swiper">
      <image src="/static/images/default-banner.png" class="empty-img" mode="aspectFit" />
      <text class="empty-text">暂无照片，点击下方按钮上传</text>
    </view>

    <!-- 底部操作栏 -->
    <view class="bottom-bar">
      <view class="bottom-btn" @click="goPrev">
        <u-icon name="arrow-left" size="44" color="#333" />
        <text class="btn-text">上一张</text>
      </view>
      <view class="bottom-btn upload-btn" @click="chooseAndUpload">
        <u-icon name="plus" size="44" color="#fff" />
        <text class="btn-text-white">上传照片</text>
      </view>
      <view class="bottom-btn" @click="goNext">
        <text class="btn-text">下一张</text>
        <u-icon name="arrow-right" size="44" color="#333" />
      </view>
    </view>

    <!-- 照片描述区域 -->
    <view class="photo-desc-section" v-if="currentPhoto">
      <text class="desc-label">照片描述</text>
      <text class="desc-content">{{ currentPhoto.description || '暂无描述' }}</text>
    </view>

    <!-- 最新照片自动轮播 -->
    <view class="carousel-section" v-if="photos.length > 0">
      <view class="carousel-header">
        <text class="carousel-title">最新更新</text>
        <text class="carousel-subtitle">自动轮播中</text>
      </view>
      <swiper
        class="carousel-swiper"
        :autoplay="true"
        :circular="true"
        :interval="3000"
        :duration="500"
        :display-multiple-items="displayItems"
        previous-margin="20rpx"
        next-margin="20rpx"
      >
        <swiper-item v-for="(photo, idx) in recentPhotos" :key="idx" @click="jumpToPhoto(idx)">
          <view class="carousel-item">
            <image
              :src="getPhotoUrl(photo.photoUrl)"
              class="carousel-img"
              mode="aspectFill"
            />
          </view>
        </swiper-item>
      </swiper>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { get, BASE_URL } from '@/api/request';

const albumId = ref(null);
const album = ref({});
const photos = ref([]);
const currentIndex = ref(0);
const systemInfo = ref({ windowWidth: 375 });

const currentPhoto = computed(() => {
  if (photos.value.length > 0 && currentIndex.value < photos.value.length) {
    return photos.value[currentIndex.value];
  }
  return null;
});

const recentPhotos = computed(() => {
  return photos.value.slice(0, 8);
});

const displayItems = computed(() => {
  const width = systemInfo.value.windowWidth || 375;
  return width < 340 ? 2 : 3;
});

onMounted(() => {
  const pages = getCurrentPages();
  const page = pages[pages.length - 1];
  const options = page.$page?.options || page.options || {};
  if (options.id) {
    albumId.value = Number(options.id);
    loadAlbumDetail();
  }
  systemInfo.value = uni.getSystemInfoSync();
});

async function loadAlbumDetail() {
  try {
    const res = await get(`/wx/social/albums/${albumId.value}`);
    if (res && res.album) {
      album.value = res.album;
      photos.value = res.photos || [];
    }
  } catch (e) {
    console.error('加载相册详情失败:', e);
  }
}

function getPhotoUrl(url) {
  if (!url) return '/static/images/default-banner.png';
  if (url.startsWith('http')) return url;
  // 本地开发时拼接基础地址
  if (url.startsWith('/uploads/')) {
    const base = BASE_URL.replace('/api', '');
    return base + url;
  }
  return url;
}

function onSwiperChange(e) {
  currentIndex.value = e.detail.current;
}

function goPrev() {
  if (photos.value.length === 0) return;
  const len = photos.value.length;
  currentIndex.value = (currentIndex.value - 1 + len) % len;
}

function goNext() {
  if (photos.value.length === 0) return;
  const len = photos.value.length;
  currentIndex.value = (currentIndex.value + 1) % len;
}

// 预览原图
function previewImage(idx) {
  const urls = photos.value.map(p => getPhotoUrl(p.photoUrl));
  uni.previewImage({
    urls,
    current: idx,
  });
}

function jumpToPhoto(carouselIdx) {
  currentIndex.value = carouselIdx;
}

// 选择并上传照片
function chooseAndUpload() {
  uni.chooseImage({
    count: 9,
    sizeType: ['compressed', 'original'],
    sourceType: ['album', 'camera'],
    success(res) {
      const tempFiles = res.tempFiles || res.tempFilePaths;
      if (!tempFiles || !tempFiles.length) return;
      uploadPhotos(tempFiles);
    },
  });
}

async function uploadPhotos(tempFiles) {
  uni.showLoading({ title: '上传中...', mask: true });

  const token = uni.getStorageSync('token');
  const baseUrl = BASE_URL;

  try {
    // uni-app 不支持多文件上传，使用 Promise.all 逐个上传
    const uploadTasks = (tempFiles).map((file) => {
      const filePath = typeof file === 'string' ? file : file.path || file.tempFilePath;
      return new Promise((resolve, reject) => {
        uni.uploadFile({
          url: `${baseUrl}/wx/social/albums/${albumId.value}/photos`,
          filePath,
          name: 'files',
          header: {
            'Authorization': `Bearer ${token}`,
          },
          success(res) {
            try {
              const data = JSON.parse(res.data);
              if (data.code === 200) {
                resolve(data);
              } else {
                reject(new Error(data.msg || '上传失败'));
              }
            } catch (e) {
              reject(new Error('解析响应失败'));
            }
          },
          fail(err) {
            reject(err);
          },
        });
      });
    });

    await Promise.all(uploadTasks);
    uni.hideLoading();
    uni.showToast({ title: '上传成功', icon: 'success' });
    loadAlbumDetail();
  } catch (e) {
    uni.hideLoading();
    uni.showToast({ title: '上传失败', icon: 'none' });
    console.error('上传失败:', e);
  }
}
</script>

<style lang="scss" scoped>
.page-detail {
  min-height: 100vh;
  background: #000;
  display: flex;
  flex-direction: column;
}

.album-header {
  padding: 24rpx 30rpx;
  background: #1a1a1a;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.album-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #fff;
}

.album-count {
  font-size: 24rpx;
  color: #999;
}

// Swiper 轮播主区
.swiper-container {
  flex: 1;
  position: relative;
}

.photo-swiper {
  width: 100%;
  height: 100%;
}

.swiper-item-wrap {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.photo-image {
  width: 100%;
  height: 100%;
}

.swiper-counter {
  position: absolute;
  top: 20rpx;
  right: 20rpx;
  background: rgba(0,0,0,0.5);
  border-radius: 30rpx;
  padding: 8rpx 24rpx;
  font-size: 24rpx;
  color: #fff;
}

// 空态
.empty-swiper {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.empty-img {
  width: 300rpx;
  height: 300rpx;
  opacity: 0.5;
}

.empty-text {
  color: #999;
  font-size: 26rpx;
  margin-top: 24rpx;
}

// 底部操作栏
.bottom-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 40rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  background: #1a1a1a;
}

.bottom-btn {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 16rpx 28rpx;
  border-radius: 12rpx;
  background: rgba(255,255,255,0.1);

  &:active {
    background: rgba(255,255,255,0.2);
  }
}

.upload-btn {
  background: #1677FF;
  padding: 16rpx 36rpx;

  &:active {
    background: #4096FF;
  }
}

.btn-text {
  font-size: 26rpx;
  color: #ccc;
}

.btn-text-white {
  font-size: 26rpx;
  color: #fff;
  font-weight: 500;
}

// 照片描述
.photo-desc-section {
  padding: 24rpx 30rpx;
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
  background: #1a1a1a;
}

.desc-label {
  font-size: 24rpx;
  color: #999;
  display: block;
  margin-bottom: 8rpx;
}

.desc-content {
  font-size: 28rpx;
  color: #ccc;
  line-height: 1.6;
}

// 最新照片自动轮播
.carousel-section {
  background: #1a1a1a;
  padding: 24rpx 0;
  margin-top: 0;
}

.carousel-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 0 30rpx 16rpx;
}

.carousel-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #fff;
}

.carousel-subtitle {
  font-size: 22rpx;
  color: #666;
}

.carousel-swiper {
  width: 100%;
  height: 200rpx;
}

.carousel-item {
  width: 100%;
  height: 100%;
  padding: 0 6rpx;
}

.carousel-img {
  width: 100%;
  height: 100%;
  border-radius: 12rpx;
  background: #2a2a2a;
}
</style>
