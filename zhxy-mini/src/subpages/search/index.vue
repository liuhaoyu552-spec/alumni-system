<template>
  <view class="page-search">
    <view class="search-bar">
      <input class="search-input" v-model="keyword" placeholder="搜索校友、组织、活动..." @confirm="doSearch" focus />
      <text class="search-btn" @click="doSearch">搜索</text>
    </view>

    <view class="search-tabs">
      <view v-for="(tab, idx) in tabs" :key="idx" class="search-tab" :class="{ active: activeTab === idx }" @click="switchTab(idx)">
        {{ tab }}
      </view>
    </view>

    <scroll-view scroll-y class="result-list" @scrolltolower="loadMore">
      <!-- 校友 -->
      <view v-if="activeTab === 0" v-for="user in alumniList" :key="user.id" class="result-card">
        <image :src="user.avatar || '/static/images/default-avatar.png'" class="result-avatar" mode="aspectFill" />
        <view class="result-info">
          <text class="result-name">{{ user.realName || '未认证' }}</text>
          <text class="result-detail" v-if="user.company">{{ user.company }}{{ user.position ? ' · ' + user.position : '' }}</text>
          <text class="result-detail" v-if="user.currentCity">{{ user.currentCity }}</text>
        </view>
        <u-icon name="arrow-right" size="24" color="#CCCCCC" />
      </view>

      <!-- 组织 -->
      <view v-if="activeTab === 1" v-for="org in orgList" :key="org.id" class="result-card" @click="viewOrg(org.id)">
        <image :src="org.logo || '/static/images/default-org.png'" class="result-avatar" mode="aspectFill" />
        <view class="result-info">
          <text class="result-name">{{ org.orgName }}</text>
          <text class="result-detail" v-if="org.region">{{ org.region }} · {{ org.memberCount || 0 }}人</text>
        </view>
        <u-icon name="arrow-right" size="24" color="#CCCCCC" />
      </view>

      <!-- 活动 -->
      <view v-if="activeTab === 2" v-for="act in activityList" :key="act.id" class="result-card" @click="viewActivity(act.id)">
        <image :src="act.cover || '/static/images/default-activity.png'" class="result-avatar" mode="aspectFill" />
        <view class="result-info">
          <text class="result-name">{{ act.title }}</text>
          <text class="result-detail">{{ act.startTime }}</text>
        </view>
        <u-icon name="arrow-right" size="24" color="#CCCCCC" />
      </view>

      <view v-if="!loading && !hasResults" class="empty">未找到相关内容</view>
      <view v-if="loading" class="loading">搜索中...</view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { get } from '@/api/request';

const keyword = ref('');
const activeTab = ref(0);
const tabs = ['校友', '组织', '活动'];
const alumniList = ref([]);
const orgList = ref([]);
const activityList = ref([]);
const loading = ref(false);
const page = ref(1);
const noMore = ref(false);

const hasResults = ref(false);

function switchTab(idx) {
  activeTab.value = idx;
  page.value = 1;
  doSearch();
}

async function doSearch() {
  if (!keyword.value.trim()) return;
  loading.value = true;
  page.value = 1;
  noMore.value = false;
  try {
    if (activeTab.value === 0) {
      const res = await get('/wx/social/alumni/search', { keyword: keyword.value, page: 1, size: 20 });
      alumniList.value = res.records || [];
      orgList.value = []; activityList.value = [];
    } else if (activeTab.value === 1) {
      const res = await get('/wx/social/orgs', { page: 1, size: 20, keyword: keyword.value });
      orgList.value = res.records || [];
      alumniList.value = []; activityList.value = [];
    } else {
      const res = await get('/wx/social/activities', { page: 1, size: 20, keyword: keyword.value });
      activityList.value = res.records || [];
      alumniList.value = []; orgList.value = [];
    }
    hasResults.value = alumniList.value.length > 0 || orgList.value.length > 0 || activityList.value.length > 0;
  } catch (e) { /* ignore */ }
  loading.value = false;
}

async function loadMore() {
  if (loading.value || noMore.value || !keyword.value.trim()) return;
  loading.value = true;
  try {
    const nextPage = page.value + 1;
    if (activeTab.value === 0) {
      const res = await get('/wx/social/alumni/search', { keyword: keyword.value, page: nextPage, size: 20 });
      const records = res.records || [];
      alumniList.value = [...alumniList.value, ...records];
      if (records.length >= 20) page.value = nextPage; else noMore.value = true;
    } else if (activeTab.value === 1) {
      const res = await get('/wx/social/orgs', { page: nextPage, size: 20, keyword: keyword.value });
      const records = res.records || [];
      orgList.value = [...orgList.value, ...records];
      if (records.length >= 20) page.value = nextPage; else noMore.value = true;
    } else {
      const res = await get('/wx/social/activities', { page: nextPage, size: 20, keyword: keyword.value });
      const records = res.records || [];
      activityList.value = [...activityList.value, ...records];
      if (records.length >= 20) page.value = nextPage; else noMore.value = true;
    }
    hasResults.value = alumniList.value.length > 0 || orgList.value.length > 0 || activityList.value.length > 0;
  } catch (e) { /* ignore */ }
  loading.value = false;
}

function viewOrg(id) { uni.navigateTo({ url: `/pages/find/org-detail?id=${id}` }); }
function viewActivity(id) { uni.navigateTo({ url: `/subpages/activity/detail?id=${id}` }); }
</script>

<style lang="scss" scoped>
.page-search { min-height: 100vh; background: #F5F7FA; }
.search-bar {
  display: flex; align-items: center; padding: 16rpx 24rpx; background: #fff;
  .search-input { flex: 1; height: 72rpx; background: #F5F7FA; border-radius: 36rpx; padding: 0 28rpx; font-size: 28rpx; }
  .search-btn { color: #1677FF; font-size: 28rpx; margin-left: 16rpx; font-weight: 500; }
}
.search-tabs { display: flex; background: #fff; padding: 0 24rpx 16rpx; gap: 32rpx; }
.search-tab { font-size: 28rpx; color: #666; padding-bottom: 8rpx; }
.search-tab.active { color: #1677FF; font-weight: 600; border-bottom: 4rpx solid #1677FF; }
.result-list { padding: 16rpx 24rpx; }
.result-card { display: flex; align-items: center; background: #fff; border-radius: 16rpx; padding: 24rpx; margin-bottom: 12rpx; }
.result-avatar { width: 80rpx; height: 80rpx; border-radius: 40rpx; margin-right: 20rpx; flex-shrink: 0; }
.result-info { flex: 1; min-width: 0; }
.result-name { font-size: 30rpx; font-weight: 500; color: #1A1A1A; display: block; }
.result-detail { font-size: 24rpx; color: #999; display: block; margin-top: 4rpx; }
.empty, .loading { text-align: center; padding: 80rpx; color: #999; font-size: 28rpx; }
</style>
