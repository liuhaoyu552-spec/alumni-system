<template>
  <view class="page-donate">
    <!-- 头部标语 -->
    <view class="donate-hero">
      <view class="hero-icon">
        <u-icon name="heart-fill" size="56" color="#FFFFFF" />
      </view>
      <text class="hero-title">涓涓细流，汇聚成海</text>
      <text class="hero-desc">您的每一份爱心，都是母校发展的动力</text>
    </view>

    <!-- 捐赠项目列表 -->
    <view class="project-list">
      <view v-for="proj in list" :key="proj.id" class="project-card" @click="goProject(proj.id)">
        <image :src="proj.posterUrl || '/static/images/default-banner.png'"
          class="project-img" mode="aspectFill" />
        <view class="project-info">
          <text class="project-name">{{ proj.projectName }}</text>
          <text class="project-desc ellipsis-2" v-if="proj.description">{{ proj.description }}</text>

          <view class="project-progress">
            <view class="progress-bar">
              <view class="progress-fill" :style="{ width: progressPct(proj) + '%' }" />
            </view>
            <text class="progress-pct">{{ progressPct(proj) }}%</text>
          </view>

          <view class="project-amounts">
            <text class="raised">已筹 ¥{{ formatAmount(proj.raisedAmount || 0) }}</text>
            <text class="target">目标 ¥{{ formatAmount(proj.targetAmount || 0) }}</text>
          </view>

          <view class="project-footer">
            <text class="donate-count">
              <u-icon name="account" size="22" color="#999999" />
              {{ proj.donateCount || 0 }} 人已捐赠
            </text>
            <view class="btn-donate">立即捐赠</view>
          </view>
        </view>
      </view>

      <zhxy-empty-state v-if="!list.length && !loading" description="暂无捐赠项目" />
      <zhxy-loading v-if="loading" type="skeleton" :count="2" />
    </view>

    <!-- 捐赠光荣榜 -->
    <view class="rank-section">
      <view class="rank-header">
        <view class="rank-bar" />
        <text class="rank-title">捐赠光荣榜</text>
      </view>
      <view class="rank-tabs">
        <view class="rank-tab" :class="{ active: rankTab === 'latest' }" @click="rankTab = 'latest'">最新捐赠</view>
        <view class="rank-tab" :class="{ active: rankTab === 'top' }" @click="rankTab = 'top'">捐赠排行</view>
      </view>
      <view v-if="rankList.length" class="rank-list">
        <view v-for="(item, idx) in rankList" :key="idx" class="rank-item">
          <view class="rank-num" :class="{ top3: idx < 3 }">{{ idx + 1 }}</view>
          <view class="rank-info">
            <text class="rank-name">{{ item.donorName }}</text>
            <text class="rank-time" v-if="item.payTime">{{ item.payTime }}</text>
            <text class="rank-count" v-if="item.donateCount">共 {{ item.donateCount }} 次捐赠</text>
          </view>
          <view class="rank-amount">
            <text class="amount-value">¥{{ formatAmount(item.amount || item.totalAmount) }}</text>
          </view>
        </view>
      </view>
      <zhxy-empty-state v-if="!rankList.length" description="暂无捐赠记录" />
    </view>

    <view class="safe-bottom" />
  </view>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { get } from '@/api/request';
import ZhxyEmptyState from '@/components/zhxy-empty-state.vue';
import ZhxyLoading from '@/components/zhxy-loading.vue';

const list = ref([]);
const loading = ref(false);
const rankTab = ref('latest');
const rankList = ref([]);

function progressPct(proj) {
  if (!proj.targetAmount || proj.targetAmount === 0) return 0;
  return Math.min(100, Math.round((proj.raisedAmount || 0) / proj.targetAmount * 100));
}

function formatAmount(v) {
  return Number(v).toLocaleString();
}

function goProject(id) {
  uni.navigateTo({ url: `/pages/donate/project?id=${id}` });
}

async function loadData() {
  loading.value = true;
  try {
    const res = await get('/donate/wx/projects');
    list.value = res.records || [];
  } catch (e) { /* ignore */ }
  loading.value = false;
}

async function loadHonorRoll() {
  try {
    const res = await get('/donate/wx/honor-roll', { type: rankTab.value });
    rankList.value = res || [];
  } catch (e) { /* ignore */ }
}

watch(rankTab, loadHonorRoll);

onMounted(() => { loadData(); loadHonorRoll(); });
</script>

<style lang="scss" scoped>
.page-donate { min-height: 100vh; background: #F5F7FA; }

.donate-hero {
  background: linear-gradient(160deg, #D4380D 0%, #E74C3C 40%, #FF6B6B 100%);
  padding: 56rpx 40rpx 48rpx; color: #FFFFFF; text-align: center;
  .hero-icon {
    width: 100rpx; height: 100rpx; border-radius: 50%;
    background: rgba(255,255,255,0.18); display: flex; align-items: center; justify-content: center;
    margin: 0 auto 24rpx;
  }
  .hero-title { font-size: 38rpx; font-weight: 700; display: block; letter-spacing: 4rpx; }
  .hero-desc { font-size: 26rpx; opacity: 0.85; display: block; margin-top: 10rpx; }
}

.project-list { padding: 24rpx; }
.project-card {
  background: #FFFFFF; border-radius: 16rpx; overflow: hidden;
  margin-bottom: 24rpx; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.06);
}
.project-img { width: 100%; height: 320rpx; }
.project-info { padding: 20rpx 24rpx 24rpx; }
.project-name { font-size: 32rpx; font-weight: 600; color: #1A1A1A; display: block; }
.project-desc { font-size: 26rpx; color: #999999; margin-top: 10rpx; line-height: 1.5; }

.project-progress { display: flex; align-items: center; gap: 16rpx; margin: 20rpx 0; }
.progress-bar { flex: 1; height: 12rpx; background: #F0F0F0; border-radius: 6rpx; overflow: hidden; }
.progress-fill { height: 100%; background: linear-gradient(90deg, #E74C3C, #F5222D); border-radius: 6rpx; transition: width 0.5s; }
.progress-pct { font-size: 26rpx; color: #E74C3C; font-weight: 600; }

.project-amounts { display: flex; justify-content: space-between; margin-bottom: 20rpx; }
.raised { font-size: 28rpx; color: #E74C3C; font-weight: 600; }
.target { font-size: 26rpx; color: #999999; }

.project-footer { display: flex; justify-content: space-between; align-items: center; }
.donate-count { font-size: 24rpx; color: #999999; display: flex; align-items: center; gap: 6rpx; }
.btn-donate {
  background: linear-gradient(135deg, #E74C3C, #C0392B);
  color: #FFFFFF; font-size: 26rpx; padding: 12rpx 28rpx;
  border-radius: 40rpx;
}

/* 光荣榜 */
.rank-section { margin: 0 24rpx 24rpx; background: #FFFFFF; border-radius: 16rpx; padding: 24rpx; }
.rank-header { display: flex; align-items: center; gap: 12rpx; margin-bottom: 20rpx; }
.rank-bar { width: 6rpx; height: 28rpx; background: linear-gradient(180deg, #E74C3C, #F5222D); border-radius: 3rpx; }
.rank-title { font-size: 30rpx; font-weight: 600; color: #1A1A1A; }
.rank-tabs { display: flex; gap: 24rpx; }
.rank-tab {
  font-size: 26rpx; color: #666666; padding: 8rpx 0;
  &.active { color: #E74C3C; font-weight: 600; border-bottom: 4rpx solid #E74C3C; }
}
.rank-list { margin-top: 16rpx; }
.rank-item { display: flex; align-items: center; padding: 16rpx 0; border-bottom: 1rpx solid #F5F5F5; }
.rank-item:last-child { border-bottom: none; }
.rank-num {
  width: 48rpx; height: 48rpx; border-radius: 50%; background: #F0F0F0;
  display: flex; align-items: center; justify-content: center;
  font-size: 24rpx; color: #999999; font-weight: 600; flex-shrink: 0; margin-right: 16rpx;
  &.top3 { background: linear-gradient(135deg, #E74C3C, #F5222D); color: #FFFFFF; }
}
.rank-info { flex: 1; min-width: 0; }
.rank-name { font-size: 28rpx; font-weight: 500; color: #333333; display: block; }
.rank-time { font-size: 22rpx; color: #999999; display: block; margin-top: 2rpx; }
.rank-count { font-size: 22rpx; color: #1677FF; display: block; }
.rank-amount { flex-shrink: 0; }
.amount-value { font-size: 28rpx; font-weight: 600; color: #E74C3C; }

.safe-bottom { height: 40rpx; }
</style>
