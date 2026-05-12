<template>
  <view class="page-cart">
    <view v-if="!cartStore.isEmpty" class="cart-list">
      <view v-for="item in cartStore.items" :key="item.id" class="cart-item">
        <image :src="item.image_url || '/static/images/default-enterprise.png'" class="cart-img" mode="aspectFill" />
        <view class="cart-info">
          <text class="cart-name ellipsis">{{ item.product_name }}</text>
          <text class="cart-price">¥{{ item.price }}</text>
        </view>
        <view class="cart-qty">
          <view class="qty-btn" @click="cartStore.updateQuantity(item.id, item.quantity - 1)">-</view>
          <text class="qty-value">{{ item.quantity }}</text>
          <view class="qty-btn" @click="cartStore.updateQuantity(item.id, item.quantity + 1)">+</view>
        </view>
      </view>

      <view class="cart-summary">
        <text class="summary-label">合计</text>
        <text class="summary-amount">¥{{ cartStore.totalAmount.toFixed(2) }}</text>
      </view>

      <view class="receiver-form">
        <text class="form-title">收货信息</text>
        <input class="form-input" v-model="cartStore.receiverName" placeholder="收货人姓名" />
        <input class="form-input" v-model="cartStore.receiverPhone" placeholder="收货人电话" type="number" maxlength="11" />
        <input class="form-input" v-model="cartStore.receiverAddress" placeholder="收货地址" />
      </view>

      <button class="btn-checkout" @click="handleCheckout" :loading="checkingOut">提交订单</button>
    </view>

    <view v-else class="empty-cart">
      <u-icon name="cart" size="80" color="#CCCCCC" />
      <text class="empty-text">购物车是空的</text>
      <text class="empty-hint">去纪念品商城看看吧~</text>
      <button class="btn-go-shop" @click="goShop">去看看</button>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useCartStore } from '@/store/cart';

const cartStore = useCartStore();
const checkingOut = ref(false);

onMounted(() => {
  cartStore.load();
});

async function handleCheckout() {
  checkingOut.value = true;
  try {
    await cartStore.checkout();
  } catch (e) { /* ignore */ }
  checkingOut.value = false;
}

function goShop() {
  uni.navigateTo({ url: '/subpages/service/shop' });
}
</script>

<style lang="scss" scoped>
.page-cart { min-height: 100vh; background: #f5f5f5; }
.cart-list { padding: 24rpx 30rpx; }
.cart-item {
  display: flex; align-items: center; background: #fff;
  border-radius: 16rpx; padding: 20rpx; margin-bottom: 16rpx;
  .cart-img { width: 120rpx; height: 120rpx; border-radius: 12rpx; flex-shrink: 0; }
  .cart-info { flex: 1; margin: 0 20rpx; min-width: 0; }
  .cart-name { font-size: 28rpx; font-weight: 500; display: block; }
  .cart-price { font-size: 32rpx; color: #FF4D4F; font-weight: 700; margin-top: 8rpx; display: block; }
}
.cart-qty { display: flex; align-items: center; gap: 0; flex-shrink: 0; }
.qty-btn {
  width: 48rpx; height: 48rpx; border-radius: 24rpx;
  background: #f5f5f5; display: flex; align-items: center; justify-content: center;
  font-size: 32rpx; color: #333;
}
.qty-value { width: 60rpx; text-align: center; font-size: 28rpx; font-weight: 500; }

.cart-summary {
  display: flex; justify-content: flex-end; align-items: center;
  background: #fff; border-radius: 16rpx; padding: 24rpx; margin-bottom: 20rpx; gap: 16rpx;
  .summary-label { font-size: 28rpx; color: #666; }
  .summary-amount { font-size: 36rpx; color: #FF4D4F; font-weight: 700; }
}

.receiver-form {
  background: #fff; border-radius: 16rpx; padding: 24rpx; margin-bottom: 20rpx;
  .form-title { font-size: 30rpx; font-weight: 600; display: block; margin-bottom: 16rpx; }
  .form-input { height: 80rpx; background: #f5f5f5; border-radius: 12rpx; padding: 0 20rpx; margin-bottom: 12rpx; font-size: 28rpx; }
}

.btn-checkout {
  width: 100%; height: 88rpx; line-height: 88rpx;
  background: linear-gradient(135deg, #1677FF, #52C41A);
  color: #fff; border-radius: 44rpx; font-size: 30rpx; border: none;
}

.empty-cart {
  display: flex; flex-direction: column; align-items: center; padding-top: 200rpx;
  .empty-text { font-size: 32rpx; color: #999; margin-top: 24rpx; }
  .empty-hint { font-size: 26rpx; color: #ccc; margin-top: 8rpx; }
  .btn-go-shop {
    margin-top: 40rpx; width: 280rpx; height: 72rpx; line-height: 72rpx;
    background: #1677FF; color: #fff; border-radius: 36rpx; font-size: 28rpx; border: none;
  }
}
</style>
