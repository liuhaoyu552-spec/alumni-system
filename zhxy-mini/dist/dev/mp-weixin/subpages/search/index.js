"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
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
    const keyword = common_vendor.ref("");
    const activeTab = common_vendor.ref(0);
    const tabs = ["校友", "组织", "活动"];
    const alumniList = common_vendor.ref([]);
    const orgList = common_vendor.ref([]);
    const activityList = common_vendor.ref([]);
    const loading = common_vendor.ref(false);
    const page = common_vendor.ref(1);
    const noMore = common_vendor.ref(false);
    const hasResults = common_vendor.ref(false);
    function switchTab(idx) {
      activeTab.value = idx;
      page.value = 1;
      doSearch();
    }
    async function doSearch() {
      if (!keyword.value.trim())
        return;
      loading.value = true;
      page.value = 1;
      noMore.value = false;
      try {
        if (activeTab.value === 0) {
          const res = await api_request.get("/wx/social/alumni/search", { keyword: keyword.value, page: 1, size: 20 });
          alumniList.value = res.records || [];
          orgList.value = [];
          activityList.value = [];
        } else if (activeTab.value === 1) {
          const res = await api_request.get("/wx/social/orgs", { page: 1, size: 20, keyword: keyword.value });
          orgList.value = res.records || [];
          alumniList.value = [];
          activityList.value = [];
        } else {
          const res = await api_request.get("/wx/social/activities", { page: 1, size: 20, keyword: keyword.value });
          activityList.value = res.records || [];
          alumniList.value = [];
          orgList.value = [];
        }
        hasResults.value = alumniList.value.length > 0 || orgList.value.length > 0 || activityList.value.length > 0;
      } catch (e) {
      }
      loading.value = false;
    }
    async function loadMore() {
      if (loading.value || noMore.value || !keyword.value.trim())
        return;
      loading.value = true;
      try {
        const nextPage = page.value + 1;
        if (activeTab.value === 0) {
          const res = await api_request.get("/wx/social/alumni/search", { keyword: keyword.value, page: nextPage, size: 20 });
          const records = res.records || [];
          alumniList.value = [...alumniList.value, ...records];
          if (records.length >= 20)
            page.value = nextPage;
          else
            noMore.value = true;
        } else if (activeTab.value === 1) {
          const res = await api_request.get("/wx/social/orgs", { page: nextPage, size: 20, keyword: keyword.value });
          const records = res.records || [];
          orgList.value = [...orgList.value, ...records];
          if (records.length >= 20)
            page.value = nextPage;
          else
            noMore.value = true;
        } else {
          const res = await api_request.get("/wx/social/activities", { page: nextPage, size: 20, keyword: keyword.value });
          const records = res.records || [];
          activityList.value = [...activityList.value, ...records];
          if (records.length >= 20)
            page.value = nextPage;
          else
            noMore.value = true;
        }
        hasResults.value = alumniList.value.length > 0 || orgList.value.length > 0 || activityList.value.length > 0;
      } catch (e) {
      }
      loading.value = false;
    }
    function viewOrg(id) {
      common_vendor.index.navigateTo({ url: `/pages/find/org-detail?id=${id}` });
    }
    function viewActivity(id) {
      common_vendor.index.navigateTo({ url: `/subpages/activity/detail?id=${id}` });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.o(doSearch, "e5"),
        b: keyword.value,
        c: common_vendor.o(($event) => keyword.value = $event.detail.value, "1c"),
        d: common_vendor.o(doSearch, "4b"),
        e: common_vendor.f(tabs, (tab, idx, i0) => {
          return {
            a: common_vendor.t(tab),
            b: idx,
            c: activeTab.value === idx ? 1 : "",
            d: common_vendor.o(($event) => switchTab(idx), idx)
          };
        }),
        f: activeTab.value === 0
      }, activeTab.value === 0 ? {
        g: common_vendor.f(alumniList.value, (user, k0, i0) => {
          return common_vendor.e({
            a: user.avatar || "/static/images/default-avatar.png",
            b: common_vendor.t(user.realName || "未认证"),
            c: user.company
          }, user.company ? {
            d: common_vendor.t(user.company),
            e: common_vendor.t(user.position ? " · " + user.position : "")
          } : {}, {
            f: user.currentCity
          }, user.currentCity ? {
            g: common_vendor.t(user.currentCity)
          } : {}, {
            h: "1a38b27a-0-" + i0,
            i: user.id
          });
        }),
        h: common_vendor.p({
          name: "arrow-right",
          size: "24",
          color: "#CCCCCC"
        })
      } : {}, {
        i: activeTab.value === 1
      }, activeTab.value === 1 ? {
        j: common_vendor.f(orgList.value, (org, k0, i0) => {
          return common_vendor.e({
            a: org.logo || "/static/images/default-org.png",
            b: common_vendor.t(org.orgName),
            c: org.region
          }, org.region ? {
            d: common_vendor.t(org.region),
            e: common_vendor.t(org.memberCount || 0)
          } : {}, {
            f: "1a38b27a-1-" + i0,
            g: org.id,
            h: common_vendor.o(($event) => viewOrg(org.id), org.id)
          });
        }),
        k: common_vendor.p({
          name: "arrow-right",
          size: "24",
          color: "#CCCCCC"
        })
      } : {}, {
        l: activeTab.value === 2
      }, activeTab.value === 2 ? {
        m: common_vendor.f(activityList.value, (act, k0, i0) => {
          return {
            a: act.cover || "/static/images/default-activity.png",
            b: common_vendor.t(act.title),
            c: common_vendor.t(act.startTime),
            d: "1a38b27a-2-" + i0,
            e: act.id,
            f: common_vendor.o(($event) => viewActivity(act.id), act.id)
          };
        }),
        n: common_vendor.p({
          name: "arrow-right",
          size: "24",
          color: "#CCCCCC"
        })
      } : {}, {
        o: !loading.value && !hasResults.value
      }, !loading.value && !hasResults.value ? {} : {}, {
        p: loading.value
      }, loading.value ? {} : {}, {
        q: common_vendor.o(loadMore, "c4")
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-1a38b27a"]]);
wx.createPage(MiniProgramPage);
