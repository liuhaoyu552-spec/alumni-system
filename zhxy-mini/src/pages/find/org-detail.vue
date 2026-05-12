<template>
  <view class="page-org-detail" v-if="org">
    <image :src="org.logo || '/static/images/default-org.png'" class="org-logo" mode="aspectFill" />
    <text class="org-name">{{ org.orgName }}</text>
    <text class="org-type">{{ org.orgType }} · {{ org.region }}</text>
    <text class="org-desc" v-if="org.description">{{ org.description }}</text>

    <view class="info-row">
      <view class="info-item"><text class="info-num">{{ org.memberCount || 0 }}</text><text class="info-label">成员</text></view>
      <view class="info-item"><text class="info-num">{{ org.activityCount || 0 }}</text><text class="info-label">活动</text></view>
      <view class="info-item"><text class="info-num">{{ org.articleCount || 0 }}</text><text class="info-label">资讯</text></view>
    </view>

    <view class="section">
      <view class="section-title">组织成员</view>
      <view v-for="m in members" :key="m.id" class="member-item">
        <image :src="m.avatar || '/static/images/default-avatar.png'" class="member-avatar" mode="aspectFill" />
        <text class="member-name">{{ m.realName || '校友' }}</text>
        <text class="member-role">{{ m.role || '成员' }}</text>
      </view>
      <view v-if="!members.length" class="empty">暂无成员</view>
    </view>

    <button class="btn-join" @click="joinOrg" :loading="joining">申请加入</button>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get, post } from '@/api/request';

const id = ref('');
const org = ref(null);
const members = ref([]);
const joining = ref(false);

onMounted(() => {
  const pages = getCurrentPages();
  const page = pages[pages.length - 1];
  id.value = page.$page?.options?.id || page.options?.id;
  if (id.value) loadDetail();
});

async function loadDetail() {
  try {
    const res = await get(`/wx/social/orgs/${id.value}`);
    org.value = res.org;
    members.value = res.members || [];
  } catch (e) { /* ignore */ }
}

async function joinOrg() {
  joining.value = true;
  try {
    await post(`/wx/social/orgs/${id.value}/join`, { reason: '希望加入该组织' });
    uni.showToast({ title: '申请已提交', icon: 'success' });
  } catch (e) { /* ignore */ }
  joining.value = false;
}
</script>

<style lang="scss" scoped>
.page-org-detail { min-height: 100vh; background: #F5F7FA; padding: 40rpx 30rpx; text-align: center; }
.org-logo { width: 160rpx; height: 160rpx; border-radius: 24rpx; margin-bottom: 24rpx; }
.org-name { font-size: 36rpx; font-weight: 700; color: #1A1A1A; display: block; }
.org-type { font-size: 26rpx; color: #999; display: block; margin-top: 8rpx; }
.org-desc { font-size: 28rpx; color: #666; display: block; margin-top: 16rpx; line-height: 1.6; text-align: left; }
.info-row { display: flex; margin: 32rpx 0; background: #fff; border-radius: 16rpx; padding: 28rpx; }
.info-item { flex: 1; display: flex; flex-direction: column; align-items: center; }
.info-num { font-size: 40rpx; font-weight: 700; color: #1677FF; }
.info-label { font-size: 24rpx; color: #999; margin-top: 4rpx; }
.section { background: #fff; border-radius: 16rpx; padding: 24rpx; margin-bottom: 24rpx; text-align: left; }
.section-title { font-size: 30rpx; font-weight: 600; color: #1A1A1A; margin-bottom: 16rpx; }
.member-item { display: flex; align-items: center; padding: 16rpx 0; border-bottom: 1rpx solid #f5f5f5; }
.member-avatar { width: 72rpx; height: 72rpx; border-radius: 36rpx; margin-right: 16rpx; }
.member-name { flex: 1; font-size: 28rpx; color: #333; }
.member-role { font-size: 24rpx; color: #999; }
.empty { text-align: center; padding: 40rpx; color: #999; font-size: 26rpx; }
.btn-join { width: 100%; height: 88rpx; line-height: 88rpx; background: linear-gradient(135deg, #1677FF, #52C41A); color: #fff; border-radius: 44rpx; font-size: 30rpx; border: none; margin-top: 24rpx; }
</style>
