<template>
  <view class="page-orgs">
    <!-- 自定义导航栏 -->
    <view class="nav-bar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="nav-content">
        <view class="nav-left" @click="goBack">
          <u-icon name="arrow-left" size="40" color="#fff" />
        </view>
        <text class="nav-title">我的分会</text>
        <view class="nav-right">
          <view class="nav-icon" @click="showMore">
            <text class="nav-icon-dot">•••</text>
          </view>
          <view class="nav-icon" @click="goBack">
            <text class="nav-icon-close">✕</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 标签栏 -->
    <view class="tab-bar">
      <view
        class="tab-item"
        :class="{ active: activeTab === 0 }"
        @click="activeTab = 0"
      >
        <text class="tab-text">我加入的分会</text>
        <view class="tab-underline" v-if="activeTab === 0" />
      </view>
      <view
        class="tab-item"
        :class="{ active: activeTab === 1 }"
        @click="activeTab = 1"
      >
        <text class="tab-text">我管理的分会</text>
        <view class="tab-underline" v-if="activeTab === 1" />
      </view>
    </view>

    <!-- 我加入的分会 -->
    <view class="tab-content" v-if="activeTab === 0">
      <view class="org-list" v-if="joinedList.length">
        <view class="org-card" v-for="(item, idx) in joinedList" :key="idx" @click="viewDetail(item)">
          <image :src="resolveLogo(item.logo)" class="org-logo" mode="aspectFill" />
          <view class="org-info">
            <text class="org-name">{{ item.orgName }}</text>
            <text class="org-meta">{{ item.orgType || '分会' }}<text v-if="item.region"> · {{ item.region }}</text></text>
            <text class="org-members">成员 {{ item.memberCount || 0 }}人</text>
          </view>
          <view class="org-role-tag" v-if="item.memberRole === 'admin' || item.memberRole === 'owner'">
            <text class="role-text">{{ item.memberRole === 'owner' ? '会长' : '管理员' }}</text>
          </view>
          <u-icon name="arrow-right" size="28" color="#CCC" />
        </view>
      </view>
      <view class="empty-state" v-else>
        <u-icon name="grid" size="80" color="#DDD" />
        <text class="empty-text">暂无加入的分会</text>
        <text class="empty-hint">浏览校友组织并申请加入</text>
      </view>
    </view>

    <!-- 我管理的分会 -->
    <view class="tab-content" v-if="activeTab === 1">
      <view class="org-list" v-if="managedList.length">
        <view class="org-card" v-for="(item, idx) in managedList" :key="idx" @click="viewDetail(item)">
          <image :src="resolveLogo(item.logo)" class="org-logo" mode="aspectFill" />
          <view class="org-info">
            <text class="org-name">{{ item.orgName }}</text>
            <text class="org-meta">{{ item.orgType || '分会' }}<text v-if="item.region"> · {{ item.region }}</text></text>
            <text class="org-members">成员 {{ item.memberCount || 0 }}人</text>
          </view>
          <view class="org-role-tag owner-tag">
            <text class="role-text">{{ item.memberRole === 'owner' ? '会长' : '管理员' }}</text>
          </view>
          <u-icon name="arrow-right" size="28" color="#CCC" />
        </view>
      </view>
      <view class="empty-state" v-else>
        <u-icon name="grid" size="80" color="#DDD" />
        <text class="empty-text">暂无管理的分会</text>
        <text class="empty-hint">您可以创建或申请成为分会管理员</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get, BASE_URL } from '@/api/request';
import { useUserStore } from '@/store/user';

const userStore = useUserStore();
const statusBarHeight = ref(20);
const activeTab = ref(0);
const joinedList = ref([]);
const managedList = ref([]);

const SERVER_BASE = BASE_URL.replace(/\/api\/?$/, '');

function resolveLogo(url) {
  if (!url) return '/static/images/default-org.png';
  if (url.startsWith('http')) return url;
  if (url.startsWith('/uploads/')) return SERVER_BASE + url;
  return url;
}

onMounted(async () => {
  const sysInfo = uni.getSystemInfoSync();
  statusBarHeight.value = sysInfo.statusBarHeight || 20;

  await userStore.loginIfNeeded();
  if (userStore.token) {
    loadData();
  }
});

async function loadData() {
  try {
    const data = await get('/wx/social/orgs/my');
    joinedList.value = Array.isArray(data) ? data : [];
  } catch (e) { /* ignore */ }

  try {
    const data = await get('/wx/social/orgs/my/managed');
    managedList.value = Array.isArray(data) ? data : [];
  } catch (e) { /* ignore */ }
}

function viewDetail(item) {
  uni.navigateTo({ url: `/pages/find/org-detail?id=${item.orgId}` });
}

function showMore() {
  uni.showActionSheet({
    itemList: ['刷新数据'],
    success: (res) => {
      if (res.tapIndex === 0) loadData();
    },
  });
}

function goBack() {
  uni.navigateBack({ delta: 1 });
}
</script>

<style lang="scss" scoped>
.page-orgs {
  min-height: 100vh;
  background: #F5F5F5;
}

/* ========== 自定义导航栏 ========== */
.nav-bar {
  background: #1677FF;
  padding-bottom: 12rpx;
}
.nav-content {
  height: 88rpx;
  display: flex;
  align-items: center;
  position: relative;
}
.nav-left {
  width: 88rpx;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.nav-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-size: 34rpx;
  color: #fff;
}
.nav-right {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding-right: 20rpx;
}
.nav-icon {
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.nav-icon-dot {
  color: #fff;
  font-size: 28rpx;
  letter-spacing: 2rpx;
}
.nav-icon-close {
  color: #fff;
  font-size: 32rpx;
}

/* ========== 标签栏 ========== */
.tab-bar {
  background: #fff;
  display: flex;
  border-bottom: 1rpx solid #F0F0F0;
}
.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 28rpx 0 20rpx;
  position: relative;
}
.tab-text {
  font-size: 30rpx;
  color: #999;
}
.tab-item.active .tab-text {
  color: #333;
  font-weight: 500;
}
.tab-underline {
  position: absolute;
  bottom: 0;
  width: 80rpx;
  height: 4rpx;
  background: #1677FF;
  border-radius: 2rpx;
}

/* ========== 内容区 ========== */
.tab-content {
  padding: 24rpx;
  padding-bottom: 60rpx;
}

/* ========== 组织卡片 ========== */
.org-card {
  display: flex;
  align-items: center;
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 16rpx;
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04);
}
.org-logo {
  width: 88rpx;
  height: 88rpx;
  border-radius: 16rpx;
  margin-right: 20rpx;
  flex-shrink: 0;
  background: #F5F5F5;
}
.org-info {
  flex: 1;
  min-width: 0;
}
.org-name {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
  display: block;
}
.org-meta {
  font-size: 24rpx;
  color: #999;
  display: block;
  margin-top: 6rpx;
}
.org-members {
  font-size: 22rpx;
  color: #BBB;
  display: block;
  margin-top: 4rpx;
}
.org-role-tag {
  background: #E6F4FF;
  border-radius: 8rpx;
  padding: 6rpx 14rpx;
  margin-right: 12rpx;
  flex-shrink: 0;
}
.org-role-tag.owner-tag {
  background: #FFF3E0;
}
.role-text {
  font-size: 22rpx;
  color: #1677FF;
}
.owner-tag .role-text {
  color: #FA8C16;
}

/* ========== 空状态 ========== */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 0;
}
.empty-text {
  font-size: 28rpx;
  color: #999;
  margin-top: 24rpx;
}
.empty-hint {
  font-size: 24rpx;
  color: #CCC;
  margin-top: 12rpx;
}
</style>
