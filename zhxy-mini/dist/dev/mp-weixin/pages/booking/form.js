"use strict";
const common_vendor = require("../../common/vendor.js");
const api_request = require("../../api/request.js");
const store_user = require("../../store/user.js");
if (!Array) {
  const _easycom_u_icon2 = common_vendor.resolveComponent("u-icon");
  const _easycom_u_picker2 = common_vendor.resolveComponent("u-picker");
  (_easycom_u_icon2 + _easycom_u_picker2)();
}
const _easycom_u_icon = () => "../../node-modules/uview-plus/components/u-icon/u-icon.js";
const _easycom_u_picker = () => "../../node-modules/uview-plus/components/u-picker/u-picker.js";
if (!Math) {
  (_easycom_u_icon + _easycom_u_picker)();
}
const _sfc_main = {
  __name: "form",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const statusBarHeight = common_vendor.ref(20);
    const bookingDate = common_vendor.ref("");
    const showRecords = common_vendor.ref(false);
    const records = common_vendor.ref([]);
    const detailData = common_vendor.ref(null);
    const form = common_vendor.reactive({
      name: "",
      phone: "",
      idCard: "",
      inTime: "",
      outTime: "",
      college: "",
      graduationYear: "",
      inType: "",
      remark: "",
      companionList: []
    });
    const showInTypePicker = common_vendor.ref(false);
    const showRelationPicker = common_vendor.ref(false);
    const currentRelationIdx = common_vendor.ref(-1);
    const showDatePicker = common_vendor.ref(false);
    const datePickField = common_vendor.ref("");
    const inTypeColumns = common_vendor.ref([["自驾", "公共交通", "出租车/网约车", "步行", "其他"]]);
    const relationColumns = common_vendor.ref([["家人", "朋友", "同学", "同事", "其他"]]);
    const years = common_vendor.computed(() => {
      const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
      return [currentYear, currentYear + 1];
    });
    const pickerValue = common_vendor.ref([0, 0, 0]);
    const tempYear = common_vendor.ref(0);
    const tempMonth = common_vendor.ref(0);
    const tempDay = common_vendor.ref(0);
    const daysInMonth = common_vendor.computed(() => {
      const y = years.value[tempYear.value] || (/* @__PURE__ */ new Date()).getFullYear();
      const m = (tempMonth.value || 0) + 1;
      return new Date(y, m, 0).getDate();
    });
    const weekdayLabel = common_vendor.computed(() => {
      if (!bookingDate.value)
        return "";
      const d = new Date(bookingDate.value);
      const names = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
      return names[d.getDay()];
    });
    common_vendor.onMounted(() => {
      const systemInfo = common_vendor.index.getSystemInfoSync();
      statusBarHeight.value = systemInfo.statusBarHeight || 20;
    });
    common_vendor.onLoad((options) => {
      if (options.date) {
        bookingDate.value = options.date;
        form.inTime = options.date;
        form.outTime = options.date;
      }
      if (options.showRecords === "1") {
        showRecords.value = true;
        loadRecords();
        return;
      }
      fillUserInfo();
    });
    async function fillUserInfo() {
      const info = userStore.userInfo;
      if (info) {
        form.name = info.realName || info.nickname || "";
        form.phone = info.phone || "";
        form.college = info.college || "";
        form.graduationYear = info.graduationYear ? String(info.graduationYear) : "";
      }
    }
    async function loadRecords() {
      try {
        const res = await api_request.post("/booking/myList");
        if (Array.isArray(res))
          records.value = res;
      } catch (e) {
      }
    }
    async function viewDetail(id) {
      try {
        const res = await api_request.post("/booking/detail", { id: Number(id) });
        if (res)
          detailData.value = res;
      } catch (e) {
        common_vendor.index.showToast({ title: "加载失败", icon: "none" });
      }
    }
    function statusLabel(status) {
      const map = { 1: "待审核", 2: "已通过", 3: "已驳回" };
      return map[status] || "未知";
    }
    function statusClass(status) {
      const map = { 1: "status-pending", 2: "status-pass", 3: "status-reject" };
      return map[status] || "";
    }
    function addCompanion() {
      form.companionList.push({ companionName: "", companionIdCard: "", relation: "" });
    }
    function removeCompanion(idx) {
      form.companionList.splice(idx, 1);
    }
    function openRelationPicker(idx) {
      currentRelationIdx.value = idx;
      showRelationPicker.value = true;
    }
    function onRelationConfirm(e) {
      if (currentRelationIdx.value >= 0 && form.companionList[currentRelationIdx.value]) {
        form.companionList[currentRelationIdx.value].relation = e.value[0];
      }
      showRelationPicker.value = false;
    }
    function onInTypeConfirm(e) {
      form.inType = e.value[0];
      showInTypePicker.value = false;
    }
    function openDatePicker(field) {
      datePickField.value = field;
      const currentDate = field === "inTime" ? form.inTime : form.outTime;
      if (currentDate) {
        const d = new Date(currentDate);
        tempYear.value = d.getFullYear() === years.value[1] ? 1 : 0;
        tempMonth.value = d.getMonth();
        tempDay.value = d.getDate() - 1;
        pickerValue.value = [tempYear.value, tempMonth.value, tempDay.value];
      } else {
        const d = new Date(bookingDate.value || /* @__PURE__ */ new Date());
        tempYear.value = 0;
        tempMonth.value = d.getMonth();
        tempDay.value = d.getDate() - 1;
        pickerValue.value = [0, tempMonth.value, tempDay.value];
      }
      showDatePicker.value = true;
    }
    function onPickerChange(e) {
      pickerValue.value = e.detail.value;
      tempYear.value = e.detail.value[0];
      tempMonth.value = e.detail.value[1];
      tempDay.value = e.detail.value[2];
    }
    function confirmDatePick() {
      const y = years.value[tempYear.value];
      const m = String(tempMonth.value + 1).padStart(2, "0");
      const d = String(tempDay.value + 1).padStart(2, "0");
      const dateStr = `${y}-${m}-${d}`;
      if (datePickField.value === "inTime") {
        form.inTime = dateStr;
      } else {
        form.outTime = dateStr;
      }
      showDatePicker.value = false;
    }
    function validate() {
      if (!form.name || !form.name.trim()) {
        common_vendor.index.showToast({ title: "请输入姓名", icon: "none" });
        return false;
      }
      if (!form.phone || !/^1\d{10}$/.test(form.phone)) {
        common_vendor.index.showToast({ title: "请输入正确的手机号", icon: "none" });
        return false;
      }
      if (!form.idCard || !/^\d{15,18}$/.test(form.idCard)) {
        common_vendor.index.showToast({ title: "请输入正确的身份证号", icon: "none" });
        return false;
      }
      if (!form.inTime) {
        common_vendor.index.showToast({ title: "请选择入校时间", icon: "none" });
        return false;
      }
      if (!form.outTime) {
        common_vendor.index.showToast({ title: "请选择离校时间", icon: "none" });
        return false;
      }
      if (form.inTime > form.outTime) {
        common_vendor.index.showToast({ title: "入校时间不能晚于离校时间", icon: "none" });
        return false;
      }
      if (!form.inType) {
        common_vendor.index.showToast({ title: "请选择进校方式", icon: "none" });
        return false;
      }
      for (let i = 0; i < form.companionList.length; i++) {
        const c = form.companionList[i];
        if (!c.companionName || !c.companionName.trim()) {
          common_vendor.index.showToast({ title: `请输入随行人员${i + 1}的姓名`, icon: "none" });
          return false;
        }
        if (!c.companionIdCard || !/^\d{15,18}$/.test(c.companionIdCard)) {
          common_vendor.index.showToast({ title: `请输入随行人员${i + 1}正确的身份证号`, icon: "none" });
          return false;
        }
        if (!c.relation) {
          common_vendor.index.showToast({ title: `请选择随行人员${i + 1}与校友关系`, icon: "none" });
          return false;
        }
      }
      return true;
    }
    async function handleSubmit() {
      if (!validate())
        return;
      try {
        const data = {
          bookingDate: bookingDate.value,
          ...form
        };
        await api_request.post("/booking/submit", data);
        common_vendor.index.showToast({ title: "预约成功", icon: "success" });
        setTimeout(() => {
          common_vendor.index.navigateBack({ delta: 1 });
        }, 1200);
      } catch (e) {
      }
    }
    function goBack() {
      if (detailData.value) {
        detailData.value = null;
        loadRecords();
        return;
      }
      common_vendor.index.navigateBack({ delta: 1 });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.p({
          name: "arrow-left",
          size: "40",
          color: "#fff"
        }),
        b: common_vendor.o(goBack, "e1"),
        c: common_vendor.t(showRecords.value ? "预约记录" : "预约信息"),
        d: statusBarHeight.value + 6 + "px",
        e: showRecords.value
      }, showRecords.value ? common_vendor.e({
        f: records.value.length === 0
      }, records.value.length === 0 ? {} : {}, {
        g: common_vendor.f(records.value, (r, k0, i0) => {
          return {
            a: common_vendor.t(r.bookingDate),
            b: common_vendor.t(statusLabel(r.status)),
            c: common_vendor.n(statusClass(r.status)),
            d: common_vendor.t(r.name),
            e: common_vendor.t(r.createTime),
            f: r.id,
            g: common_vendor.o(($event) => viewDetail(r.id), r.id)
          };
        })
      }) : detailData.value ? common_vendor.e({
        i: common_vendor.t(detailData.value.bookingDate),
        j: common_vendor.t(detailData.value.name),
        k: common_vendor.t(detailData.value.phone),
        l: common_vendor.t(detailData.value.idCard),
        m: common_vendor.t(detailData.value.inTime),
        n: common_vendor.t(detailData.value.outTime),
        o: common_vendor.t(detailData.value.inType),
        p: detailData.value.college
      }, detailData.value.college ? {
        q: common_vendor.t(detailData.value.college)
      } : {}, {
        r: detailData.value.graduationYear
      }, detailData.value.graduationYear ? {
        s: common_vendor.t(detailData.value.graduationYear)
      } : {}, {
        t: detailData.value.remark
      }, detailData.value.remark ? {
        v: common_vendor.t(detailData.value.remark)
      } : {}, {
        w: detailData.value.companionList && detailData.value.companionList.length
      }, detailData.value.companionList && detailData.value.companionList.length ? {
        x: common_vendor.f(detailData.value.companionList, (c, i, i0) => {
          return {
            a: common_vendor.t(c.companionName),
            b: common_vendor.t(c.relation),
            c: i
          };
        })
      } : {}, {
        y: common_vendor.t(statusLabel(detailData.value.status)),
        z: common_vendor.n(statusClass(detailData.value.status)),
        A: common_vendor.o(($event) => {
          detailData.value = null;
          loadRecords();
        }, "38")
      }) : {
        B: common_vendor.t(bookingDate.value),
        C: common_vendor.t(weekdayLabel.value),
        D: form.name,
        E: common_vendor.o(($event) => form.name = $event.detail.value, "d4"),
        F: form.phone,
        G: common_vendor.o(($event) => form.phone = $event.detail.value, "ab"),
        H: form.idCard,
        I: common_vendor.o(($event) => form.idCard = $event.detail.value, "a4"),
        J: common_vendor.t(form.inTime || "请选择入校时间"),
        K: !form.inTime ? 1 : "",
        L: common_vendor.p({
          name: "arrow-right",
          size: "24",
          color: "#ccc"
        }),
        M: common_vendor.o(($event) => openDatePicker("inTime"), "38"),
        N: common_vendor.t(form.outTime || "请选择离校时间"),
        O: !form.outTime ? 1 : "",
        P: common_vendor.p({
          name: "arrow-right",
          size: "24",
          color: "#ccc"
        }),
        Q: common_vendor.o(($event) => openDatePicker("outTime"), "9c"),
        R: form.college,
        S: common_vendor.o(($event) => form.college = $event.detail.value, "34"),
        T: form.graduationYear,
        U: common_vendor.o(($event) => form.graduationYear = $event.detail.value, "8a"),
        V: common_vendor.t(form.inType || "请选择进校方式"),
        W: !form.inType ? 1 : "",
        X: common_vendor.p({
          name: "arrow-right",
          size: "24",
          color: "#ccc"
        }),
        Y: common_vendor.o(($event) => showInTypePicker.value = true, "a6"),
        Z: form.remark,
        aa: common_vendor.o(($event) => form.remark = $event.detail.value, "bd"),
        ab: common_vendor.p({
          name: "plus",
          size: "32",
          color: "#1677FF"
        }),
        ac: common_vendor.o(addCompanion, "da"),
        ad: common_vendor.f(form.companionList, (c, idx, i0) => {
          return {
            a: common_vendor.t(idx + 1),
            b: "84c841b9-5-" + i0,
            c: common_vendor.o(($event) => removeCompanion(idx), idx),
            d: c.companionName,
            e: common_vendor.o(($event) => c.companionName = $event.detail.value, idx),
            f: c.companionIdCard,
            g: common_vendor.o(($event) => c.companionIdCard = $event.detail.value, idx),
            h: common_vendor.t(c.relation || "请选择与校友关系"),
            i: !c.relation ? 1 : "",
            j: "84c841b9-6-" + i0,
            k: common_vendor.o(($event) => openRelationPicker(idx), idx),
            l: idx
          };
        }),
        ae: common_vendor.p({
          name: "close",
          size: "28",
          color: "#FF4D4F"
        }),
        af: common_vendor.p({
          name: "arrow-right",
          size: "24",
          color: "#ccc"
        }),
        ag: common_vendor.o(handleSubmit, "e4")
      }, {
        h: detailData.value,
        ah: common_vendor.o(onInTypeConfirm, "a5"),
        ai: common_vendor.o(($event) => showInTypePicker.value = false, "2a"),
        aj: common_vendor.p({
          show: showInTypePicker.value,
          columns: inTypeColumns.value
        }),
        ak: common_vendor.o(onRelationConfirm, "86"),
        al: common_vendor.o(($event) => showRelationPicker.value = false, "d9"),
        am: common_vendor.p({
          show: showRelationPicker.value,
          columns: relationColumns.value
        }),
        an: showDatePicker.value
      }, showDatePicker.value ? {
        ao: common_vendor.t(datePickField.value === "inTime" ? "入校" : "离校"),
        ap: common_vendor.f(years.value, (y, k0, i0) => {
          return {
            a: common_vendor.t(y),
            b: y
          };
        }),
        aq: common_vendor.f(12, (m, k0, i0) => {
          return {
            a: common_vendor.t(m),
            b: m
          };
        }),
        ar: common_vendor.f(daysInMonth.value, (d, k0, i0) => {
          return {
            a: common_vendor.t(d),
            b: d
          };
        }),
        as: pickerValue.value,
        at: common_vendor.o(onPickerChange, "f7"),
        av: common_vendor.o(confirmDatePick, "88"),
        aw: common_vendor.o(() => {
        }, "d2"),
        ax: common_vendor.o(($event) => showDatePicker.value = false, "89")
      } : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-84c841b9"]]);
wx.createPage(MiniProgramPage);
