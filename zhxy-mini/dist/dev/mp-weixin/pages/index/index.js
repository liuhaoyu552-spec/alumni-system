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
  (_easycom_u_icon + ZhxyIcon + ZhxyEmptyState)();
}
const ZhxyIcon = () => "../../components/zhxy-icon.js";
const ZhxyEmptyState = () => "../../components/zhxy-empty-state.js";
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const statusBarHeight = common_vendor.ref(20);
    const banners = common_vendor.ref([]);
    const articles = common_vendor.ref([]);
    const styles = common_vendor.ref([]);
    const enterpriseList = common_vendor.ref([]);
    const activityList = common_vendor.ref([]);
    const stats = common_vendor.ref({ alumniCount: 0, orgCount: 0, activityCount: 0 });
    const quickEntries = [
      { key: "find", name: "找校友", color: "#1677FF", bg: "#E6F4FF", path: "/pages/find/alumni" },
      { key: "org", name: "找组织", color: "#52C41A", bg: "#F0FFF4", path: "/pages/find/organization" },
      { key: "class", name: "找班级", color: "#FA8C16", bg: "#FFF3E0", path: "/pages/find/class" },
      { key: "card", name: "校友卡", color: "#722ED1", bg: "#F9F0FF", path: "/pages/alumni-card/index" },
      { key: "album", name: "校友相册", color: "#EB2F96", bg: "#FFF0F6", path: "/subpages/service/album" },
      { key: "activity", name: "校友活动", color: "#13C2C2", bg: "#E6FFFB", path: "/pages/activity/index" },
      { key: "donate", name: "在线捐赠", color: "#F5222D", bg: "#FFF0F0", path: "/pages/donate/index" },
      { key: "help", name: "互助广场", color: "#FAAD14", bg: "#FFFBE6", path: "/pages/help/index" }
    ];
    common_vendor.onMounted(async () => {
      const systemInfo = common_vendor.index.getSystemInfoSync();
      statusBarHeight.value = systemInfo.statusBarHeight || 20;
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
        loadData();
      }
    });
    async function loadData() {
      try {
        const res = await api_request.get("/admin/alumni/stats/overview");
        if (res) {
          stats.value = {
            alumniCount: res.totalAlumni || res.alumniCount || 0,
            orgCount: res.totalOrganizations || res.orgCount || 0,
            activityCount: res.activityCount || 0
          };
        }
      } catch (e) {
      }
      try {
        const res = await api_request.get("/cms/wx/articles", { page: 1, size: 5 });
        if (res && res.records) {
          articles.value = res.records;
          banners.value = res.records.filter((a) => a.coverImg).map((a) => ({ image: a.coverImg }));
        }
      } catch (e) {
      }
      try {
        const res = await api_request.get("/cms/styles", { page: 1, size: 6, status: 1 });
        if (res && res.records)
          styles.value = res.records;
      } catch (e) {
      }
      try {
        const res = await api_request.get("/wx/social/enterprises", { page: 1, size: 3 });
        if (res && res.records)
          enterpriseList.value = res.records;
      } catch (e) {
      }
      try {
        const res = await api_request.get("/wx/social/activities", { page: 1, size: 3, status: 1 });
        if (res && res.records)
          activityList.value = res.records;
      } catch (e) {
      }
    }
    function formatDate(str) {
      if (!str)
        return "";
      return String(str).slice(0, 10);
    }
    function navigateTo(path) {
      common_vendor.index.navigateTo({ url: path });
    }
    function goToMessage() {
      common_vendor.index.navigateTo({ url: "/subpages/user/messages" });
    }
    function goToSearch() {
      common_vendor.index.navigateTo({ url: "/subpages/search/index" });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_assets._imports_0$1,
        b: common_assets._imports_0,
        c: common_vendor.p({
          name: "bell",
          size: "40",
          color: "#fff"
        }),
        d: common_vendor.o(goToMessage, "78"),
        e: common_vendor.p({
          name: "search",
          size: "32",
          color: "#999"
        }),
        f: common_vendor.o(goToSearch, "5b"),
        g: statusBarHeight.value + "px",
        h: common_vendor.t(stats.value.alumniCount || "--"),
        i: common_vendor.t(stats.value.orgCount || "--"),
        j: common_vendor.t(stats.value.activityCount || "--"),
        k: common_vendor.f(quickEntries, (item, k0, i0) => {
          return {
            a: "83a5a03c-2-" + i0,
            b: common_vendor.p({
              type: "service",
              name: item.key,
              size: 44,
              color: item.color
            }),
            c: item.bg,
            d: common_vendor.t(item.name),
            e: item.key,
            f: common_vendor.o(($event) => navigateTo(item.path), item.key)
          };
        }),
        l: common_vendor.o(($event) => navigateTo("/pages/service/index"), "62"),
        m: articles.value.length
      }, articles.value.length ? {
        n: common_vendor.f(articles.value.slice(0, 4), (item, idx, i0) => {
          return common_vendor.e({
            a: common_vendor.t(item.title),
            b: common_vendor.t(formatDate(item.publishTime || item.createTime)),
            c: item.coverImg
          }, item.coverImg ? {
            d: item.coverImg
          } : {}, {
            e: idx
          });
        })
      } : {
        o: common_vendor.p({
          description: "暂无要闻"
        })
      }, {
        p: styles.value.length
      }, styles.value.length ? {
        q: common_vendor.f(styles.value, (item, idx, i0) => {
          return {
            a: item.avatar || item.coverImage || "/static/images/default-avatar.png",
            b: common_vendor.t(item.name || item.title),
            c: common_vendor.t(item.description || item.subtitle),
            d: idx
          };
        })
      } : {}, {
        r: enterpriseList.value.length
      }, enterpriseList.value.length ? {
        s: common_vendor.o(($event) => navigateTo("/pages/find/enterprise"), "05"),
        t: common_vendor.f(enterpriseList.value.slice(0, 3), (item, idx, i0) => {
          return {
            a: item.logo || "/static/images/default-enterprise.png",
            b: common_vendor.t(item.enterpriseName),
            c: common_vendor.t(item.industry),
            d: "83a5a03c-4-" + i0,
            e: idx,
            f: common_vendor.o(($event) => navigateTo("/pages/find/enterprise"), idx)
          };
        }),
        v: common_vendor.p({
          name: "arrow-right",
          size: "24",
          color: "#CCCCCC"
        })
      } : {}, {
        w: activityList.value.length
      }, activityList.value.length ? {
        x: common_vendor.o(($event) => navigateTo("/pages/activity/index"), "79"),
        y: common_vendor.f(activityList.value.slice(0, 3), (item, idx, i0) => {
          return {
            a: item.cover || item.posterUrl || "/static/images/default-activity.png",
            b: common_vendor.t(item.title),
            c: "83a5a03c-5-" + i0,
            d: common_vendor.t(item.startTime),
            e: "83a5a03c-6-" + i0,
            f: common_vendor.t(item.address),
            g: common_vendor.t(item.status === 1 ? "进行中" : item.status === 0 ? "即将开始" : "已结束"),
            h: common_vendor.n("tag-" + (item.status || 0)),
            i: idx,
            j: common_vendor.o(($event) => navigateTo("/subpages/activity/detail?id=" + item.id), idx)
          };
        }),
        z: common_vendor.p({
          name: "clock",
          size: "22",
          color: "#999"
        }),
        A: common_vendor.p({
          name: "map",
          size: "22",
          color: "#999"
        })
      } : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-83a5a03c"]]);
wx.createPage(MiniProgramPage);
