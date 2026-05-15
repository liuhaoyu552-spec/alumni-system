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
  __name: "archive",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const statusBarHeight = common_vendor.ref(20);
    const activeTab = common_vendor.ref(0);
    const archives = common_vendor.ref([]);
    const corrections = common_vendor.ref([]);
    const dialogVisible = common_vendor.ref(false);
    const editingId = common_vendor.ref(null);
    const form = common_vendor.reactive({
      education: "",
      enrollmentYear: "",
      graduationYear: "",
      college: "",
      major: "",
      studentNo: ""
    });
    common_vendor.onMounted(async () => {
      const sysInfo = common_vendor.index.getSystemInfoSync();
      statusBarHeight.value = sysInfo.statusBarHeight || 20;
      await userStore.loginIfNeeded();
      if (userStore.token) {
        loadArchives();
        loadCorrections();
      }
    });
    async function loadArchives() {
      try {
        const data = await api_request.get("/wx/archive/my");
        archives.value = Array.isArray(data) ? data : [];
      } catch (e) {
      }
    }
    async function loadCorrections() {
      try {
        const data = await api_request.get("/wx/archive/corrections");
        corrections.value = Array.isArray(data) ? data : [];
      } catch (e) {
      }
    }
    function showAdd() {
      editingId.value = null;
      Object.assign(form, {
        education: "本科",
        enrollmentYear: "",
        graduationYear: "",
        college: "",
        major: "",
        studentNo: ""
      });
      dialogVisible.value = true;
    }
    function showEdit(item) {
      editingId.value = item.id;
      Object.assign(form, {
        education: item.education || "本科",
        enrollmentYear: item.enrollmentYear ? String(item.enrollmentYear) : "",
        graduationYear: item.graduationYear ? String(item.graduationYear) : "",
        college: item.college || "",
        major: item.major || "",
        studentNo: item.studentNo || ""
      });
      dialogVisible.value = true;
    }
    async function saveArchive() {
      const payload = {
        educationLevel: form.education,
        enrollmentYear: form.enrollmentYear ? Number(form.enrollmentYear) : null,
        graduationYear: form.graduationYear ? Number(form.graduationYear) : null,
        college: form.college,
        major: form.major,
        studentNo: form.studentNo
      };
      try {
        if (editingId.value) {
          await api_request.put("/wx/archive/" + editingId.value, payload);
          common_vendor.index.showToast({ title: "修改成功", icon: "success" });
        } else {
          await api_request.post("/wx/archive", payload);
          common_vendor.index.showToast({ title: "新增成功", icon: "success" });
        }
        dialogVisible.value = false;
        loadArchives();
      } catch (e) {
      }
    }
    function formatTime(val) {
      if (!val)
        return "";
      const s = String(val);
      return s.length >= 10 ? s.slice(0, 10) : s;
    }
    function showMore() {
      common_vendor.index.showActionSheet({
        itemList: ["刷新数据"],
        success: (res) => {
          if (res.tapIndex === 0) {
            loadArchives();
            loadCorrections();
          }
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
        b: common_vendor.o(goBack, "ef"),
        c: common_vendor.o(showMore, "bf"),
        d: common_vendor.o(goBack, "7e"),
        e: statusBarHeight.value + "px",
        f: activeTab.value === 0
      }, activeTab.value === 0 ? {} : {}, {
        g: activeTab.value === 0 ? 1 : "",
        h: common_vendor.o(($event) => activeTab.value = 0, "0c"),
        i: activeTab.value === 1
      }, activeTab.value === 1 ? {} : {}, {
        j: activeTab.value === 1 ? 1 : "",
        k: common_vendor.o(($event) => activeTab.value = 1, "b6"),
        l: activeTab.value === 0
      }, activeTab.value === 0 ? common_vendor.e({
        m: archives.value.length
      }, archives.value.length ? {
        n: common_vendor.f(archives.value, (item, idx, i0) => {
          return {
            a: common_vendor.t(item.education || "本科"),
            b: "798bd1b2-1-" + i0,
            c: common_vendor.o(($event) => showEdit(item), idx),
            d: common_vendor.t(item.education || "--"),
            e: common_vendor.t(item.enrollmentYear || "--"),
            f: common_vendor.t(item.graduationYear || "--"),
            g: common_vendor.t(item.college || "--"),
            h: common_vendor.t(item.major || "--"),
            i: common_vendor.t(item.studentNo || "--"),
            j: idx
          };
        }),
        o: common_vendor.p({
          name: "edit-pen",
          size: "32",
          color: "#1677FF"
        })
      } : {
        p: common_vendor.p({
          name: "file-text",
          size: "80",
          color: "#DDD"
        })
      }, {
        q: common_vendor.o(showAdd, "fb")
      }) : {}, {
        r: activeTab.value === 1
      }, activeTab.value === 1 ? common_vendor.e({
        s: corrections.value.length
      }, corrections.value.length ? {
        t: common_vendor.f(corrections.value, (item, idx, i0) => {
          return common_vendor.e({
            a: common_vendor.t(item.field || "--"),
            b: common_vendor.t(formatTime(item.createTime)),
            c: common_vendor.t(item.originalValue || "--"),
            d: common_vendor.t(item.correctedValue || "--"),
            e: item.reason
          }, item.reason ? {
            f: common_vendor.t(item.reason)
          } : {}, {
            g: common_vendor.t(item.status === 1 ? "已通过" : item.status === 2 ? "已拒绝" : "审核中"),
            h: common_vendor.n(item.status === 1 ? "approved" : item.status === 2 ? "rejected" : "pending"),
            i: idx
          });
        })
      } : {
        v: common_vendor.p({
          name: "order",
          size: "80",
          color: "#DDD"
        })
      }) : {}, {
        w: dialogVisible.value
      }, dialogVisible.value ? {
        x: common_vendor.t(editingId.value ? "编辑学籍" : "新增学籍"),
        y: form.education,
        z: common_vendor.o(($event) => form.education = $event.detail.value, "64"),
        A: form.enrollmentYear,
        B: common_vendor.o(($event) => form.enrollmentYear = $event.detail.value, "3e"),
        C: form.graduationYear,
        D: common_vendor.o(($event) => form.graduationYear = $event.detail.value, "a9"),
        E: form.college,
        F: common_vendor.o(($event) => form.college = $event.detail.value, "c1"),
        G: form.major,
        H: common_vendor.o(($event) => form.major = $event.detail.value, "3c"),
        I: form.studentNo,
        J: common_vendor.o(($event) => form.studentNo = $event.detail.value, "4c"),
        K: common_vendor.o(($event) => dialogVisible.value = false, "09"),
        L: common_vendor.o(saveArchive, "80"),
        M: common_vendor.o(() => {
        }, "de"),
        N: common_vendor.o(($event) => dialogVisible.value = false, "d5")
      } : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-798bd1b2"]]);
wx.createPage(MiniProgramPage);
