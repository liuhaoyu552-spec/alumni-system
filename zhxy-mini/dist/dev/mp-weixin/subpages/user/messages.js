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
  __name: "messages",
  setup(__props) {
    const list = common_vendor.ref([]);
    const loading = common_vendor.ref(false);
    const page = common_vendor.ref(1);
    const noMore = common_vendor.ref(false);
    common_vendor.onMounted(() => fetchMessages());
    async function fetchMessages() {
      loading.value = true;
      try {
        const res = await api_request.get("/wx/user/messages", { page: page.value, size: 20 });
        if (res) {
          const records = res.records || [];
          list.value = page.value === 1 ? records : [...list.value, ...records];
          noMore.value = records.length < 20;
        }
      } catch (e) {
      }
      loading.value = false;
    }
    function loadMore() {
      if (loading.value || noMore.value)
        return;
      page.value++;
      fetchMessages();
    }
    function formatTime(str) {
      if (!str)
        return "";
      return String(str).replace("T", " ").substring(0, 16);
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.f(list.value, (msg, k0, i0) => {
          return common_vendor.e({
            a: msg.msgType === "system"
          }, msg.msgType === "system" ? {
            b: "c542e89b-0-" + i0,
            c: common_vendor.p({
              name: "info-circle",
              size: "36",
              color: "#1677FF"
            })
          } : msg.msgType === "interaction" ? {
            e: "c542e89b-1-" + i0,
            f: common_vendor.p({
              name: "heart",
              size: "36",
              color: "#FF4D4F"
            })
          } : {
            g: "c542e89b-2-" + i0,
            h: common_vendor.p({
              name: "calendar",
              size: "36",
              color: "#52C41A"
            })
          }, {
            d: msg.msgType === "interaction",
            i: common_vendor.t(msg.title || "系统消息"),
            j: common_vendor.t(formatTime(msg.createTime)),
            k: common_vendor.t(msg.content),
            l: msg.id,
            m: !msg.isRead ? 1 : ""
          });
        }),
        b: !list.value.length && !loading.value
      }, !list.value.length && !loading.value ? {
        c: common_vendor.p({
          name: "bell",
          size: "80",
          color: "#CCCCCC"
        })
      } : {}, {
        d: loading.value
      }, loading.value ? {} : {}, {
        e: common_vendor.o(loadMore, "03")
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-c542e89b"]]);
wx.createPage(MiniProgramPage);
