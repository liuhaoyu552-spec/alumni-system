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
  __name: "alumni",
  setup(__props) {
    const keyword = common_vendor.ref("");
    const city = common_vendor.ref("");
    const college = common_vendor.ref("");
    const industry = common_vendor.ref("");
    const page = common_vendor.ref(1);
    const list = common_vendor.ref([]);
    const loading = common_vendor.ref(false);
    const noMore = common_vendor.ref(false);
    const cityOptions = common_vendor.ref([]);
    const collegeOptions = common_vendor.ref([]);
    const industryOptions = common_vendor.ref([]);
    const alumniTypeMap = { "student": "在校生", "teacher": "教职工", "graduate": "毕业生" };
    async function loadCategories() {
      try {
        const res = await api_request.get("/wx/social/alumni/categories");
        cityOptions.value = Object.keys(res.byCity || {}).map((k) => ({ label: k, value: k }));
        collegeOptions.value = Object.keys(res.byCollege || {}).map((k) => ({ label: k, value: k }));
        industryOptions.value = Object.keys(res.byIndustry || {}).map((k) => ({ label: k, value: k }));
      } catch (e) {
        console.error("Failed to load categories:", e);
      }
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
        const res = await api_request.get("/wx/social/alumni/search", {
          page: page.value,
          size: 20,
          keyword: keyword.value,
          city: city.value,
          college: college.value,
          industry: industry.value
        });
        const records = res.records || [];
        list.value = [...list.value, ...records];
        if (records.length >= 20) {
          page.value++;
        } else {
          noMore.value = true;
        }
      } catch (e) {
        console.error("Failed to load alumni:", e);
      }
      loading.value = false;
    }
    function onCityChange(e) {
      var _a;
      city.value = ((_a = cityOptions.value[e.detail.value]) == null ? void 0 : _a.value) || "";
      doSearch();
    }
    function onCollegeChange(e) {
      var _a;
      college.value = ((_a = collegeOptions.value[e.detail.value]) == null ? void 0 : _a.value) || "";
      doSearch();
    }
    function onIndustryChange(e) {
      var _a;
      industry.value = ((_a = industryOptions.value[e.detail.value]) == null ? void 0 : _a.value) || "";
      doSearch();
    }
    async function exchangeCard(user) {
      const token = common_vendor.index.getStorageSync("token");
      if (!token)
        return common_vendor.index.showToast({ title: "请先登录", icon: "none" });
      try {
        await api_request.post(`/wx/social/namecard/exchange/${user.id}`);
        common_vendor.index.showToast({ title: "名片交换成功", icon: "success" });
      } catch (e) {
      }
    }
    common_vendor.onMounted(() => {
      loadCategories();
      doSearch();
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.o(doSearch, "02"),
        b: keyword.value,
        c: common_vendor.o(($event) => keyword.value = $event.detail.value, "37"),
        d: common_vendor.o(doSearch, "86"),
        e: common_vendor.t(city.value || "城市"),
        f: city.value ? 1 : "",
        g: cityOptions.value,
        h: common_vendor.o(onCityChange, "20"),
        i: common_vendor.t(college.value || "学院"),
        j: college.value ? 1 : "",
        k: collegeOptions.value,
        l: common_vendor.o(onCollegeChange, "95"),
        m: common_vendor.t(industry.value || "行业"),
        n: industry.value ? 1 : "",
        o: industryOptions.value,
        p: common_vendor.o(onIndustryChange, "80"),
        q: common_vendor.f(list.value, (user, k0, i0) => {
          return common_vendor.e({
            a: user.avatar || "/static/images/default-avatar.png",
            b: common_vendor.t(user.realName || "未认证"),
            c: common_vendor.t(alumniTypeMap[user.alumniType] || ""),
            d: user.company
          }, user.company ? {
            e: common_vendor.t(user.company),
            f: common_vendor.t(user.position ? " · " + user.position : "")
          } : {}, {
            g: user.education
          }, user.education ? {
            h: common_vendor.t(user.education)
          } : {}, {
            i: user.currentCity
          }, user.currentCity ? {
            j: common_vendor.t(user.currentCity)
          } : {}, {
            k: "1e7ff49c-0-" + i0,
            l: common_vendor.o(($event) => exchangeCard(user), user.id),
            m: user.id
          });
        }),
        r: common_vendor.p({
          name: "exchange",
          size: "24",
          color: "#1677FF"
        }),
        s: list.value.length === 0 && !loading.value
      }, list.value.length === 0 && !loading.value ? {} : {}, {
        t: loading.value
      }, loading.value ? {} : {}, {
        v: common_vendor.o(loadMore, "be")
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-1e7ff49c"]]);
wx.createPage(MiniProgramPage);
