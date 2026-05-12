<template>
  <view class="page-together">
    <view class="together-header">
      <text class="header-title">一起捐</text>
      <text class="header-desc">组建团队，汇聚爱心力量</text>
    </view>
    <view class="team-list">
      <view v-for="team in teams" :key="team.id" class="team-card">
        <view class="team-info">
          <text class="team-name">{{ team.teamName }}</text>
          <text class="team-member">{{ team.memberCount || 0 }}人参与</text>
          <view class="team-progress">
            <view class="bar"><view class="fill" :style="{ width: teamPct(team) + '%' }" /></view>
            <text class="pct">{{ teamPct(team) }}%</text>
          </view>
          <view class="team-amounts">
            <text>已筹 ¥{{ team.raisedAmount || 0 }}</text>
            <text>目标 ¥{{ team.targetAmount || 0 }}</text>
          </view>
        </view>
        <button class="btn-join">加入</button>
      </view>
      <view v-if="teams.length === 0 && !loading" class="empty">暂无一期捐团队，来创建第一个吧！</view>
    </view>
    <view class="float-btn" @click="showCreate = true">+</view>
    <!-- 创建一起捐 -->
    <view class="modal-mask" v-if="showCreate" @click="showCreate = false">
      <view class="modal-box" @click.stop>
        <text class="modal-title">创建一起捐团队</text>
        <input class="modal-input" v-model="form.teamName" placeholder="团队名称" />
        <input class="modal-input" v-model="form.targetAmount" type="digit" placeholder="筹款目标金额" />
        <button class="btn-submit" @click="createTeam" :loading="submitting">创建</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get, post } from '@/api/request';

const teams = ref([]);
const loading = ref(false);
const showCreate = ref(false);
const submitting = ref(false);
const form = ref({ teamName: '', targetAmount: '' });

function teamPct(team) {
  if (!team.targetAmount || team.targetAmount === 0) return 0;
  return Math.min(100, Math.round((team.raisedAmount || 0) / team.targetAmount * 100));
}

async function loadTeams() {
  loading.value = true;
  try {
    const pages = getCurrentPages();
    const id = pages[pages.length - 1].options?.projectId;
    if (!id) {
      loading.value = false;
      return;
    }
    const res = await get('/donate/wx/togethers', { projectId: id });
    teams.value = res.records || [];
  } catch (e) {
    console.error('Failed to load teams:', e);
  }
  loading.value = false;
}

async function createTeam() {
  if (!form.value.teamName || !form.value.teamName.trim()) {
    return uni.showToast({ title: '请输入团队名称', icon: 'none' });
  }
  if (!form.value.targetAmount || parseFloat(form.value.targetAmount) <= 0) {
    return uni.showToast({ title: '请输入有效的目标金额', icon: 'none' });
  }
  submitting.value = true;
  try {
    const pages = getCurrentPages();
    const projectId = pages[pages.length - 1].options?.projectId;
    await post('/donate/wx/together', { projectId, teamName: form.value.teamName, targetAmount: form.value.targetAmount });
    uni.showToast({ title: '创建成功', icon: 'success' });
    showCreate.value = false;
    form.value.teamName = '';
    form.value.targetAmount = '';
    loadTeams();
  } catch (e) {
    uni.showToast({ title: '创建失败，请重试', icon: 'none' });
  }
  submitting.value = false;
}

onMounted(loadTeams);
</script>

<style lang="scss" scoped>
.page-together { min-height: 100vh; background: #f5f5f5; }
.together-header { background: linear-gradient(135deg, #e74c3c, #c0392b); padding: 40rpx; color: #fff; text-align: center; }
.header-title { font-size: 34rpx; font-weight: 700; display: block; }
.header-desc { font-size: 26rpx; opacity: 0.85; display: block; margin-top: 8rpx; }
.team-list { padding: 20rpx 30rpx; }
.team-card {
  background: #fff; border-radius: 16rpx; padding: 24rpx; margin-bottom: 16rpx; display: flex; align-items: center;
  .team-info { flex: 1; }
  .team-name { font-size: 30rpx; font-weight: 600; display: block; }
  .team-member { font-size: 24rpx; color: #999; display: block; margin-top: 4rpx; }
  .team-progress { display: flex; align-items: center; margin-top: 12rpx; }
  .bar { flex: 1; height: 8rpx; background: #f0f0f0; border-radius: 4rpx; overflow: hidden; }
  .fill { height: 100%; background: #e74c3c; border-radius: 4rpx; }
  .pct { font-size: 22rpx; color: #e74c3c; margin-left: 10rpx; width: 50rpx; }
  .team-amounts { display: flex; justify-content: space-between; font-size: 24rpx; color: #999; margin-top: 6rpx; }
  .btn-join { background: linear-gradient(90deg, #e74c3c, #c0392b); color: #fff; border-radius: 24rpx; font-size: 24rpx; padding: 10rpx 28rpx; height: auto; min-width: 100rpx; border: none; }
}
.float-btn {
  position: fixed; right: 40rpx; bottom: 120rpx; width: 100rpx; height: 100rpx;
  border-radius: 50rpx; background: linear-gradient(135deg, #e74c3c, #c0392b);
  color: #fff; font-size: 48rpx; display: flex; align-items: center; justify-content: center;
  box-shadow: 0 8rpx 24rpx rgba(231,76,60,0.4);
}
.modal-mask {
  position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 999; display: flex; align-items: center; justify-content: center;
  .modal-box { width: 600rpx; background: #fff; border-radius: 16rpx; padding: 40rpx; }
  .modal-title { font-size: 32rpx; font-weight: 600; display: block; margin-bottom: 24rpx; }
  .modal-input { height: 80rpx; background: #f5f5f5; border-radius: 12rpx; padding: 0 20rpx; margin-bottom: 16rpx; font-size: 28rpx; }
  .btn-submit { width: 100%; height: 80rpx; line-height: 80rpx; background: #e74c3c; color: #fff; border-radius: 40rpx; border: none; font-size: 28rpx; }
}
.empty { text-align: center; padding: 80rpx; color: #999; font-size: 28rpx; }
</style>
