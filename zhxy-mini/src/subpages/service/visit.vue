<template>
  <view class="page-visit">
    <view class="hero">
      <u-icon name="home" size="56" color="rgba(255,255,255,0.8)" />
      <text class="hero-title">返校预约</text>
      <text class="hero-desc">预约返校参观，重温校园时光</text>
    </view>
    <view class="form-section">
      <text class="section-label">预约类型</text>
      <view class="type-row">
        <view class="type-item" :class="{ active: form.visitType === 'personal' }" @click="form.visitType = 'personal'">个人返校</view>
        <view class="type-item" :class="{ active: form.visitType === 'group' }" @click="form.visitType = 'group'">团体返校</view>
      </view>
      <text class="section-label">预约日期</text>
      <picker mode="date" :value="form.visitDate" :start="today" @change="e => form.visitDate = e.detail.value">
        <view class="picker-box">{{ form.visitDate || '请选择日期' }}</view>
      </picker>
      <text class="section-label">到访人数</text>
      <input class="form-input" v-model.number="form.visitorCount" type="number" placeholder="请输入人数" />
      <text class="section-label">来访目的</text>
      <textarea class="form-textarea" v-model="form.visitPurpose" placeholder="请简要说明来访目的" />
      <button class="btn-submit" @click="submit" :loading="submitting">提交预约</button>
    </view>
    <!-- 历史预约 -->
    <view class="history-section">
      <text class="section-label">我的预约</text>
      <view v-for="v in visits" :key="v.id" class="visit-item">
        <view class="visit-header">
          <text :class="'status-' + v.status">{{ statusMap[v.status] || '待审核' }}</text>
          <text>{{ v.visitDate }}</text>
        </view>
        <text>{{ v.visitType === 'personal' ? '个人' : '团体' }} · {{ v.visitorCount }}人</text>
        <text v-if="v.visitPurpose">目的：{{ v.visitPurpose }}</text>
      </view>
      <view v-if="visits.length === 0" class="empty">暂无预约记录</view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get, post } from '@/api/request';

const today = new Date().toISOString().split('T')[0];
const form = ref({ visitType: 'personal', visitDate: '', visitorCount: 1, visitPurpose: '' });
const visits = ref([]);
const submitting = ref(false);
const statusMap = { 0: '待审核', 1: '已通过', 2: '已拒绝' };

async function loadVisits() {
  try { visits.value = await get('/wx/service/visit/my') || []; } catch (e) { /* ignore */ }
}

async function submit() {
  if (!form.value.visitDate) return uni.showToast({ title: '请选择日期', icon: 'none' });
  const count = parseInt(form.value.visitorCount) || 0;
  if (count <= 0) return uni.showToast({ title: '请输入有效的到访人数', icon: 'none' });
  form.value.visitorCount = count;
  submitting.value = true;
  try {
    await post('/wx/service/visit', form.value);
    uni.showToast({ title: '预约已提交', icon: 'success' });
    loadVisits();
  } catch (e) { /* ignore */ }
  submitting.value = false;
}

onMounted(loadVisits);
</script>

<style lang="scss" scoped>
.page-visit { min-height: 100vh; background: #f5f5f5; }
.hero { background: linear-gradient(135deg, #4080FF, #1677FF); padding: 50rpx 40rpx; text-align: center; color: #fff; }
.hero-title { font-size: 34rpx; font-weight: 700; display: block; margin-top: 12rpx; }
.hero-desc { font-size: 26rpx; opacity: 0.85; display: block; margin-top: 6rpx; }
.form-section, .history-section { background: #fff; margin: 24rpx 30rpx; border-radius: 16rpx; padding: 24rpx; }
.section-label { font-size: 28rpx; font-weight: 600; display: block; margin: 16rpx 0 10rpx; }
.type-row { display: flex; gap: 16rpx; }
.type-item {
  padding: 16rpx 32rpx; border: 2rpx solid #e0e0e0; border-radius: 10rpx; font-size: 26rpx; color: #333;
  &.active { border-color: #1677FF; color: #1677FF; background: rgba(22,119,255,0.05); }
}
.picker-box { height: 80rpx; background: #f5f5f5; border-radius: 10rpx; padding: 0 20rpx; display: flex; align-items: center; font-size: 28rpx; color: #333; }
.form-input { height: 80rpx; background: #f5f5f5; border-radius: 10rpx; padding: 0 20rpx; font-size: 28rpx; }
.form-textarea { width: 100%; height: 140rpx; background: #f5f5f5; border-radius: 10rpx; padding: 20rpx; font-size: 28rpx; box-sizing: border-box; }
.btn-submit { width: 100%; height: 88rpx; line-height: 88rpx; background: #1677FF; color: #fff; border-radius: 44rpx; font-size: 30rpx; border: none; margin-top: 24rpx; }
.visit-item { padding: 16rpx 0; border-bottom: 1rpx solid #f0f0f0; }
.visit-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6rpx; font-size: 26rpx; }
.status-0 { color: #FFA500; }
.status-1 { color: #52C41A; }
.status-2 { color: #FF4D4F; }
.empty { text-align: center; padding: 30rpx; color: #999; font-size: 26rpx; }
</style>
