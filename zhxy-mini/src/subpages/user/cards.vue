<template>
  <view class="page-cards">
    <view v-if="list.length" class="cards-list">
      <view v-for="card in list" :key="card.id" class="card-item">
        <image :src="card.contactAvatar || '/static/images/default-avatar.png'" class="card-avatar" mode="aspectFill" />
        <view class="card-info">
          <text class="card-name">{{ card.contactName || '未认证' }}</text>
          <text class="card-company" v-if="card.contactCompany">{{ card.contactCompany }}{{ card.contactPosition ? ' · ' + card.contactPosition : '' }}</text>
          <text class="card-college" v-if="card.contactCollege">{{ card.contactCollege }}{{ card.contactEnrollmentYear ? ' · ' + card.contactEnrollmentYear + '级' : '' }}</text>
        </view>
        <view class="card-contact" v-if="card.contactPhone" @click.stop="callPhone(card.contactPhone)">
          <u-icon name="phone" size="32" color="#1677FF" />
        </view>
      </view>
    </view>
    <view v-else class="empty">
      <u-icon name="user" size="80" color="#CCCCCC" />
      <text class="empty-text">暂无名片</text>
      <text class="empty-hint">去「找校友」页面与校友交换名片吧</text>
      <button class="btn-go" @click="goFindAlumni">去找校友</button>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get } from '@/api/request';

const list = ref([]);

onMounted(async () => {
  try {
    const res = await get('/wx/social/namecard/my');
    list.value = res || [];
  } catch (e) { /* ignore */ }
});

function callPhone(phone) {
  uni.makePhoneCall({ phoneNumber: phone });
}

function goFindAlumni() {
  uni.switchTab({ url: '/pages/find/alumni' });
}
</script>

<style lang="scss" scoped>
.page-cards { min-height: 100vh; background: #f5f5f5; }
.cards-list { padding: 20rpx 30rpx; }
.card-item {
  display: flex; align-items: center; background: #fff;
  border-radius: 16rpx; padding: 24rpx; margin-bottom: 16rpx;
  .card-avatar { width: 96rpx; height: 96rpx; border-radius: 48rpx; margin-right: 20rpx; flex-shrink: 0; }
  .card-info { flex: 1; min-width: 0; }
  .card-name { font-size: 30rpx; font-weight: 600; display: block; }
  .card-company { font-size: 24rpx; color: #666; margin-top: 4rpx; display: block; }
  .card-college { font-size: 22rpx; color: #999; margin-top: 2rpx; display: block; }
  .card-contact { padding: 12rpx; flex-shrink: 0; }
}
.empty {
  display: flex; flex-direction: column; align-items: center; padding-top: 200rpx;
  .empty-text { font-size: 32rpx; color: #999; margin-top: 24rpx; }
  .empty-hint { font-size: 26rpx; color: #ccc; margin-top: 8rpx; }
  .btn-go {
    margin-top: 40rpx; width: 280rpx; height: 72rpx; line-height: 72rpx;
    background: #1677FF; color: #fff; border-radius: 36rpx; font-size: 28rpx; border: none;
  }
}
</style>
