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
  __name: "identity",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const loading = common_vendor.ref(false);
    const hasPhone = common_vendor.ref(false);
    const hasAuth = common_vendor.ref(false);
    const identityType = common_vendor.ref("student");
    const form = common_vendor.reactive({
      realName: "",
      gender: "",
      idCard: "",
      studentNo: "",
      teacherNo: "",
      educationLevel: "",
      enrollmentYear: "",
      graduationYear: "",
      college: "",
      major: "",
      counselor: "",
      company: "",
      industry: "",
      currentCity: ""
    });
    const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
    const yearRange = Array.from({ length: 60 }, (_, i) => String(currentYear - i));
    const educationLevels = ["本科", "硕士", "博士", "大专", "中专", "其他"];
    const canSubmit = common_vendor.computed(() => {
      if (hasAuth.value)
        return false;
      if (!form.realName || !form.gender || form.idCard.length !== 18)
        return false;
      if (identityType.value === "student" && !form.studentNo)
        return false;
      if (identityType.value === "teacher" && !form.teacherNo)
        return false;
      return true;
    });
    const resultVisible = common_vendor.ref(false);
    const resultStatus = common_vendor.ref("");
    const resultMessage = common_vendor.ref("");
    const resultExtra = common_vendor.ref("");
    const needManualSelect = common_vendor.ref(false);
    const candidates = common_vendor.ref([]);
    common_vendor.onMounted(async () => {
      await userStore.loginIfNeeded();
      if (userStore.token) {
        await userStore.fetchUserInfo();
        const info = userStore.userInfo;
        if (info) {
          hasPhone.value = !!info.phone;
          hasAuth.value = info.identityAuthStatus === 1;
          if (info.realName)
            form.realName = info.realName;
          if (info.gender)
            form.gender = info.gender;
          if (info.idCard)
            form.idCard = info.idCard;
          if (info.studentNo)
            form.studentNo = info.studentNo;
          if (info.teacherNo)
            form.teacherNo = info.teacherNo;
          if (info.college)
            form.college = info.college;
          if (info.major)
            form.major = info.major;
          if (info.company)
            form.company = info.company;
          if (info.industry)
            form.industry = info.industry;
          if (info.currentCity)
            form.currentCity = info.currentCity;
        }
      }
    });
    async function submitIdentityAuth() {
      if (!canSubmit.value)
        return;
      loading.value = true;
      try {
        const identityData = {
          identityType: identityType.value,
          realName: form.realName.trim(),
          gender: form.gender,
          idCard: form.idCard.trim().toUpperCase(),
          educationLevel: form.educationLevel,
          college: form.college.trim(),
          company: form.company.trim(),
          industry: form.industry.trim(),
          currentCity: form.currentCity.trim()
        };
        if (identityType.value === "student") {
          identityData.studentNo = form.studentNo.trim();
          identityData.enrollmentYear = form.enrollmentYear;
          identityData.graduationYear = form.graduationYear;
          identityData.major = form.major.trim();
          identityData.counselor = form.counselor.trim();
        } else {
          identityData.teacherNo = form.teacherNo.trim();
        }
        const res = await api_request.post("/wx/auth/identity", {
          identityData: JSON.stringify(identityData)
        });
        if (res.status === "success") {
          resultStatus.value = "success";
          resultMessage.value = res.message || "认证通过，已为您颁发电子校友卡";
          resultExtra.value = res.cardNo ? "校友卡号：" + res.cardNo : "";
          hasAuth.value = true;
          await userStore.fetchUserInfo();
        } else if (res.status === "multi_match") {
          resultStatus.value = "multi";
          resultMessage.value = "找到多条档案记录，请选择";
          needManualSelect.value = true;
          candidates.value = res.candidates || [];
        } else {
          resultStatus.value = "fail";
          resultMessage.value = res.message || "认证失败，请检查所填信息";
        }
        resultVisible.value = true;
      } catch (e) {
        common_vendor.index.showToast({ title: e.message || "认证失败，请重试", icon: "none" });
      } finally {
        loading.value = false;
      }
    }
    async function selectArchive(candidate) {
      try {
        await api_request.post("/wx/auth/manual-select", {
          archiveId: candidate.id,
          type: identityType.value
        });
        resultStatus.value = "success";
        resultMessage.value = "认证通过，已为您颁发电子校友卡";
        needManualSelect.value = false;
        hasAuth.value = true;
        await userStore.fetchUserInfo();
      } catch (e) {
        common_vendor.index.showToast({ title: "操作失败", icon: "none" });
      }
    }
    function goToCard() {
      resultVisible.value = false;
      common_vendor.index.navigateTo({ url: "/pages/alumni-card/index" });
    }
    function goToRegister() {
      common_vendor.index.navigateTo({ url: "/pages/auth/register" });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.p({
          name: "credit-card",
          size: "48",
          color: "rgba(255,255,255,0.8)"
        }),
        b: !hasPhone.value
      }, !hasPhone.value ? {
        c: common_vendor.p({
          name: "info-circle-fill",
          size: "36",
          color: "#FAAD14"
        }),
        d: common_vendor.o(goToRegister, "97")
      } : common_vendor.e({
        e: common_vendor.p({
          name: "info-circle",
          size: "32",
          color: "#1677FF"
        }),
        f: common_vendor.p({
          name: "star",
          size: "48",
          color: "#1677FF"
        }),
        g: identityType.value === "student" ? 1 : "",
        h: common_vendor.o(($event) => identityType.value = "student", "1b"),
        i: common_vendor.p({
          name: "account-fill",
          size: "48",
          color: "#52C41A"
        }),
        j: identityType.value === "teacher" ? 1 : "",
        k: common_vendor.o(($event) => identityType.value = "teacher", "8f"),
        l: form.realName,
        m: common_vendor.o(($event) => form.realName = $event.detail.value, "df"),
        n: common_vendor.p({
          name: "man",
          size: "32",
          color: form.gender === "男" ? "#fff" : "#999"
        }),
        o: form.gender === "男" ? 1 : "",
        p: common_vendor.o(($event) => form.gender = "男", "48"),
        q: common_vendor.p({
          name: "woman",
          size: "32",
          color: form.gender === "女" ? "#fff" : "#999"
        }),
        r: form.gender === "女" ? 1 : "",
        s: common_vendor.o(($event) => form.gender = "女", "80"),
        t: form.idCard,
        v: common_vendor.o(($event) => form.idCard = $event.detail.value, "c5"),
        w: identityType.value === "student"
      }, identityType.value === "student" ? {
        x: form.studentNo,
        y: common_vendor.o(($event) => form.studentNo = $event.detail.value, "9b"),
        z: common_vendor.t(form.educationLevel || "请选择学历"),
        A: educationLevels,
        B: common_vendor.o((e) => form.educationLevel = educationLevels[e.detail.value], "57"),
        C: common_vendor.t(form.enrollmentYear || "请选择"),
        D: common_vendor.unref(yearRange),
        E: common_vendor.o((e) => form.enrollmentYear = common_vendor.unref(yearRange)[e.detail.value], "40"),
        F: common_vendor.t(form.graduationYear || "请选择"),
        G: common_vendor.unref(yearRange),
        H: common_vendor.o((e) => form.graduationYear = common_vendor.unref(yearRange)[e.detail.value], "59"),
        I: form.college,
        J: common_vendor.o(($event) => form.college = $event.detail.value, "e4"),
        K: form.major,
        L: common_vendor.o(($event) => form.major = $event.detail.value, "77"),
        M: form.counselor,
        N: common_vendor.o(($event) => form.counselor = $event.detail.value, "32")
      } : {}, {
        O: identityType.value === "teacher"
      }, identityType.value === "teacher" ? {
        P: form.teacherNo,
        Q: common_vendor.o(($event) => form.teacherNo = $event.detail.value, "86"),
        R: form.college,
        S: common_vendor.o(($event) => form.college = $event.detail.value, "cd")
      } : {}, {
        T: form.company,
        U: common_vendor.o(($event) => form.company = $event.detail.value, "0a"),
        V: form.industry,
        W: common_vendor.o(($event) => form.industry = $event.detail.value, "ce"),
        X: form.currentCity,
        Y: common_vendor.o(($event) => form.currentCity = $event.detail.value, "7d"),
        Z: common_vendor.t(loading.value ? "认证中..." : hasAuth.value ? "已认证" : "提交认证，领取校友卡"),
        aa: common_vendor.o(submitIdentityAuth, "3a"),
        ab: loading.value,
        ac: !canSubmit.value
      }), {
        ad: resultVisible.value
      }, resultVisible.value ? common_vendor.e({
        ae: resultStatus.value === "success"
      }, resultStatus.value === "success" ? {
        af: common_vendor.p({
          name: "checkmark-circle-fill",
          size: "80",
          color: "#52C41A"
        })
      } : resultStatus.value === "fail" ? {
        ah: common_vendor.p({
          name: "close-circle-fill",
          size: "80",
          color: "#F5222D"
        })
      } : {
        ai: common_vendor.p({
          name: "clock",
          size: "80",
          color: "#FAAD14"
        })
      }, {
        ag: resultStatus.value === "fail",
        aj: common_vendor.t(resultMessage.value),
        ak: resultExtra.value
      }, resultExtra.value ? {
        al: common_vendor.t(resultExtra.value)
      } : {}, {
        am: needManualSelect.value
      }, needManualSelect.value ? {
        an: common_vendor.f(candidates.value, (c, k0, i0) => {
          return common_vendor.e({
            a: common_vendor.t(c.realName || "--"),
            b: common_vendor.t(c.college || c.department),
            c: common_vendor.t(c.major || c.positionTitle),
            d: common_vendor.t(c.graduationYear || ""),
            e: c.className
          }, c.className ? {
            f: common_vendor.t(c.className)
          } : {}, {
            g: c.id,
            h: common_vendor.o(($event) => selectArchive(c), c.id)
          });
        })
      } : {}, {
        ao: resultStatus.value === "success"
      }, resultStatus.value === "success" ? {
        ap: common_vendor.o(goToCard, "8c")
      } : {
        aq: common_vendor.o(($event) => resultVisible.value = false, "cc")
      }, {
        ar: common_vendor.o(() => {
        }, "27"),
        as: common_vendor.o(($event) => resultVisible.value = false, "35")
      }) : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-1cac3b9a"]]);
wx.createPage(MiniProgramPage);
