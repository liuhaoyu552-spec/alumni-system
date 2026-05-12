"use strict";
const common_vendor = require("../../common/vendor.js");
const common_assets = require("../../common/assets.js");
const store_user = require("../../store/user.js");
const api_request = require("../../api/request.js");
if (!Array) {
  const _easycom_u_icon2 = common_vendor.resolveComponent("u-icon");
  _easycom_u_icon2();
}
const _easycom_u_icon = () => "../../node-modules/uview-plus/components/u-icon/u-icon.js";
if (!Math) {
  (_easycom_u_icon + ZhxyIcon)();
}
const ZhxyIcon = () => "../../components/zhxy-icon.js";
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const { userInfo, realAuthStatus, identityAuthStatus } = common_vendor.storeToRefs(userStore);
    const statusBarHeight = common_vendor.ref(20);
    const alumniCard = common_vendor.ref(null);
    const points = common_vendor.ref(0);
    const couponCount = common_vendor.ref(0);
    const cardCount = common_vendor.ref(0);
    const msgCount = common_vendor.ref(0);
    const isAuth = common_vendor.computed(() => realAuthStatus.value === 1 && identityAuthStatus.value === 1);
    const myMenus = [
      { key: "orgs", name: "我的组织", color: "#1677FF", bg: "#E6F4FF", path: "/subpages/user/orgs" },
      { key: "activities", name: "我的活动", color: "#52C41A", bg: "#F0FFF4", path: "/subpages/user/activities" },
      { key: "classes", name: "我的班级", color: "#FA8C16", bg: "#FFF3E0", path: "/subpages/user/classes" },
      { key: "archive", name: "我的学籍", color: "#722ED1", bg: "#F9F0FF", path: "/subpages/user/archive" },
      { key: "posts", name: "我的帖子", color: "#13C2C2", bg: "#E6FFFB", path: "/subpages/user/posts" }
    ];
    const serviceMenus = [
      { key: "visit", name: "返校预约", color: "#EB2F96", bg: "#FFF0F6", path: "/subpages/service/visit" },
      { key: "help", name: "校友互助", color: "#FAAD14", bg: "#FFFBE6", path: "/pages/help/index" },
      { key: "feedback", name: "意见反馈", color: "#FA8C16", bg: "#FFF3E0", path: "/subpages/service/feedback" },
      { key: "settings", name: "账号设置", color: "#666666", bg: "#F5F5F5", path: "/subpages/user/settings" }
    ];
    const otherMenus = [
      { name: "关于系统", icon: "info-circle", path: "/subpages/user/about" },
      { name: "隐私政策", icon: "file-text", path: "/subpages/user/privacy" },
      { name: "用户协议", icon: "file-text", path: "/subpages/user/agreement" }
    ];
    common_vendor.onMounted(async () => {
      const systemInfo = common_vendor.index.getSystemInfoSync();
      statusBarHeight.value = systemInfo.statusBarHeight || 20;
      await userStore.loginIfNeeded();
      if (userStore.token) {
        await userStore.fetchUserInfo();
        if (userStore.needRegister) {
          common_vendor.index.navigateTo({ url: "/pages/auth/register" });
        }
        loadProfileData();
      }
    });
    async function loadProfileData() {
      try {
        const card = await api_request.get("/wx/alumni-card/my");
        if (card && card.hasCard)
          alumniCard.value = card;
      } catch (e) {
      }
      try {
        const pts = await api_request.get("/wx/points/my");
        if (pts)
          points.value = pts.totalPoints || 0;
      } catch (e) {
      }
      try {
        const coupons = await api_request.get("/wx/service/my-coupons");
        if (Array.isArray(coupons))
          couponCount.value = coupons.length;
      } catch (e) {
      }
      try {
        const nc = await api_request.get("/wx/social/namecard/count");
        if (nc)
          cardCount.value = nc.count || 0;
      } catch (e) {
      }
      try {
        const msgs = await api_request.get("/wx/user/messages/unread");
        if (msgs)
          msgCount.value = msgs.count || 0;
      } catch (e) {
      }
    }
    function navigateTo(path) {
      common_vendor.index.navigateTo({ url: path });
    }
    function goToAuth() {
      common_vendor.index.navigateTo({ url: "/pages/auth/identity" });
    }
    function goToSettings() {
      common_vendor.index.navigateTo({ url: "/subpages/user/settings" });
    }
    function handleCardClick() {
      var _a;
      if (identityAuthStatus.value !== 1 && ((_a = userInfo.value) == null ? void 0 : _a.phone)) {
        common_vendor.index.navigateTo({ url: "/pages/auth/identity" });
      } else {
        common_vendor.index.navigateTo({ url: "/pages/alumni-card/index" });
      }
    }
    return (_ctx, _cache) => {
      var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
      return common_vendor.e({
        a: ((_a = common_vendor.unref(userInfo)) == null ? void 0 : _a.avatar) || "/static/images/default-avatar.png",
        b: isAuth.value
      }, isAuth.value ? {
        c: common_vendor.p({
          name: "checkmark",
          size: "16",
          color: "#FFFFFF"
        })
      } : {}, {
        d: common_vendor.o(goToSettings, "1b"),
        e: ((_b = common_vendor.unref(userInfo)) == null ? void 0 : _b.nickname) || ((_c = common_vendor.unref(userInfo)) == null ? void 0 : _c.realName)
      }, ((_d = common_vendor.unref(userInfo)) == null ? void 0 : _d.nickname) || ((_e = common_vendor.unref(userInfo)) == null ? void 0 : _e.realName) ? {
        f: common_vendor.t(common_vendor.unref(userInfo).nickname || common_vendor.unref(userInfo).realName)
      } : {
        g: common_vendor.o(goToAuth, "1c")
      }, {
        h: (_f = common_vendor.unref(userInfo)) == null ? void 0 : _f.company
      }, ((_g = common_vendor.unref(userInfo)) == null ? void 0 : _g.company) ? {
        i: common_vendor.t(common_vendor.unref(userInfo).company),
        j: common_vendor.t(((_h = common_vendor.unref(userInfo)) == null ? void 0 : _h.position) || "")
      } : isAuth.value ? {} : {}, {
        k: isAuth.value,
        l: common_vendor.unref(userInfo)
      }, common_vendor.unref(userInfo) ? {
        m: common_vendor.p({
          name: common_vendor.unref(realAuthStatus) === 1 ? "checkmark-circle-fill" : "close-circle-fill",
          size: "22",
          color: common_vendor.unref(realAuthStatus) === 1 ? "#52C41A" : "#CCCCCC"
        }),
        n: common_vendor.t(common_vendor.unref(realAuthStatus) === 1 ? "已实名" : "未实名"),
        o: common_vendor.unref(realAuthStatus) === 1 ? 1 : "",
        p: common_vendor.p({
          name: common_vendor.unref(identityAuthStatus) === 1 ? "checkmark-circle-fill" : "close-circle-fill",
          size: "22",
          color: common_vendor.unref(identityAuthStatus) === 1 ? "#52C41A" : "#CCCCCC"
        }),
        q: common_vendor.t(common_vendor.unref(identityAuthStatus) === 1 ? "已认证" : "未认证"),
        r: common_vendor.unref(identityAuthStatus) === 1 ? 1 : ""
      } : {}, {
        s: common_vendor.o(($event) => navigateTo("/subpages/user/settings"), "82"),
        t: common_vendor.p({
          name: "setting",
          size: "36",
          color: "#FFFFFF"
        }),
        v: statusBarHeight.value + 40 + "px",
        w: alumniCard.value
      }, alumniCard.value ? {
        x: common_vendor.t(alumniCard.value.cardNo)
      } : common_vendor.unref(identityAuthStatus) !== 1 && ((_i = common_vendor.unref(userInfo)) == null ? void 0 : _i.phone) ? {} : {}, {
        y: common_vendor.unref(identityAuthStatus) !== 1 && ((_j = common_vendor.unref(userInfo)) == null ? void 0 : _j.phone),
        z: common_assets._imports_0,
        A: common_vendor.o(handleCardClick, "c4"),
        B: common_vendor.t(points.value || 0),
        C: common_vendor.o(($event) => navigateTo("/subpages/user/points"), "93"),
        D: common_vendor.t(couponCount.value || 0),
        E: common_vendor.o(($event) => navigateTo("/subpages/user/coupons"), "21"),
        F: common_vendor.t(cardCount.value || 0),
        G: common_vendor.o(($event) => navigateTo("/subpages/user/cards"), "8b"),
        H: common_vendor.t(msgCount.value || 0),
        I: common_vendor.o(($event) => navigateTo("/subpages/user/messages"), "91"),
        J: common_vendor.f(myMenus, (item, k0, i0) => {
          return {
            a: "642c545b-4-" + i0,
            b: common_vendor.p({
              type: "menu",
              name: item.key,
              size: 36,
              color: item.color
            }),
            c: item.bg,
            d: common_vendor.t(item.name),
            e: item.key,
            f: common_vendor.o(($event) => navigateTo(item.path), item.key)
          };
        }),
        K: common_vendor.f(serviceMenus, (item, k0, i0) => {
          return {
            a: "642c545b-5-" + i0,
            b: common_vendor.p({
              type: "menu",
              name: item.key,
              size: 36,
              color: item.color
            }),
            c: item.bg,
            d: common_vendor.t(item.name),
            e: item.key,
            f: common_vendor.o(($event) => navigateTo(item.path), item.key)
          };
        }),
        L: common_vendor.f(otherMenus, (item, k0, i0) => {
          return {
            a: "642c545b-6-" + i0,
            b: common_vendor.p({
              name: item.icon,
              size: "36",
              color: "#1677FF"
            }),
            c: common_vendor.t(item.name),
            d: "642c545b-7-" + i0,
            e: item.name,
            f: common_vendor.o(($event) => navigateTo(item.path), item.name)
          };
        }),
        M: common_vendor.p({
          name: "arrow-right",
          size: "24",
          color: "#CCCCCC"
        })
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-642c545b"]]);
wx.createPage(MiniProgramPage);
