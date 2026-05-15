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
  __name: "organization",
  setup(__props) {
    const categoryTabs = [
      { key: "region", label: "地区分会" },
      { key: "college", label: "学院分会" },
      { key: "industry", label: "行业分会" },
      { key: "interest", label: "兴趣社群" },
      { key: "other", label: "其他" }
    ];
    const provinces = common_vendor.reactive([
      { name: "黑龙江", shortName: "黑龙江", x: 476, y: 36, active: false },
      { name: "吉林", shortName: "吉林", x: 470, y: 82, active: false },
      { name: "辽宁", shortName: "辽宁", x: 444, y: 108, active: false },
      { name: "内蒙古", shortName: "内蒙古", x: 310, y: 36, active: false },
      { name: "北京", shortName: "北京", x: 400, y: 100, active: false },
      { name: "天津", shortName: "天津", x: 412, y: 118, active: false },
      { name: "河北", shortName: "河北", x: 380, y: 130, active: false },
      { name: "山西", shortName: "山西", x: 340, y: 150, active: false },
      { name: "山东", shortName: "山东", x: 410, y: 170, active: false },
      { name: "河南", shortName: "河南", x: 350, y: 200, active: true },
      { name: "江苏", shortName: "江苏", x: 420, y: 210, active: false },
      { name: "安徽", shortName: "安徽", x: 390, y: 230, active: false },
      { name: "上海", shortName: "上海", x: 435, y: 235, active: false },
      { name: "浙江", shortName: "浙江", x: 415, y: 265, active: false },
      { name: "湖北", shortName: "湖北", x: 340, y: 260, active: false },
      { name: "湖南", shortName: "湖南", x: 310, y: 300, active: false },
      { name: "江西", shortName: "江西", x: 375, y: 290, active: false },
      { name: "福建", shortName: "福建", x: 395, y: 310, active: false },
      { name: "广东", shortName: "广东", x: 330, y: 350, active: true },
      { name: "广西", shortName: "广西", x: 260, y: 360, active: false },
      { name: "海南", shortName: "海南", x: 290, y: 410, active: false },
      { name: "陕西", shortName: "陕西", x: 290, y: 170, active: false },
      { name: "甘肃", shortName: "甘肃", x: 220, y: 130, active: false },
      { name: "宁夏", shortName: "宁夏", x: 260, y: 140, active: false },
      { name: "青海", shortName: "青海", x: 160, y: 170, active: false },
      { name: "新疆", shortName: "新疆", x: 40, y: 100, active: false },
      { name: "西藏", shortName: "西藏", x: 60, y: 260, active: false },
      { name: "四川", shortName: "四川", x: 180, y: 250, active: false },
      { name: "重庆", shortName: "重庆", x: 220, y: 275, active: false },
      { name: "贵州", shortName: "贵州", x: 210, y: 310, active: false },
      { name: "云南", shortName: "云南", x: 130, y: 330, active: false },
      { name: "台湾", shortName: "台湾", x: 440, y: 340, active: false }
    ]);
    const keyword = common_vendor.ref("");
    const activeTab = common_vendor.ref("region");
    const selectedProvince = common_vendor.ref("");
    const page = common_vendor.ref(1);
    const list = common_vendor.ref([]);
    const loading = common_vendor.ref(false);
    const refreshing = common_vendor.ref(false);
    const noMore = common_vendor.ref(false);
    const regionData = common_vendor.ref([]);
    const detailVisible = common_vendor.ref(false);
    const detailOrg = common_vendor.ref({});
    function calcStars(count) {
      if (!count)
        return 1;
      if (count < 100)
        return 1;
      if (count < 500)
        return 2;
      if (count < 2e3)
        return 3;
      if (count < 1e4)
        return 4;
      return 5;
    }
    function switchTab(key) {
      if (activeTab.value === key)
        return;
      activeTab.value = key;
      selectedProvince.value = "";
      doSearch();
    }
    function selectProvince(name) {
      if (selectedProvince.value === name) {
        selectedProvince.value = "";
      } else {
        selectedProvince.value = name;
      }
      doSearch();
    }
    async function doSearch() {
      page.value = 1;
      list.value = [];
      noMore.value = false;
      await loadMore();
    }
    async function loadMore() {
      if (loading.value || noMore.value)
        return;
      loading.value = true;
      try {
        const params = {
          page: page.value,
          size: 20,
          keyword: keyword.value.trim() || void 0
        };
        const typeMap = { region: "地方分会", college: "院系分会", industry: "行业分会", interest: "兴趣社团", other: "其他" };
        if (activeTab.value !== "region" || !selectedProvince.value) {
          params.type = typeMap[activeTab.value];
        }
        if (selectedProvince.value) {
          params.region = selectedProvince.value;
        }
        const res = await api_request.get("/wx/social/orgs", params);
        const records = res.records || [];
        list.value = [...list.value, ...records];
        if (records.length >= 20) {
          page.value++;
        } else {
          noMore.value = true;
        }
      } catch (e) {
        console.error("加载组织列表失败:", e);
      }
      loading.value = false;
    }
    async function onRefresh() {
      refreshing.value = true;
      await doSearch();
      refreshing.value = false;
    }
    async function loadRegionStatus() {
      try {
        const res = await api_request.get("/wx/social/org-regions");
        regionData.value = (res || []).map((r) => typeof r === "string" ? r : r.region);
        const regionSet = new Set(regionData.value);
        provinces.forEach((p) => {
          p.active = regionSet.has(p.name);
        });
      } catch (e) {
      }
    }
    function goDetail(id) {
      common_vendor.index.navigateTo({ url: `/pages/find/org-detail?id=${id}` });
    }
    function goCreate() {
      common_vendor.index.showToast({ title: "创建组织功能开发中", icon: "none" });
    }
    common_vendor.onMounted(() => {
      loadRegionStatus();
      doSearch();
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.p({
          name: "search",
          size: "36",
          color: "#B0B0B0"
        }),
        b: common_vendor.o(doSearch, "87"),
        c: keyword.value,
        d: common_vendor.o(($event) => keyword.value = $event.detail.value, "4f"),
        e: common_vendor.p({
          name: "plus",
          size: "32",
          color: "#fff"
        }),
        f: common_vendor.o(goCreate, "a7"),
        g: common_vendor.f(categoryTabs, (tab, k0, i0) => {
          return common_vendor.e({
            a: common_vendor.t(tab.label),
            b: activeTab.value === tab.key
          }, activeTab.value === tab.key ? {} : {}, {
            c: tab.key,
            d: activeTab.value === tab.key ? 1 : "",
            e: common_vendor.o(($event) => switchTab(tab.key), tab.key)
          });
        }),
        h: activeTab.value === "region"
      }, activeTab.value === "region" ? {
        i: common_vendor.f(provinces, (prov, k0, i0) => {
          return {
            a: common_vendor.t(prov.shortName || prov.name),
            b: prov.name,
            c: prov.active ? 1 : "",
            d: selectedProvince.value === prov.name ? 1 : "",
            e: prov.x + "rpx",
            f: prov.y + "rpx",
            g: common_vendor.o(($event) => selectProvince(prov.name), prov.name)
          };
        })
      } : {}, {
        j: common_vendor.f(list.value, (org, k0, i0) => {
          return common_vendor.e({
            a: org.logo || "/static/images/default-org.png",
            b: common_vendor.t(org.orgName),
            c: common_vendor.t(org.memberCount || 0),
            d: common_vendor.f(5, (s, k1, i1) => {
              return {
                a: s,
                b: s <= calcStars(org.memberCount) ? 1 : "",
                c: s === Math.ceil(calcStars(org.memberCount)) && calcStars(org.memberCount) % 1 > 0 ? 1 : ""
              };
            }),
            e: org.orgType
          }, org.orgType ? {
            f: common_vendor.t(org.orgType)
          } : {}, {
            g: org.contactName
          }, org.contactName ? {
            h: "9719078f-2-" + i0,
            i: common_vendor.p({
              name: "account",
              size: "28",
              color: "#999"
            }),
            j: common_vendor.t(org.contactName)
          } : {}, {
            k: org.contactPhone
          }, org.contactPhone ? {
            l: "9719078f-3-" + i0,
            m: common_vendor.p({
              name: "phone",
              size: "28",
              color: "#999"
            }),
            n: common_vendor.t(org.contactPhone)
          } : {}, {
            o: "9719078f-4-" + i0,
            p: common_vendor.o(($event) => goDetail(org.id), org.id),
            q: org.id,
            r: common_vendor.o(($event) => goDetail(org.id), org.id)
          });
        }),
        k: common_vendor.p({
          name: "info-circle",
          size: "28",
          color: "#1677FF"
        }),
        l: list.value.length === 0 && !loading.value
      }, list.value.length === 0 && !loading.value ? common_vendor.e({
        m: common_vendor.p({
          name: "coupon",
          size: "80",
          color: "#DDD"
        }),
        n: selectedProvince.value
      }, selectedProvince.value ? {
        o: common_vendor.t(selectedProvince.value)
      } : {}) : {}, {
        p: loading.value
      }, loading.value ? {} : {}, {
        q: !loading.value && list.value.length > 0 && !noMore.value
      }, !loading.value && list.value.length > 0 && !noMore.value ? {
        r: common_vendor.p({
          name: "arrow-down",
          size: "28",
          color: "#1677FF"
        }),
        s: common_vendor.o(loadMore, "97")
      } : {}, {
        t: common_vendor.o(loadMore, "bb"),
        v: common_vendor.o(onRefresh, "10"),
        w: refreshing.value,
        x: detailVisible.value
      }, detailVisible.value ? common_vendor.e({
        y: detailOrg.value.logo || "/static/images/default-org.png",
        z: common_vendor.t(detailOrg.value.orgName),
        A: detailOrg.value.orgType
      }, detailOrg.value.orgType ? {
        B: common_vendor.t(detailOrg.value.orgType)
      } : {}, {
        C: common_vendor.t(detailOrg.value.memberCount || 0),
        D: common_vendor.f(5, (s, k0, i0) => {
          return {
            a: s,
            b: s <= calcStars(detailOrg.value.memberCount) ? 1 : ""
          };
        }),
        E: detailOrg.value.description
      }, detailOrg.value.description ? {
        F: common_vendor.t(detailOrg.value.description)
      } : {}, {
        G: detailOrg.value.contactName
      }, detailOrg.value.contactName ? {
        H: common_vendor.t(detailOrg.value.contactName)
      } : {}, {
        I: detailOrg.value.contactPhone
      }, detailOrg.value.contactPhone ? {
        J: common_vendor.t(detailOrg.value.contactPhone)
      } : {}, {
        K: detailOrg.value.region
      }, detailOrg.value.region ? {
        L: common_vendor.t(detailOrg.value.region)
      } : {}, {
        M: common_vendor.o(($event) => detailVisible.value = false, "2b"),
        N: common_vendor.o(() => {
        }, "fb"),
        O: common_vendor.o(($event) => detailVisible.value = false, "9f")
      }) : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-9719078f"]]);
wx.createPage(MiniProgramPage);
