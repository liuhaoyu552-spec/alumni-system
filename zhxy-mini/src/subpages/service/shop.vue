<template>
  <view class="page-shop">
    <view class="shop-header">
      <text class="shop-title">纪念品商城</text>
      <view class="cart-entry" @click="goCart">
        <u-icon name="cart" size="40" color="#1677FF" />
        <view v-if="cartStore.totalCount" class="cart-badge">{{ cartStore.totalCount }}</view>
      </view>
    </view>

    <view v-if="!list.length && !loading" class="empty">暂无商品</view>

    <view v-for="item in list" :key="item.id" class="product-card">
      <image :src="item.image_url || '/static/images/default-enterprise.png'" class="product-img" mode="aspectFill" />
      <view class="product-info">
        <text class="product-name">{{ item.product_name }}</text>
        <text class="product-desc" v-if="item.description">{{ item.description }}</text>
        <view class="product-footer">
          <text class="product-price">¥{{ item.price }}</text>
          <text class="product-stock">库存 {{ item.stock || 0 }}</text>
        </view>
        <view class="product-actions">
          <view class="btn-add-cart" @click="addToCart(item)">
            <u-icon name="cart" size="28" color="#fff" />
            <text>加入购物车</text>
          </view>
        </view>
      </view>
    </view>

    <view v-if="loading" class="loading">加载中...</view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { get } from '@/api/request';
import { useCartStore } from '@/store/cart';

const cartStore = useCartStore();
const list = ref([]);
const loading = ref(false);

onMounted(async () => {
  cartStore.load();
  loading.value = true;
  try {
    const res = await get('/wx/service/shop/products', { page: 1, size: 50 });
    list.value = res || [];
  } catch (e) { /* ignore */ }
  loading.value = false;
});

function addToCart(item) {
  cartStore.add(item);
  uni.showToast({ title: '已加入购物车', icon: 'success' });
}

function goCart() {
  uni.navigateTo({ url: '/subpages/service/cart' });
}
</script>

<style lang="scss" scoped>
.page-shop { min-height: 100vh; background: #f5f5f5; }

.shop-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 24rpx 30rpx; background: #fff;
  .shop-title { font-size: 34rpx; font-weight: 600; }
  .cart-entry { position: relative; }
  .cart-badge {
    position: absolute; top: -12rpx; right: -12rpx;
    min-width: 32rpx; height: 32rpx; line-height: 32rpx;
    background: #FF4D4F; color: #fff; font-size: 20rpx;
    border-radius: 16rpx; text-align: center; padding: 0 6rpx;
  }
}

.product-card {
  display: flex; background: #fff; margin: 16rpx 30rpx; border-radius: 16rpx; overflow: hidden; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.06);
  .product-img { width: 200rpx; height: 200rpx; flex-shrink: 0; }
  .product-info { flex: 1; padding: 16rpx 20rpx; display: flex; flex-direction: column; }
  .product-name { font-size: 30rpx; font-weight: 600; display: block; }
  .product-desc { font-size: 24rpx; color: #999; display: block; margin-top: 6rpx; }
  .product-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 12rpx; }
  .product-price { font-size: 34rpx; color: #FF4D4F; font-weight: 700; }
  .product-stock { font-size: 22rpx; color: #999; }
  .product-actions { margin-top: 12rpx; }
  .btn-add-cart {
    display: inline-flex; align-items: center; gap: 8rpx;
    background: linear-gradient(135deg, #1677FF, #52C41A);
    color: #fff; font-size: 24rpx; padding: 10rpx 28rpx; border-radius: 30rpx;
  }
}

.empty, .loading { text-align: center; padding: 60rpx; color: #999; font-size: 28rpx; }
</style>
