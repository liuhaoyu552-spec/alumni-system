<template>
  <view class="page-webview">
    <!-- 加载中 -->
    <view v-if="loading" class="loading-mask">
      <view class="loading-spinner">
        <u-loading-icon mode="circle" size="48" color="#1677FF" />
        <text class="loading-hint">正在加载文章...</text>
      </view>
    </view>

    <!-- 加载失败 -->
    <view v-if="loadError" class="error-mask">
      <view class="error-box">
        <u-icon name="wifi-off" size="80" color="#CCC" />
        <text class="error-text">页面加载失败</text>
        <text class="error-hint">请检查网络后重试</text>
        <view class="error-retry-btn" @click="reload">
          <text class="retry-text">重新加载</text>
        </view>
      </view>
    </view>

    <!-- 链接丢失兜底 -->
    <view v-if="!url && !loading" class="error-mask">
      <view class="error-box">
        <u-icon name="file-text" size="80" color="#CCC" />
        <text class="error-text">文章链接不存在</text>
        <text class="error-hint">该文章可能已被删除或链接失效</text>
      </view>
    </view>

    <web-view v-if="url && !loadError" :src="url" @load="onWebViewLoad" @error="onWebViewError" />
  </view>
</template>

<script setup>
import { ref } from 'vue';

const url = ref('');
const loading = ref(true);
const loadError = ref(false);

const pages = getCurrentPages();
const rawUrl = pages[pages.length - 1]?.options?.url;
if (rawUrl) {
  url.value = decodeURIComponent(rawUrl);
} else {
  loading.value = false;
}

function onWebViewLoad() {
  loading.value = false;
  loadError.value = false;
}

function onWebViewError() {
  loading.value = false;
  loadError.value = true;
}

function reload() {
  loading.value = true;
  loadError.value = false;
  // web-view 重新渲染需要强制刷新 src，uni-app 中通过 v-if 切换实现
  const currentUrl = url.value;
  url.value = '';
  setTimeout(() => {
    url.value = currentUrl;
  }, 50);
}
</script>

<style lang="scss" scoped>
.page-webview {
  width: 100%;
  height: 100vh;
  position: relative;
}

/* ========== 加载遮罩 ========== */
.loading-mask {
  position: fixed;
  inset: 0;
  z-index: 10;
  background: #F5F7FA;
  display: flex;
  align-items: center;
  justify-content: center;
}

.loading-spinner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28rpx;
}

.loading-hint {
  font-size: 26rpx;
  color: #999;
}

/* ========== 错误遮罩 ========== */
.error-mask {
  position: fixed;
  inset: 0;
  z-index: 10;
  background: #F5F7FA;
  display: flex;
  align-items: center;
  justify-content: center;
}

.error-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
}

.error-text {
  font-size: 30rpx;
  color: #666;
  font-weight: 500;
  margin-top: 8rpx;
}

.error-hint {
  font-size: 24rpx;
  color: #BBB;
}

.error-retry-btn {
  margin-top: 32rpx;
  background: #1677FF;
  border-radius: 40rpx;
  padding: 16rpx 56rpx;

  &:active {
    opacity: 0.85;
  }
}

.retry-text {
  font-size: 28rpx;
  color: #fff;
}
</style>
