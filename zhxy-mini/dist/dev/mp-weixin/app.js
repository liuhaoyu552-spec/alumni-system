"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const common_vendor = require("./common/vendor.js");
const store_user = require("./store/user.js");
const store_cart = require("./store/cart.js");
if (!Math) {
  "./pages/index/index.js";
  "./pages/find/alumni.js";
  "./pages/find/organization.js";
  "./pages/find/class.js";
  "./pages/find/enterprise.js";
  "./pages/find/org-detail.js";
  "./pages/service/index.js";
  "./pages/user/index.js";
  "./pages/square/index.js";
  "./pages/activity/index.js";
  "./pages/auth/welcome.js";
  "./pages/auth/login.js";
  "./pages/auth/register.js";
  "./pages/auth/identity.js";
  "./pages/auth/realname.js";
  "./pages/alumni-card/index.js";
  "./pages/booking/index.js";
  "./pages/booking/form.js";
  "./subpages/activity/detail.js";
  "./subpages/search/index.js";
  "./subpages/news/list.js";
  "./subpages/news/detail.js";
  "./subpages/news/webview.js";
  "./subpages/service/visit.js";
  "./subpages/service/feedback.js";
  "./subpages/service/album.js";
  "./subpages/service/album-detail.js";
  "./subpages/service/magazine.js";
  "./subpages/service/shop.js";
  "./subpages/service/cart.js";
  "./subpages/service/home.js";
  "./subpages/service/archive.js";
  "./subpages/service/lottery.js";
  "./pages/help/index.js";
  "./pages/donate/index.js";
  "./pages/donate/project.js";
  "./pages/donate/together.js";
  "./subpages/user/about.js";
  "./subpages/user/privacy.js";
  "./subpages/user/agreement.js";
  "./subpages/user/activities.js";
  "./subpages/user/archive.js";
  "./subpages/user/cards.js";
  "./subpages/user/classes.js";
  "./subpages/user/coupons.js";
  "./subpages/user/messages.js";
  "./subpages/user/orgs.js";
  "./subpages/user/points.js";
  "./subpages/user/posts.js";
  "./subpages/user/settings.js";
}
const _sfc_main = {
  __name: "App",
  setup(__props) {
    common_vendor.onLaunch(() => {
      console.log("智慧校友系统小程序启动");
      const cartStore = store_cart.useCartStore();
      cartStore.init();
      const token = common_vendor.index.getStorageSync("token");
      if (token) {
        const userStore = store_user.useUserStore();
        userStore.token = token;
        userStore.isLogin = true;
        userStore.fetchUserInfo();
      } else {
        common_vendor.index.reLaunch({ url: "/pages/auth/welcome" });
      }
    });
    common_vendor.onShow(() => {
      console.log("App Show");
    });
    return () => {
    };
  }
};
function createApp() {
  const app = common_vendor.createSSRApp(_sfc_main);
  app.use(common_vendor.createPinia());
  return { app };
}
createApp().app.mount("#app");
exports.createApp = createApp;
