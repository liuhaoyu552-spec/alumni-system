"use strict";
const common_vendor = require("../../common/vendor.js");
const common_assets = require("../../common/assets.js");
const api_request = require("../../api/request.js");
const store_user = require("../../store/user.js");
if (!Array) {
  const _easycom_u_icon2 = common_vendor.resolveComponent("u-icon");
  _easycom_u_icon2();
}
const _easycom_u_icon = () => "../../node-modules/uview-plus/components/u-icon/u-icon.js";
if (!Math) {
  _easycom_u_icon();
}
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const statusBarHeight = common_vendor.ref(20);
    const articles = common_vendor.ref([]);
    const styles = common_vendor.ref([]);
    const albums = common_vendor.ref([]);
    const enterpriseList = common_vendor.ref([]);
    const topNotice = common_vendor.ref(null);
    const quickNav = [
      { key: "register", name: "校友注册", icon: "edit-pen-fill", color: "#1677FF", bg: "#E6F4FF" },
      { key: "card", name: "校友卡", icon: "coupon-fill", color: "#52C41A", bg: "#F0FFF4" },
      { key: "return", name: "返校服务", icon: "car-fill", color: "#FA8C16", bg: "#FFF3E0" },
      { key: "donate", name: "公益支持", icon: "heart-fill", color: "#F5222D", bg: "#FFF0F0" },
      { key: "anniv", name: "校庆专题", icon: "star-fill", color: "#722ED1", bg: "#F9F0FF" },
      { key: "anniv-web", name: "校庆网", icon: "gift-fill", color: "#13C2C2", bg: "#E6FFFB" },
      { key: "school-web", name: "学校官网", icon: "home-fill", color: "#2F54EB", bg: "#EEF0FF" },
      { key: "old-photo", name: "老照片", icon: "camera-fill", color: "#EB2F96", bg: "#FFF0F6" }
    ];
    common_vendor.onMounted(() => {
      const systemInfo = common_vendor.index.getSystemInfoSync();
      statusBarHeight.value = systemInfo.statusBarHeight || 20;
      setTimeout(() => {
        doLogin();
      }, 300);
    });
    async function doLogin() {
      try {
        await userStore.loginIfNeeded();
        if (userStore.needRegister) {
          common_vendor.index.navigateTo({ url: "/pages/auth/register" });
          return;
        }
      } catch (e) {
        console.error("Login failed:", e);
      }
      if (userStore.token) {
        loadAllData();
      }
    }
    async function loadAllData() {
      try {
        const res = await api_request.get("/cms/wx/notices", { page: 1, size: 1 });
        if (res && res.records && res.records.length) {
          topNotice.value = res.records[0];
        }
      } catch (e) {
      }
      try {
        const res = await api_request.get("/cms/wx/news", { page: 1, size: 5 });
        if (res && res.records)
          articles.value = res.records;
      } catch (e) {
      }
      try {
        const res = await api_request.get("/cms/wx/styles", { page: 1, size: 6 });
        if (res && res.records)
          styles.value = res.records;
      } catch (e) {
      }
      try {
        const res = await api_request.get("/wx/social/albums", { page: 1, size: 6 });
        if (res && res.records)
          albums.value = res.records;
      } catch (e) {
      }
      try {
        const res = await api_request.get("/wx/social/enterprises", { page: 1, size: 6 });
        if (res && res.records)
          enterpriseList.value = res.records;
      } catch (e) {
      }
    }
    function formatDate(str) {
      if (!str)
        return "";
      return String(str).slice(0, 10);
    }
    function handleNavClick(item) {
      if (item.key === "register") {
        common_vendor.index.navigateTo({ url: "/pages/alumni-card/index?from=register" });
        return;
      }
      const map = {
        card: "/pages/alumni-card/index",
        return: "/pages/booking/index",
        donate: "/pages/donate/index",
        anniv: "/pages/activity/index",
        "anniv-web": "/subpages/service/home",
        "school-web": "/subpages/service/home",
        "old-photo": "/subpages/service/album"
      };
      const path = map[item.key];
      if (path) {
        common_vendor.index.navigateTo({ url: path });
      } else {
        common_vendor.index.showToast({ title: "功能开发中", icon: "none" });
      }
    }
    function goToSearch() {
      common_vendor.index.navigateTo({ url: "/subpages/search/index" });
    }
    function goToMessages() {
      common_vendor.index.navigateTo({ url: "/subpages/user/messages" });
    }
    function goNotice(item) {
      if (!item || !item.id)
        return;
      common_vendor.index.navigateTo({ url: `/subpages/news/detail?id=${item.id}&type=notice` });
    }
    function goArticle(item) {
      if (!item || !item.id)
        return;
      if (item.newsType === 1 && item.sourceUrl) {
        common_vendor.index.navigateTo({ url: `/subpages/news/webview?url=${encodeURIComponent(item.sourceUrl)}` });
        return;
      }
      common_vendor.index.navigateTo({ url: `/subpages/news/detail?id=${item.id}` });
    }
    function goToList(type) {
      const map = {
        news: "/subpages/news/list",
        style: "/pages/famous/list",
        album: "/subpages/service/album",
        enterprise: "/pages/find/enterprise"
      };
      const path = map[type];
      if (path) {
        common_vendor.index.navigateTo({ url: path });
      }
    }
    function goStyleDetail(item) {
      if (item.id) {
        common_vendor.index.navigateTo({ url: `/pages/famous/detail?id=${item.id}` });
      }
    }
    function goAlbumDetail(item) {
      if (item.id) {
        common_vendor.index.navigateTo({ url: `/subpages/service/album-detail?id=${item.id}` });
      }
    }
    function resolveImageUrl(url) {
      if (!url)
        return "";
      if (url.startsWith("http"))
        return url;
      if (url.startsWith("/uploads/")) {
        return api_request.BASE_URL.replace("/api", "") + url;
      }
      return url;
    }
    function goEnterpriseDetail(item) {
      if (item.id) {
        common_vendor.index.navigateTo({ url: `/pages/find/enterprise-detail?id=${item.id}` });
      }
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_assets._imports_0$1,
        b: common_assets._imports_0,
        c: common_vendor.p({
          name: "search",
          size: "40",
          color: "#fff"
        }),
        d: common_vendor.o(goToSearch, "89"),
        e: common_vendor.p({
          name: "bell",
          size: "40",
          color: "#fff"
        }),
        f: common_vendor.o(goToMessages, "ef"),
        g: statusBarHeight.value + "px",
        h: common_assets._imports_0,
        i: common_vendor.f(quickNav, (item, k0, i0) => {
          return {
            a: "83a5a03c-2-" + i0,
            b: common_vendor.p({
              name: item.icon,
              size: item.size || 42,
              color: item.color
            }),
            c: item.bg,
            d: common_vendor.t(item.name),
            e: item.key,
            f: common_vendor.o(($event) => handleNavClick(item), item.key)
          };
        }),
        j: topNotice.value
      }, topNotice.value ? {
        k: common_vendor.p({
          name: "bell-fill",
          size: "36",
          color: "#FA8C16"
        }),
        l: common_vendor.t(topNotice.value.title),
        m: common_vendor.p({
          name: "arrow-right",
          size: "28",
          color: "#CCC"
        }),
        n: common_vendor.o(($event) => goNotice(topNotice.value), "67")
      } : {}, {
        o: common_vendor.o(($event) => goToList("news"), "23"),
        p: articles.value.length
      }, articles.value.length ? {
        q: common_vendor.f(articles.value.slice(0, 4), (item, idx, i0) => {
          return common_vendor.e({
            a: item.coverImg
          }, item.coverImg ? {
            b: item.coverImg
          } : {}, {
            c: common_vendor.t(item.title),
            d: item.newsType === 1
          }, item.newsType === 1 ? {} : {}, {
            e: common_vendor.t(formatDate(item.publishTime || item.createTime)),
            f: item.viewCount
          }, item.viewCount ? {
            g: common_vendor.t(item.viewCount)
          } : {}, {
            h: idx,
            i: common_vendor.o(($event) => goArticle(item), idx)
          });
        })
      } : {}, {
        r: common_vendor.o(($event) => goToList("style"), "97"),
        s: styles.value.length
      }, styles.value.length ? {
        t: common_vendor.f(styles.value, (item, idx, i0) => {
          return {
            a: item.coverImg || "/static/images/default-avatar.png",
            b: common_vendor.t(item.title || ""),
            c: common_vendor.t(item.summary || ""),
            d: idx,
            e: common_vendor.o(($event) => goStyleDetail(item), idx)
          };
        })
      } : {}, {
        v: common_vendor.o(($event) => goToList("album"), "01"),
        w: albums.value.length
      }, albums.value.length ? {
        x: common_vendor.f(albums.value, (item, idx, i0) => {
          return {
            a: resolveImageUrl(item.coverImg) || "/static/images/default-banner.png",
            b: common_vendor.t(item.albumName || ""),
            c: idx,
            d: common_vendor.o(($event) => goAlbumDetail(item), idx)
          };
        })
      } : {}, {
        y: common_vendor.o(($event) => goToList("enterprise"), "69"),
        z: enterpriseList.value.length
      }, enterpriseList.value.length ? {
        A: common_vendor.f(enterpriseList.value, (item, idx, i0) => {
          return {
            a: item.logo || "/static/images/default-enterprise.png",
            b: common_vendor.t(item.enterpriseName || item.name),
            c: idx,
            d: common_vendor.o(($event) => goEnterpriseDetail(item), idx)
          };
        })
      } : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-83a5a03c"]]);
wx.createPage(MiniProgramPage);
