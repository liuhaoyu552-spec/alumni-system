"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
const _sfc_main = {
  __name: "feedback",
  setup(__props) {
    const content = common_vendor.ref("");
    const images = common_vendor.ref([]);
    const feedbacks = common_vendor.ref([]);
    const submitting = common_vendor.ref(false);
    const statusMap = { 0: "待处理", 1: "已回复", 2: "已关闭" };
    async function loadFeedbacks() {
      try {
        feedbacks.value = await api_request.get("/wx/service/feedback/my") || [];
      } catch (e) {
      }
    }
    function chooseImage() {
      common_vendor.index.chooseImage({ count: 3 - images.value.length, success: (res) => images.value.push(...res.tempFilePaths) });
    }
    function removeImage(idx) {
      images.value.splice(idx, 1);
    }
    async function submit() {
      if (!content.value.trim())
        return common_vendor.index.showToast({ title: "请输入反馈内容", icon: "none" });
      submitting.value = true;
      try {
        await api_request.post("/wx/service/feedback", { content: content.value, images: JSON.stringify(images.value) });
        common_vendor.index.showToast({ title: "感谢您的反馈！", icon: "success" });
        content.value = "";
        images.value = [];
        loadFeedbacks();
      } catch (e) {
      }
      submitting.value = false;
    }
    common_vendor.onMounted(loadFeedbacks);
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: content.value,
        b: common_vendor.o(($event) => content.value = $event.detail.value, "8e"),
        c: common_vendor.f(images.value, (img, idx, i0) => {
          return {
            a: img,
            b: idx,
            c: common_vendor.o(($event) => removeImage(idx), idx)
          };
        }),
        d: images.value.length < 3
      }, images.value.length < 3 ? {
        e: common_vendor.o(chooseImage, "af")
      } : {}, {
        f: common_vendor.o(submit, "75"),
        g: submitting.value,
        h: common_vendor.f(feedbacks.value, (fb, k0, i0) => {
          return common_vendor.e({
            a: common_vendor.t(statusMap[fb.status] || "待处理"),
            b: common_vendor.n("status-" + fb.status),
            c: common_vendor.t(fb.createTime),
            d: common_vendor.t(fb.content),
            e: fb.replyContent
          }, fb.replyContent ? {
            f: common_vendor.t(fb.replyContent)
          } : {}, {
            g: fb.id
          });
        }),
        i: feedbacks.value.length === 0
      }, feedbacks.value.length === 0 ? {} : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-528f6b7c"]]);
wx.createPage(MiniProgramPage);
