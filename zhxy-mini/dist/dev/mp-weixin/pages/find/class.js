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
  __name: "class",
  setup(__props) {
    const keyword = common_vendor.ref("");
    const year = common_vendor.ref(null);
    const college = common_vendor.ref("");
    const page = common_vendor.ref(1);
    const list = common_vendor.ref([]);
    const loading = common_vendor.ref(false);
    const noMore = common_vendor.ref(false);
    const showCreate = common_vendor.ref(false);
    const submitting = common_vendor.ref(false);
    const form = common_vendor.ref({ className: "", college: "", major: "", enrollmentYear: "" });
    const yearOptions = Array.from({ length: 50 }, (_, i) => `${(/* @__PURE__ */ new Date()).getFullYear() - i}`);
    const collegeOptions = common_vendor.ref([]);
    async function loadCategories() {
      try {
        const res = await api_request.get("/wx/social/alumni/categories");
        collegeOptions.value = Object.keys(res.byCollege || {}).map((k) => ({ label: k, value: k }));
      } catch (e) {
      }
    }
    async function loadData() {
      if (loading.value || noMore.value)
        return;
      loading.value = true;
      try {
        const res = await api_request.get("/wx/social/classes", {
          page: page.value,
          size: 20,
          keyword: keyword.value,
          year: year.value,
          college: college.value
        });
        const records = res.records || [];
        list.value = page.value === 1 ? records : [...list.value, ...records];
        if (records.length >= 20) {
          page.value++;
        } else {
          noMore.value = true;
        }
      } catch (e) {
      }
      loading.value = false;
    }
    function doSearch() {
      page.value = 1;
      list.value = [];
      noMore.value = false;
      loadData();
    }
    function loadMore() {
      loadData();
    }
    function onYearChange(e) {
      year.value = parseInt(yearOptions[e.detail.value]);
      doSearch();
    }
    function onCollegeChange(e) {
      var _a;
      college.value = ((_a = collegeOptions.value[e.detail.value]) == null ? void 0 : _a.value) || "";
      doSearch();
    }
    async function goDetail(id) {
      try {
        const res = await api_request.get(`/wx/social/classes/${id}`);
        if (res) {
          const cls = res.class || {};
          const memberCount = res.members || 0;
          common_vendor.index.showModal({
            title: cls.className || "班级详情",
            content: `学院：${cls.college || "-"}
入学年份：${cls.enrollmentYear || "-"}级
人数：${memberCount}人
凝聚力：${cls.cohesionScore || 0}`,
            showCancel: false
          });
        }
      } catch (e) {
      }
    }
    async function createClass() {
      submitting.value = true;
      try {
        await api_request.post("/wx/social/classes", form.value);
        common_vendor.index.showToast({ title: "创建成功", icon: "success" });
        showCreate.value = false;
        doSearch();
      } catch (e) {
      }
      submitting.value = false;
    }
    common_vendor.onMounted(() => {
      loadData();
      loadCategories();
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.o(doSearch, "73"),
        b: keyword.value,
        c: common_vendor.o(($event) => keyword.value = $event.detail.value, "6a"),
        d: common_vendor.o(doSearch, "a8"),
        e: common_vendor.t(year.value || "入学年"),
        f: year.value ? 1 : "",
        g: common_vendor.unref(yearOptions),
        h: common_vendor.o(onYearChange, "f5"),
        i: common_vendor.t(college.value || "学院"),
        j: college.value ? 1 : "",
        k: collegeOptions.value,
        l: common_vendor.o(onCollegeChange, "d0"),
        m: common_vendor.f(list.value, (cls, k0, i0) => {
          return {
            a: common_vendor.t(cls.className),
            b: common_vendor.t(cls.cohesionScore || 0),
            c: common_vendor.t(cls.college || ""),
            d: common_vendor.t(cls.enrollmentYear || ""),
            e: common_vendor.t(cls.memberCount || 0),
            f: "620b4bfe-0-" + i0,
            g: cls.id,
            h: common_vendor.o(($event) => goDetail(cls.id), cls.id)
          };
        }),
        n: common_vendor.p({
          name: "arrow-right",
          size: "32",
          color: "#CCCCCC"
        }),
        o: list.value.length === 0 && !loading.value
      }, list.value.length === 0 && !loading.value ? {} : {}, {
        p: loading.value
      }, loading.value ? {} : {}, {
        q: common_vendor.o(loadMore, "0a"),
        r: common_vendor.o(($event) => showCreate.value = true, "0c"),
        s: showCreate.value
      }, showCreate.value ? {
        t: form.value.className,
        v: common_vendor.o(($event) => form.value.className = $event.detail.value, "9f"),
        w: form.value.college,
        x: common_vendor.o(($event) => form.value.college = $event.detail.value, "92"),
        y: form.value.major,
        z: common_vendor.o(($event) => form.value.major = $event.detail.value, "ea"),
        A: common_vendor.t(form.value.enrollmentYear || "选择入学年份"),
        B: common_vendor.unref(yearOptions),
        C: common_vendor.o((e) => form.value.enrollmentYear = parseInt(common_vendor.unref(yearOptions)[e.detail.value]), "dc"),
        D: common_vendor.o(createClass, "96"),
        E: submitting.value,
        F: common_vendor.o(() => {
        }, "20"),
        G: common_vendor.o(($event) => showCreate.value = false, "7e")
      } : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-620b4bfe"]]);
wx.createPage(MiniProgramPage);
