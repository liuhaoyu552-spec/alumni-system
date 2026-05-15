"use strict";
const common_vendor = require("../../common/vendor.js");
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
  __name: "orgs",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const statusBarHeight = common_vendor.ref(20);
    const activeTab = common_vendor.ref(0);
    const joinedList = common_vendor.ref([]);
    const managedList = common_vendor.ref([]);
    const SERVER_BASE = api_request.BASE_URL.replace(/\/api\/?$/, "");
    function resolveLogo(url) {
      if (!url)
        return "/static/images/default-org.png";
      if (url.startsWith("http"))
        return url;
      if (url.startsWith("/uploads/"))
        return SERVER_BASE + url;
      return url;
    }
    common_vendor.onMounted(async () => {
      const sysInfo = common_vendor.index.getSystemInfoSync();
      statusBarHeight.value = sysInfo.statusBarHeight || 20;
      await userStore.loginIfNeeded();
      if (userStore.token) {
        loadData();
      }
    });
    async function loadData() {
      try {
        const data = await api_request.get("/wx/social/orgs/my");
        joinedList.value = Array.isArray(data) ? data : [];
      } catch (e) {
      }
      try {
        const data = await api_request.get("/wx/social/orgs/my/managed");
        managedList.value = Array.isArray(data) ? data : [];
      } catch (e) {
      }
    }
    function viewDetail(item) {
      common_vendor.index.navigateTo({ url: `/pages/find/org-detail?id=${item.orgId}` });
    }
    function showMore() {
      common_vendor.index.showActionSheet({
        itemList: ["刷新数据"],
        success: (res) => {
          if (res.tapIndex === 0)
            loadData();
        }
      });
    }
    function goBack() {
      common_vendor.index.navigateBack({ delta: 1 });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.p({
          name: "arrow-left",
          size: "40",
          color: "#fff"
        }),
        b: common_vendor.o(goBack, "61"),
        c: common_vendor.o(showMore, "ac"),
        d: common_vendor.o(goBack, "01"),
        e: statusBarHeight.value + "px",
        f: activeTab.value === 0
      }, activeTab.value === 0 ? {} : {}, {
        g: activeTab.value === 0 ? 1 : "",
        h: common_vendor.o(($event) => activeTab.value = 0, "9e"),
        i: activeTab.value === 1
      }, activeTab.value === 1 ? {} : {}, {
        j: activeTab.value === 1 ? 1 : "",
        k: common_vendor.o(($event) => activeTab.value = 1, "42"),
        l: activeTab.value === 0
      }, activeTab.value === 0 ? common_vendor.e({
        m: joinedList.value.length
      }, joinedList.value.length ? {
        n: common_vendor.f(joinedList.value, (item, idx, i0) => {
          return common_vendor.e({
            a: resolveLogo(item.logo),
            b: common_vendor.t(item.orgName),
            c: common_vendor.t(item.orgType || "分会"),
            d: item.region
          }, item.region ? {
            e: common_vendor.t(item.region)
          } : {}, {
            f: common_vendor.t(item.memberCount || 0),
            g: item.memberRole === "admin" || item.memberRole === "owner"
          }, item.memberRole === "admin" || item.memberRole === "owner" ? {
            h: common_vendor.t(item.memberRole === "owner" ? "会长" : "管理员")
          } : {}, {
            i: "6ef4b073-1-" + i0,
            j: idx,
            k: common_vendor.o(($event) => viewDetail(item), idx)
          });
        }),
        o: common_vendor.p({
          name: "arrow-right",
          size: "28",
          color: "#CCC"
        })
      } : {
        p: common_vendor.p({
          name: "grid",
          size: "80",
          color: "#DDD"
        })
      }) : {}, {
        q: activeTab.value === 1
      }, activeTab.value === 1 ? common_vendor.e({
        r: managedList.value.length
      }, managedList.value.length ? {
        s: common_vendor.f(managedList.value, (item, idx, i0) => {
          return common_vendor.e({
            a: resolveLogo(item.logo),
            b: common_vendor.t(item.orgName),
            c: common_vendor.t(item.orgType || "分会"),
            d: item.region
          }, item.region ? {
            e: common_vendor.t(item.region)
          } : {}, {
            f: common_vendor.t(item.memberCount || 0),
            g: common_vendor.t(item.memberRole === "owner" ? "会长" : "管理员"),
            h: "6ef4b073-3-" + i0,
            i: idx,
            j: common_vendor.o(($event) => viewDetail(item), idx)
          });
        }),
        t: common_vendor.p({
          name: "arrow-right",
          size: "28",
          color: "#CCC"
        })
      } : {
        v: common_vendor.p({
          name: "grid",
          size: "80",
          color: "#DDD"
        })
      }) : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-6ef4b073"]]);
wx.createPage(MiniProgramPage);
