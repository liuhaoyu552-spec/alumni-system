<template>
  <view class="page-index">
    <!-- ==================== 顶部 Banner 区 ==================== -->
    <view class="hero-section">
      <image src="/static/images/home-bg.jpg" class="hero-bg" mode="aspectFill" />
      <view class="hero-overlay" />
      <!-- 透明导航栏 -->
      <view class="hero-nav" :style="{ paddingTop: statusBarHeight + 'px' }">
        <image src="/static/images/school-logo.png" class="nav-logo" mode="aspectFit" />
        <text class="nav-title">智慧校友</text>
        <view class="nav-actions">
          <view class="nav-icon-btn" @click="goToSearch">
            <u-icon name="search" size="40" color="#fff" />
          </view>
          <view class="nav-icon-btn" @click="goToMessages">
            <u-icon name="bell" size="40" color="#fff" />
          </view>
        </view>
      </view>
      <!-- 校名 + 标语 -->
      <view class="hero-brand">
        <view class="hero-school-row">
          <image src="/static/images/school-logo.png" class="hero-emblem" mode="aspectFit" />
          <text class="hero-school-name">商丘师范学院</text>
        </view>
        <text class="hero-slogan">—— 校友之家</text>
      </view>
    </view>

    <!-- ==================== 功能导航区（2行×4列） ==================== -->
    <view class="nav-grid-card">
      <view
        v-for="item in quickNav"
        :key="item.key"
        class="nav-grid-item"
        @click="handleNavClick(item)"
      >
        <view class="nav-icon-circle" :style="{ backgroundColor: item.bg }">
          <u-icon :name="item.icon" :size="item.size || 42" :color="item.color" />
        </view>
        <text class="nav-item-name">{{ item.name }}</text>
      </view>
    </view>

    <!-- ==================== 重要通知栏 ==================== -->
    <view class="notice-bar" v-if="topNotice" @click="goNotice(topNotice)">
      <view class="notice-icon-box">
        <u-icon name="bell-fill" size="36" color="#FA8C16" />
      </view>
      <text class="notice-text ellipsis">{{ topNotice.title }}</text>
      <u-icon name="arrow-right" size="28" color="#CCC" />
    </view>

    <!-- ==================== 新闻资讯模块（红色党政风） ==================== -->
    <view class="section-card news-section">
      <view class="section-header news-header">
        <view class="section-bar news-bar" />
        <text class="section-title news-section-title">新闻资讯</text>
        <view class="news-new-badge">New</view>
        <view class="news-dept-tag">校友会发布</view>
        <text class="section-more news-more" @click="goToList('news')">更多 ›</text>
      </view>
      <view v-if="articles.length">
        <view
          v-for="(item, idx) in articles.slice(0, 4)"
          :key="idx"
          class="news-item"
          @click="goArticle(item)"
        >
          <image
            v-if="item.coverImg"
            :src="item.coverImg"
            class="news-thumb"
            mode="aspectFill"
          />
          <view class="news-info">
            <view class="news-title-row">
              <text class="news-title ellipsis-2">{{ item.title }}</text>
              <view class="news-type-tag" v-if="item.newsType === 1">
                <text class="tag-text">转载</text>
              </view>
            </view>
            <view class="news-meta">
              <text class="news-date">{{ formatDate(item.publishTime || item.createTime) }}</text>
              <text class="news-views" v-if="item.viewCount">{{ item.viewCount }}次阅读</text>
            </view>
          </view>
        </view>
      </view>
      <view v-else class="empty-block">
        <text class="empty-text">暂无新闻资讯</text>
      </view>
    </view>

    <!-- ==================== 校友风采模块 ==================== -->
    <view class="section-card">
      <view class="section-header">
        <view class="section-bar" />
        <text class="section-title">校友风采</text>
        <text class="section-more" @click="goToList('style')">更多 ›</text>
      </view>
      <scroll-view scroll-x class="card-scroll" :show-scrollbar="false" v-if="styles.length">
        <view
          v-for="(item, idx) in styles"
          :key="idx"
          class="famous-card"
          @click="goStyleDetail(item)"
        >
          <image
            :src="item.coverImg || '/static/images/default-avatar.png'"
            class="famous-img"
            mode="aspectFill"
          />
          <text class="famous-name ellipsis">{{ item.title || '' }}</text>
          <text class="famous-desc ellipsis">{{ item.summary || '' }}</text>
        </view>
      </scroll-view>
      <view v-else class="empty-block">
        <text class="empty-text">暂无校友风采</text>
      </view>
    </view>

    <!-- ==================== 校友相册模块 ==================== -->
    <view class="section-card">
      <view class="section-header">
        <view class="section-bar" />
        <text class="section-title">校友相册</text>
        <text class="section-more" @click="goToList('album')">更多 ›</text>
      </view>
      <scroll-view scroll-x class="card-scroll" :show-scrollbar="false" v-if="albums.length">
        <view
          v-for="(item, idx) in albums"
          :key="idx"
          class="album-card"
          @click="goAlbumDetail(item)"
        >
          <image
            :src="resolveImageUrl(item.coverImg) || '/static/images/default-banner.png'"
            class="album-cover"
            mode="aspectFill"
          />
          <text class="album-name ellipsis">{{ item.albumName || '' }}</text>
        </view>
      </scroll-view>
      <view v-else class="empty-block">
        <text class="empty-text">暂无校友相册</text>
      </view>
    </view>

    <!-- ==================== 校友企业模块 ==================== -->
    <view class="section-card">
      <view class="section-header">
        <view class="section-bar" />
        <text class="section-title">校友企业</text>
        <text class="section-more" @click="goToList('enterprise')">更多 ›</text>
      </view>
      <scroll-view scroll-x class="card-scroll" :show-scrollbar="false" v-if="enterpriseList.length">
        <view
          v-for="(item, idx) in enterpriseList"
          :key="idx"
          class="enterprise-card"
          @click="goEnterpriseDetail(item)"
        >
          <image
            :src="item.logo || '/static/images/default-enterprise.png'"
            class="enterprise-logo"
            mode="aspectFit"
          />
          <text class="enterprise-name ellipsis">{{ item.enterpriseName || item.name }}</text>
        </view>
      </scroll-view>
      <view v-else class="empty-block">
        <text class="empty-text">暂无校友企业</text>
      </view>
    </view>

    <view class="safe-bottom" />
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get, BASE_URL } from '@/api/request';
import { useUserStore } from '@/store/user';

const userStore = useUserStore();
const statusBarHeight = ref(20);

// 数据
const articles = ref([]);
const styles = ref([]);
const albums = ref([]);
const enterpriseList = ref([]);
const topNotice = ref(null);

// 功能导航（2行×4列，不同主色调）
const quickNav = [
  { key: 'register',  name: '校友注册',  icon: 'edit-pen-fill',  color: '#1677FF', bg: '#E6F4FF' },
  { key: 'card',      name: '校友卡',    icon: 'coupon-fill',    color: '#52C41A', bg: '#F0FFF4' },
  { key: 'return',    name: '返校服务',  icon: 'car-fill',       color: '#FA8C16', bg: '#FFF3E0' },
  { key: 'donate',    name: '公益支持',  icon: 'heart-fill',     color: '#F5222D', bg: '#FFF0F0' },
  { key: 'anniv',     name: '校庆专题',  icon: 'star-fill',      color: '#722ED1', bg: '#F9F0FF' },
  { key: 'anniv-web', name: '校庆网',    icon: 'gift-fill',      color: '#13C2C2', bg: '#E6FFFB' },
  { key: 'school-web',name: '学校官网',  icon: 'home-fill',      color: '#2F54EB', bg: '#EEF0FF' },
  { key: 'old-photo', name: '老照片',    icon: 'camera-fill',    color: '#EB2F96', bg: '#FFF0F6' },
];

onMounted(() => {
  const systemInfo = uni.getSystemInfoSync();
  statusBarHeight.value = systemInfo.statusBarHeight || 20;

  // 延迟执行登录和数据加载，避免阻塞渲染
  setTimeout(() => {
    doLogin();
  }, 300);
});

async function doLogin() {
  try {
    await userStore.loginIfNeeded();
    if (userStore.needRegister) {
      uni.navigateTo({ url: '/pages/auth/register' });
      return;
    }
  } catch (e) {
    console.error('Login failed:', e);
  }
  if (userStore.token) {
    loadAllData();
  }
}

async function loadAllData() {
  // 重要通知
  try {
    const res = await get('/cms/wx/notices', { page: 1, size: 1 });
    if (res && res.records && res.records.length) {
      topNotice.value = res.records[0];
    }
  } catch (e) { /* ignore */ }

  // 新闻资讯
  try {
    const res = await get('/cms/wx/news', { page: 1, size: 5 });
    if (res && res.records) articles.value = res.records;
  } catch (e) { /* ignore */ }

  // 校友风采
  try {
    const res = await get('/cms/wx/styles', { page: 1, size: 6 });
    if (res && res.records) styles.value = res.records;
  } catch (e) { /* ignore */ }

  // 校友相册
  try {
    const res = await get('/wx/social/albums', { page: 1, size: 6 });
    if (res && res.records) albums.value = res.records;
  } catch (e) { /* ignore */ }

  // 校友企业
  try {
    const res = await get('/wx/social/enterprises', { page: 1, size: 6 });
    if (res && res.records) enterpriseList.value = res.records;
  } catch (e) { /* ignore */ }
}

function formatDate(str) {
  if (!str) return '';
  return String(str).slice(0, 10);
}

// 导航点击
function handleNavClick(item) {
  if (item.key === 'register') {
    uni.navigateTo({ url: '/pages/alumni-card/index?from=register' });
    return;
  }

  const map = {
    card: '/pages/alumni-card/index',
    return: '/pages/booking/index',
    donate: '/pages/donate/index',
    anniv: '/pages/activity/index',
    'anniv-web': '/subpages/service/home',
    'school-web': '/subpages/service/home',
    'old-photo': '/subpages/service/album',
  };
  const path = map[item.key];
  if (path) {
    uni.navigateTo({ url: path });
  } else {
    uni.showToast({ title: '功能开发中', icon: 'none' });
  }
}

function goToSearch() {
  uni.navigateTo({ url: '/subpages/search/index' });
}

function goToMessages() {
  uni.navigateTo({ url: '/subpages/user/messages' });
}

function goNotice(item) {
  if (!item || !item.id) return;
  uni.navigateTo({ url: `/subpages/news/detail?id=${item.id}&type=notice` });
}

function goArticle(item) {
  if (!item || !item.id) return;
  // 外部链接 → web-view 打开
  if (item.newsType === 1 && item.sourceUrl) {
    uni.navigateTo({ url: `/subpages/news/webview?url=${encodeURIComponent(item.sourceUrl)}` });
    return;
  }
  // 自建内容 → 内部详情页
  uni.navigateTo({ url: `/subpages/news/detail?id=${item.id}` });
}

function goToList(type) {
  const map = {
    news: '/subpages/news/list',
    style: '/pages/famous/list',
    album: '/subpages/service/album',
    enterprise: '/pages/find/enterprise',
  };
  const path = map[type];
  if (path) {
    uni.navigateTo({ url: path });
  }
}

function goStyleDetail(item) {
  if (item.id) {
    uni.navigateTo({ url: `/pages/famous/detail?id=${item.id}` });
  }
}

function goAlbumDetail(item) {
  if (item.id) {
    uni.navigateTo({ url: `/subpages/service/album-detail?id=${item.id}` });
  }
}

function resolveImageUrl(url) {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  if (url.startsWith('/uploads/')) {
    return BASE_URL.replace('/api', '') + url;
  }
  return url;
}

function goEnterpriseDetail(item) {
  if (item.id) {
    uni.navigateTo({ url: `/pages/find/enterprise-detail?id=${item.id}` });
  }
}
</script>

<style lang="scss" scoped>
.page-index {
  min-height: 100vh;
  background: #F5F7FA;
}

// ==================== Hero 区域 ====================
.hero-section {
  position: relative;
  width: 100%;
  height: 520rpx;
  overflow: hidden;
}

.hero-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(22,57,120,0.8) 100%);
}

// 透明导航栏
.hero-nav {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  padding: 16rpx 24rpx;
  height: 88rpx;
}

.nav-logo {
  width: 56rpx;
  height: 56rpx;
  border-radius: 12rpx;
  margin-right: 14rpx;
}

.nav-title {
  flex: 1;
  font-size: 34rpx;
  font-weight: 600;
  color: #fff;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.nav-icon-btn {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

// 校名 + 标语
.hero-brand {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin-top: 80rpx;
}

.hero-school-row {
  display: flex;
  align-items: center;
}

.hero-emblem {
  width: 64rpx;
  height: 64rpx;
  border-radius: 12rpx;
  margin-right: 16rpx;
}

.hero-school-name {
  font-size: 44rpx;
  font-weight: 700;
  color: #fff;
  letter-spacing: 8rpx;
  text-shadow: 0 2rpx 8rpx rgba(0,0,0,0.2);
}

.hero-slogan {
  font-size: 28rpx;
  color: rgba(255,255,255,0.85);
  margin-top: 12rpx;
  letter-spacing: 4rpx;
}

// ==================== 功能导航 ====================
.nav-grid-card {
  margin: -24rpx 24rpx 16rpx;
  position: relative;
  z-index: 3;
  background: #fff;
  border-radius: 20rpx;
  padding: 36rpx 16rpx 20rpx;
  display: flex;
  flex-wrap: wrap;
  box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.06);
}

.nav-grid-item {
  width: 25%;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 28rpx;
}

.nav-icon-circle {
  width: 92rpx;
  height: 92rpx;
  border-radius: 46rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12rpx;
  transition: transform 0.2s;

  &:active {
    transform: scale(0.92);
  }
}

.nav-item-name {
  font-size: 24rpx;
  color: #333;
  text-align: center;
}

// ==================== 重要通知栏 ====================
.notice-bar {
  margin: 0 24rpx 16rpx;
  background: #fff;
  border-radius: 16rpx;
  padding: 20rpx 24rpx;
  display: flex;
  align-items: center;
  gap: 14rpx;
  box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.04);

  &:active {
    background: #FAFAFA;
  }
}

.notice-icon-box {
  width: 52rpx;
  height: 52rpx;
  border-radius: 26rpx;
  background: #FFF7E6;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.notice-text {
  flex: 1;
  font-size: 26rpx;
  color: #333;
}

// ==================== 通用区块卡片 ====================
.section-card {
  margin: 0 24rpx 16rpx;
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.04);
}

.section-header {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
}

.section-bar {
  width: 6rpx;
  height: 28rpx;
  background: linear-gradient(180deg, #1677FF, #4096FF);
  border-radius: 3rpx;
  margin-right: 12rpx;
  flex-shrink: 0;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #1A1A1A;
}

.section-more {
  margin-left: auto;
  font-size: 24rpx;
  color: #999;
  flex-shrink: 0;

  &:active {
    color: #1677FF;
  }
}

// ==================== 新闻资讯红色党政风专属样式 ====================
.news-section {
  background: linear-gradient(180deg, #FFFBFB 0%, #fff 30%);
}

.news-header {
  border-bottom: 1rpx solid #FDF2F2;
  padding-bottom: 16rpx;
  margin-bottom: 8rpx;
}

.news-bar {
  background: linear-gradient(180deg, #C0392B, #E74C3C);
}

.news-section-title {
  color: #C0392B;
  font-weight: 700;
}

.news-new-badge {
  margin-left: 8rpx;
  font-size: 18rpx;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #FF4D4F, #FF7875);
  padding: 2rpx 10rpx;
  border-radius: 8rpx;
  line-height: 1.4;
  flex-shrink: 0;
}

.news-dept-tag {
  margin-left: 10rpx;
  font-size: 20rpx;
  color: #fff;
  background: #C0392B;
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
  line-height: 1.4;
}

.news-more {
  &:active {
    color: #C0392B !important;
  }
}

.news-title-row {
  display: flex;
  align-items: flex-start;
  gap: 8rpx;
}

.news-type-tag {
  background: #E74C3C;
  border-radius: 6rpx;
  padding: 2rpx 8rpx;
  flex-shrink: 0;
  margin-top: 2rpx;

  .tag-text {
    font-size: 20rpx;
    color: #fff;
  }
}

// ==================== 新闻列表 ====================
.news-item {
  display: flex;
  align-items: center;
  padding: 18rpx 0;

  & + & {
    border-top: 1rpx solid #F5F5F5;
  }

  &:active {
    background: #FFFAFA;
    margin: 0 -24rpx;
    padding-left: 24rpx;
    padding-right: 24rpx;
  }
}

.news-info {
  flex: 1;
  min-width: 0;
}

.news-title {
  font-size: 28rpx;
  color: #1A1A1A;
  line-height: 1.5;
  font-weight: 500;
}

.news-meta {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 8rpx;
  font-size: 22rpx;
  color: #BBB;

  .news-date {
    color: #C0392B;
  }
}

.news-thumb {
  width: 140rpx;
  height: 100rpx;
  border-radius: 10rpx;
  flex-shrink: 0;
  margin-right: 20rpx;
  background: #F0F0F0;
}

// ==================== 横向滚动卡片 ====================
.card-scroll {
  white-space: nowrap;
  padding: 6rpx 0;
}

// 校友风采
.famous-card {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  margin-right: 28rpx;
  width: 170rpx;

  &:active {
    opacity: 0.85;
  }
}

.famous-img {
  width: 120rpx;
  height: 120rpx;
  border-radius: 60rpx;
  margin-bottom: 14rpx;
  background: #F0F0F0;
}

.famous-name {
  font-size: 26rpx;
  font-weight: 500;
  color: #333;
  max-width: 170rpx;
  text-align: center;
}

.famous-desc {
  font-size: 22rpx;
  color: #999;
  margin-top: 6rpx;
  max-width: 170rpx;
  text-align: center;
}

// 校友相册
.album-card {
  display: inline-flex;
  flex-direction: column;
  margin-right: 20rpx;
  width: 220rpx;

  &:active {
    opacity: 0.85;
  }
}

.album-cover {
  width: 220rpx;
  height: 160rpx;
  border-radius: 12rpx;
  background: #F0F0F0;
}

.album-name {
  font-size: 24rpx;
  color: #333;
  margin-top: 10rpx;
  max-width: 220rpx;
}

// 校友企业
.enterprise-card {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  margin-right: 24rpx;
  width: 150rpx;

  &:active {
    opacity: 0.85;
  }
}

.enterprise-logo {
  width: 120rpx;
  height: 120rpx;
  border-radius: 16rpx;
  margin-bottom: 12rpx;
  background: #F5F5F5;
}

.enterprise-name {
  font-size: 24rpx;
  color: #333;
  max-width: 150rpx;
  text-align: center;
}

// ==================== 空态 ====================
.empty-block {
  padding: 40rpx 0;
  text-align: center;
}

.empty-text {
  font-size: 26rpx;
  color: #CCC;
}

// ==================== 底部安全区 ====================
.safe-bottom {
  height: 40rpx;
}
</style>
