<script setup>
import { onLaunch, onShow } from '@dcloudio/uni-app';
import { useUserStore } from '@/store/user';
import { useCartStore } from '@/store/cart';

onLaunch(() => {
  console.log('智慧校友系统小程序启动');

  // 恢复购物车数据
  const cartStore = useCartStore();
  cartStore.init();

  // 检查登录状态，有 token 则恢复用户信息，否则跳转登录/注册选择页
  const token = uni.getStorageSync('token');
  if (token) {
    const userStore = useUserStore();
    userStore.token = token;
    userStore.isLogin = true;
    userStore.fetchUserInfo();
  } else {
    // 无登录凭证时跳转到欢迎页（登录/注册选择）
    uni.reLaunch({ url: '/pages/auth/welcome' });
  }
});

onShow(() => {
  console.log('App Show');
});
</script>

<style lang="scss">
@import 'uview-plus/index.scss';

page {
  background-color: #F5F7FA;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', Roboto, sans-serif;
  font-size: 28rpx;
  color: #333333;
  -webkit-font-smoothing: antialiased;
}

/* 全局安全区适配 */
.safe-area-bottom {
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}
</style>
