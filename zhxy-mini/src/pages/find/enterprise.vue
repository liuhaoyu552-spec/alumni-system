<template>
  <view class="page-enterprise">
    <view class="filters">
      <picker mode="selector" :range="industryOptions" @change="onIndustryChange">
        <view class="filter-tag" :class="{ active: industry }">{{ industry || '全部行业' }}</view>
      </picker>
    </view>
    <scroll-view scroll-y class="ent-list" @scrolltolower="loadMore">
      <view v-for="ent in list" :key="ent.id" class="ent-card">
        <view class="ent-header">
          <image :src="ent.logo || '/static/images/default-org.png'" class="ent-logo" mode="aspectFill" />
          <view class="ent-info">
            <text class="ent-name">{{ ent.enterpriseName }}</text>
            <text class="ent-industry">{{ ent.industry }} · {{ ent.scale || '' }}</text>
            <text class="ent-address" v-if="ent.address">{{ ent.address }}</text>
          </view>
        </view>
        <text class="ent-desc" v-if="ent.description">{{ ent.description }}</text>
      </view>
      <view v-if="list.length === 0 && !loading" class="empty">暂无企业数据</view>
      <view v-if="loading" class="loading">加载中...</view>
    </scroll-view>
    <view class="float-btn" @click="showApply = true">+</view>
    <!-- 申请入驻弹窗 -->
    <view class="modal-mask" v-if="showApply" @click="showApply = false">
      <view class="modal-box" @click.stop>
        <text class="modal-title">申请入驻校友企业</text>
        <input class="modal-input" v-model="form.enterpriseName" placeholder="企业名称" />
        <input class="modal-input" v-model="form.industry" placeholder="所属行业" />
        <input class="modal-input" v-model="form.scale" placeholder="企业规模" />
        <input class="modal-input" v-model="form.address" placeholder="企业地址" />
        <input class="modal-input" v-model="form.contactName" placeholder="联系人" />
        <input class="modal-input" v-model="form.contactPhone" placeholder="联系电话" />
        <textarea class="modal-textarea" v-model="form.description" placeholder="企业介绍" />
        <button class="btn-submit" @click="applyEnterprise" :loading="submitting">提交申请</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get, post } from '@/api/request';

const industry = ref('');
const page = ref(1);
const list = ref([]);
const loading = ref(false);
const noMore = ref(false);
const showApply = ref(false);
const submitting = ref(false);
const form = ref({ enterpriseName: '', industry: '', scale: '', address: '', contactName: '', contactPhone: '', description: '' });
const industryOptions = ['IT/互联网', '金融', '教育', '制造业', '房地产', '医疗', '文化传媒', '其他'];

async function loadData() {
  if (loading.value || noMore.value) return;
  loading.value = true;
  try {
    const res = await get('/wx/social/enterprises', { page: page.value, size: 20, industry: industry.value });
    const records = res.records || [];
    list.value = page.value === 1 ? records : [...list.value, ...records];
    if (records.length >= 20) {
      page.value++;
    } else {
      noMore.value = true;
    }
  } catch (e) { /* ignore */ }
  loading.value = false;
}

function onIndustryChange(e) { industry.value = industryOptions[e.detail.value]; page.value = 1; list.value = []; noMore.value = false; loadData(); }
function loadMore() { loadData(); }

async function applyEnterprise() {
  if (!form.value.enterpriseName || !form.value.enterpriseName.trim()) {
    return uni.showToast({ title: '请输入企业名称', icon: 'none' });
  }
  if (!form.value.industry || !form.value.industry.trim()) {
    return uni.showToast({ title: '请输入所属行业', icon: 'none' });
  }
  if (!form.value.contactName || !form.value.contactName.trim()) {
    return uni.showToast({ title: '请输入联系人', icon: 'none' });
  }
  if (!form.value.contactPhone || !/^1[3-9]\d{9}$/.test(form.value.contactPhone.trim())) {
    return uni.showToast({ title: '请输入有效的联系电话', icon: 'none' });
  }
  submitting.value = true;
  try {
    await post('/wx/social/enterprises', form.value);
    uni.showToast({ title: '申请已提交', icon: 'success' });
    showApply.value = false;
  } catch (e) {
    uni.showToast({ title: '提交失败，请重试', icon: 'none' });
  }
  submitting.value = false;
}

onMounted(loadData);
</script>

<style lang="scss" scoped>
.page-enterprise { min-height: 100vh; background: #f5f5f5; }
.filters { display: flex; padding: 16rpx 30rpx; background: #fff; gap: 16rpx; }
.filter-tag {
  padding: 8rpx 24rpx; border-radius: 24rpx; font-size: 24rpx; color: #666; background: #f0f0f0;
  &.active { color: #fff; background: #1677FF; }
}
.ent-list { padding: 20rpx 30rpx; height: calc(100vh - 100rpx); }
.ent-card {
  background: #fff; border-radius: 16rpx; padding: 24rpx; margin-bottom: 16rpx;
  .ent-header { display: flex; align-items: flex-start; margin-bottom: 12rpx; }
  .ent-logo { width: 80rpx; height: 80rpx; border-radius: 12rpx; margin-right: 20rpx; }
  .ent-info { flex: 1; }
  .ent-name { font-size: 30rpx; font-weight: 600; display: block; }
  .ent-industry { font-size: 24rpx; color: #666; display: block; margin-top: 4rpx; }
  .ent-address { font-size: 22rpx; color: #999; display: block; margin-top: 2rpx; }
  .ent-desc { font-size: 26rpx; color: #666; line-height: 1.5; }
}
.float-btn {
  position: fixed; right: 40rpx; bottom: 120rpx; width: 100rpx; height: 100rpx;
  border-radius: 50rpx; background: linear-gradient(135deg, #1677FF, #52C41A);
  color: #fff; font-size: 48rpx; display: flex; align-items: center; justify-content: center;
  box-shadow: 0 8rpx 24rpx rgba(22,119,255,0.4);
}
.modal-mask {
  position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 999;
  .modal-box { width: 620rpx; background: #fff; border-radius: 20rpx; padding: 40rpx; max-height: 80vh; overflow-y: auto; }
  .modal-title { font-size: 34rpx; font-weight: 600; display: block; margin-bottom: 24rpx; }
  .modal-input { height: 80rpx; background: #f5f5f5; border-radius: 12rpx; padding: 0 20rpx; margin-bottom: 16rpx; font-size: 28rpx; }
  .modal-textarea { width: 100%; height: 160rpx; background: #f5f5f5; border-radius: 12rpx; padding: 20rpx; margin-bottom: 16rpx; font-size: 28rpx; box-sizing: border-box; }
  .btn-submit { width: 100%; height: 80rpx; line-height: 80rpx; background: #1677FF; color: #fff; border-radius: 40rpx; font-size: 30rpx; border: none; margin-top: 20rpx; }
}
.empty, .loading { text-align: center; padding: 60rpx; color: #999; font-size: 28rpx; }
</style>
