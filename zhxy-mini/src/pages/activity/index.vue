<template>
  <view class="page-activity">
    <!-- Tab 导航 -->
    <view class="tab-bar">
      <view v-for="(tab, idx) in tabs" :key="idx"
        class="tab-item" :class="{ active: activeTab === idx }"
        @click="switchTab(idx)">
        <text>{{ tab.label }}</text>
        <view v-if="activeTab === idx" class="tab-indicator" />
      </view>
    </view>

    <!-- 活动列表 -->
    <scroll-view scroll-y class="activity-list" @scrolltolower="loadMore">
      <view v-for="(item, idx) in activities" :key="idx"
        class="activity-card" @click="viewDetail(item)">
        <image :src="item.cover || item.posterUrl || '/static/images/default-activity.png'"
          class="activity-cover" mode="aspectFill" />
        <view class="activity-body">
          <text class="activity-title ellipsis-2">{{ item.title }}</text>
          <view class="activity-meta">
            <view class="meta-row">
              <u-icon name="clock" size="22" color="#999999" />
              <text>{{ item.startTime }}</text>
            </view>
            <view class="meta-row">
              <u-icon name="map" size="22" color="#999999" />
              <text class="ellipsis">{{ item.address }}</text>
            </view>
          </view>
          <view class="activity-footer">
            <view class="participants">
              <u-icon name="account" size="22" color="#999999" />
              <text>{{ item.currentParticipants || 0 }}/{{ item.maxParticipants || '不限' }}人</text>
            </view>
            <view class="status-badge" :class="statusClass(item.status)">
              {{ statusText(item.status) }}
            </view>
          </view>
        </view>
      </view>

      <zhxy-empty-state v-if="!loading && !activities.length" description="暂无活动" />
      <zhxy-loading v-if="loading" type="skeleton" :count="3" />
      <view v-if="!loading && activities.length && noMore" class="no-more">— 没有更多了 —</view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get } from '@/api/request';
import ZhxyEmptyState from '@/components/zhxy-empty-state.vue';
import ZhxyLoading from '@/components/zhxy-loading.vue';

const activeTab = ref(0);
const tabs = [
  { label: '全部', status: null },
  { label: '进行中', status: 1 },
  { label: '即将开始', status: 0 },
  { label: '已结束', status: 2 },
];
const activities = ref([]);
const loading = ref(false);
const page = ref(1);
const noMore = ref(false);

onMounted(() => fetchData());

async function fetchData() {
  loading.value = true;
  try {
    const tab = tabs[activeTab.value];
    const params = { page: page.value, size: 20 };
    if (tab.status !== null) params.status = tab.status;
    const res = await get('/wx/social/activities', params);
    if (res) {
      const records = res.records || [];
      activities.value = page.value === 1 ? records : [...activities.value, ...records];
      noMore.value = records.length < 20;
    }
  } catch (e) { /* ignore */ }
  loading.value = false;
}

function switchTab(idx) {
  activeTab.value = idx;
  page.value = 1;
  noMore.value = false;
  fetchData();
}

function loadMore() {
  if (loading.value || noMore.value) return;
  page.value++;
  fetchData();
}

function viewDetail(item) {
  uni.navigateTo({ url: `/subpages/activity/detail?id=${item.id}` });
}

function statusClass(s) {
  if (s === 1) return 'ongoing';
  if (s === 0) return 'upcoming';
  return 'ended';
}
function statusText(s) {
  if (s === 1) return '进行中';
  if (s === 0) return '即将开始';
  return '已结束';
}
</script>

<style lang="scss" scoped>
.page-activity { min-height: 100vh; background: #F5F7FA; }

/* Tab导航 */
.tab-bar {
  display: flex; background: #FFFFFF; padding: 0 24rpx;
  position: sticky; top: 0; z-index: 10;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04);
}
.tab-item {
  flex: 1; text-align: center; padding: 24rpx 0; position: relative;
  font-size: 28rpx; color: #666666; transition: color 0.2s;
  &.active { color: #1677FF; font-weight: 600; }
}
.tab-indicator {
  position: absolute; bottom: 0; left: 50%; transform: translateX(-50%);
  width: 40rpx; height: 6rpx; background: #1677FF; border-radius: 3rpx;
}

/* 活动列表 */
.activity-list { padding: 24rpx; height: calc(100vh - 100rpx); }
.no-more { text-align: center; padding: 24rpx; color: #CCCCCC; font-size: 24rpx; }
.activity-card {
  display: flex; background: #FFFFFF; border-radius: 16rpx; overflow: hidden;
  margin-bottom: 20rpx; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.06);
}
.activity-cover { width: 220rpx; height: 190rpx; flex-shrink: 0; }
.activity-body { flex: 1; padding: 16rpx 20rpx; min-width: 0; display: flex; flex-direction: column; }
.activity-title { font-size: 28rpx; font-weight: 500; color: #333333; line-height: 1.4; margin-bottom: 10rpx; }
.activity-meta { flex: 1; }
.meta-row { display: flex; align-items: center; gap: 6rpx; margin-bottom: 4rpx; font-size: 24rpx; color: #999999; }
.activity-footer { display: flex; justify-content: space-between; align-items: center; }
.participants { display: flex; align-items: center; gap: 4rpx; font-size: 24rpx; color: #999999; }
.status-badge { font-size: 22rpx; padding: 4rpx 16rpx; border-radius: 8rpx; }
.ongoing { color: #52C41A; background: #F0FFF4; }
.upcoming { color: #FA8C16; background: #FFF3E0; }
.ended { color: #999999; background: #F5F5F5; }
</style>
