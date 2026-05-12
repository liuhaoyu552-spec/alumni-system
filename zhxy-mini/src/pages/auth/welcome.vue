<template>
  <view class="page-welcome">
    <view class="welcome-bg">
      <view class="bg-circle bg-circle-1" />
      <view class="bg-circle bg-circle-2" />
    </view>

    <view class="welcome-content">
      <view class="brand-section">
        <image src="/static/images/school-logo.png" class="brand-logo" mode="aspectFit" />
        <text class="brand-name">商丘师范学院</text>
        <text class="brand-title">智慧校友平台</text>
        <text class="brand-desc">连接校友，传承情谊</text>
      </view>

      <view class="action-section">
        <button class="btn-login" @click="goLogin">
          <u-icon name="account" size="40" color="#fff" />
          <text class="btn-text">已有账号，去登录</text>
        </button>
        <button class="btn-register" @click="goRegister">
          <u-icon name="plus-circle" size="40" color="#1677FF" />
          <text class="btn-text">没有账号，去注册</text>
        </button>
      </view>
    </view>
  </view>
</template>

<script setup>
function goLogin() {
  uni.redirectTo({ url: '/pages/auth/login' });
}

function goRegister() {
  uni.redirectTo({ url: '/pages/auth/register' });
}
</script>

<style lang="scss" scoped>
.page-welcome {
  min-height: 100vh;
  background: linear-gradient(160deg, #E6F0FF 0%, #F5F7FA 50%, #FFFFFF 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.welcome-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.bg-circle {
  position: absolute;
  border-radius: 50%;
  opacity: 0.06;
}

.bg-circle-1 {
  width: 600rpx;
  height: 600rpx;
  background: #1677FF;
  top: -200rpx;
  right: -150rpx;
}

.bg-circle-2 {
  width: 400rpx;
  height: 400rpx;
  background: #52C41A;
  bottom: -100rpx;
  left: -100rpx;
}

.welcome-content {
  position: relative;
  z-index: 1;
  width: 100%;
  padding: 0 48rpx;
}

.brand-section {
  text-align: center;
  margin-bottom: 80rpx;
}

.brand-logo {
  width: 160rpx;
  height: 160rpx;
  border-radius: 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 8rpx 32rpx rgba(22, 119, 255, 0.15);
  background: #fff;
}

.brand-name {
  font-size: 36rpx;
  font-weight: 700;
  color: #1A1A1A;
  display: block;
}

.brand-title {
  font-size: 52rpx;
  font-weight: 700;
  color: #1677FF;
  display: block;
  margin-top: 8rpx;
  letter-spacing: 6rpx;
}

.brand-desc {
  font-size: 26rpx;
  color: #999;
  display: block;
  margin-top: 16rpx;
}

.action-section {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.btn-login, .btn-register {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
  height: 104rpx;
  border-radius: 56rpx;
  font-size: 32rpx;
  border: none;
  width: 100%;
}

.btn-login {
  background: linear-gradient(135deg, #1677FF, #4096FF);
  color: #fff;
  box-shadow: 0 8rpx 24rpx rgba(22, 119, 255, 0.35);
}

.btn-register {
  background: #fff;
  color: #1677FF;
  border: 2rpx solid #1677FF;
  box-shadow: 0 4rpx 16rpx rgba(22, 119, 255, 0.08);
}

.btn-text {
  font-size: 32rpx;
  font-weight: 600;
}
</style>
