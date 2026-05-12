"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const helpType = common_vendor.ref("");
    const page = common_vendor.ref(1);
    const list = common_vendor.ref([]);
    const loading = common_vendor.ref(false);
    const noMore = common_vendor.ref(false);
    const showPublish = common_vendor.ref(false);
    const submitting = common_vendor.ref(false);
    const form = common_vendor.ref({ helpType: "", title: "", content: "", contactPhone: "" });
    const typeOptions = ["求职招聘", "资源对接", "技术咨询", "生活服务", "校友求助", "其他"];
    const statusMap = { 1: "进行中", 2: "已解决", 3: "已关闭" };
    async function loadData() {
      if (loading.value || noMore.value)
        return;
      loading.value = true;
      try {
        const res = await api_request.get("/wx/social/helps", { page: page.value, size: 20, helpType: helpType.value });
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
    function onTypeChange(e) {
      helpType.value = typeOptions[e.detail.value];
      page.value = 1;
      list.value = [];
      noMore.value = false;
      loadData();
    }
    function loadMore() {
      loadData();
    }
    async function publishHelp() {
      if (!form.value.helpType) {
        return common_vendor.index.showToast({ title: "请选择互助类型", icon: "none" });
      }
      if (!form.value.title || !form.value.title.trim()) {
        return common_vendor.index.showToast({ title: "请输入标题", icon: "none" });
      }
      if (!form.value.content || !form.value.content.trim()) {
        return common_vendor.index.showToast({ title: "请输入详细描述", icon: "none" });
      }
      submitting.value = true;
      try {
        await api_request.post("/wx/social/helps", form.value);
        common_vendor.index.showToast({ title: "发布成功", icon: "success" });
        showPublish.value = false;
        form.value = { helpType: "", title: "", content: "", contactPhone: "" };
        page.value = 1;
        list.value = [];
        noMore.value = false;
        loadData();
      } catch (e) {
        common_vendor.index.showToast({ title: "发布失败，请重试", icon: "none" });
      }
      submitting.value = false;
    }
    common_vendor.onMounted(loadData);
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.t(helpType.value || "全部类型"),
        b: helpType.value ? 1 : "",
        c: typeOptions,
        d: common_vendor.o(onTypeChange, "c1"),
        e: common_vendor.f(list.value, (item, k0, i0) => {
          return common_vendor.e({
            a: common_vendor.t(item.helpType),
            b: common_vendor.t(statusMap[item.status] || ""),
            c: common_vendor.n("status-" + item.status),
            d: common_vendor.t(item.title),
            e: item.content
          }, item.content ? {
            f: common_vendor.t(item.content)
          } : {}, {
            g: common_vendor.t(item.viewCount || 0),
            h: common_vendor.t(item.contactPhone || ""),
            i: item.id
          });
        }),
        f: list.value.length === 0 && !loading.value
      }, list.value.length === 0 && !loading.value ? {} : {}, {
        g: loading.value
      }, loading.value ? {} : {}, {
        h: common_vendor.o(loadMore, "f3"),
        i: common_vendor.o(($event) => showPublish.value = true, "f6"),
        j: showPublish.value
      }, showPublish.value ? {
        k: common_vendor.t(form.value.helpType || "选择互助类型"),
        l: typeOptions,
        m: common_vendor.o((e) => form.value.helpType = typeOptions[e.detail.value], "7a"),
        n: form.value.title,
        o: common_vendor.o(($event) => form.value.title = $event.detail.value, "7f"),
        p: form.value.content,
        q: common_vendor.o(($event) => form.value.content = $event.detail.value, "6b"),
        r: form.value.contactPhone,
        s: common_vendor.o(($event) => form.value.contactPhone = $event.detail.value, "20"),
        t: common_vendor.o(publishHelp, "8e"),
        v: submitting.value,
        w: common_vendor.o(() => {
        }, "71"),
        x: common_vendor.o(($event) => showPublish.value = false, "82")
      } : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-f5d4f711"]]);
wx.createPage(MiniProgramPage);
