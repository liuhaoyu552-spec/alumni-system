package com.zhxy.alumni.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.alumni.entity.SchoolBooking;
import com.zhxy.alumni.entity.SchoolBookingCompanion;
import com.zhxy.alumni.entity.AlumniUser;
import com.zhxy.alumni.mapper.SchoolBookingMapper;
import com.zhxy.alumni.mapper.SchoolBookingCompanionMapper;
import com.zhxy.alumni.service.AlumniUserService;
import com.zhxy.alumni.service.SchoolBookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
public class SchoolBookingServiceImpl extends ServiceImpl<SchoolBookingMapper, SchoolBooking> implements SchoolBookingService {

    private final SchoolBookingCompanionMapper companionMapper;
    private final AlumniUserService alumniUserService;

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    @Override
    public List<Map<String, Object>> getDateList() {
        LocalDate today = LocalDate.now();
        // 从本月1号到今天+90天，方便日历按月展示
        LocalDate start = today.withDayOfMonth(1);
        LocalDate end = today.plusDays(90);
        List<Map<String, Object>> list = new ArrayList<>();
        LocalDate cursor = start;
        while (!cursor.isAfter(end)) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("date", cursor.format(DATE_FMT));
            item.put("year", cursor.getYear());
            item.put("month", cursor.getMonthValue());
            item.put("day", cursor.getDayOfMonth());
            item.put("weekday", getChineseWeekday(cursor.getDayOfWeek().getValue()));
            item.put("dayOfWeek", cursor.getDayOfWeek().getValue());
            item.put("isToday", cursor.equals(today));
            item.put("available", !cursor.isBefore(today));
            list.add(item);
            cursor = cursor.plusDays(1);
        }
        return list;
    }

    @Override
    @Transactional
    public void submitBooking(Long userId, Map<String, Object> body) {
        SchoolBooking booking = new SchoolBooking();
        booking.setUserId(userId);
        booking.setBookingDate((String) body.get("bookingDate"));
        booking.setName((String) body.get("name"));
        booking.setPhone((String) body.get("phone"));
        booking.setIdCard((String) body.get("idCard"));
        booking.setInTime((String) body.get("inTime"));
        booking.setOutTime((String) body.get("outTime"));
        booking.setCollege((String) body.getOrDefault("college", ""));
        booking.setGraduationYear((String) body.getOrDefault("graduationYear", ""));
        booking.setInType((String) body.get("inType"));
        booking.setRemark((String) body.getOrDefault("remark", ""));
        booking.setStatus(1); // 待审核
        this.save(booking);

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> companions = (List<Map<String, Object>>) body.getOrDefault("companionList", Collections.emptyList());
        if (companions != null) {
            for (Map<String, Object> c : companions) {
                SchoolBookingCompanion companion = new SchoolBookingCompanion();
                companion.setBookingId(booking.getId());
                companion.setName((String) c.get("companionName"));
                companion.setIdCard((String) c.get("companionIdCard"));
                companion.setRelation((String) c.get("relation"));
                companionMapper.insert(companion);
            }
        }
    }

    @Override
    public List<Map<String, Object>> getMyList(Long userId) {
        List<SchoolBooking> bookings = this.lambdaQuery()
                .eq(SchoolBooking::getUserId, userId)
                .orderByDesc(SchoolBooking::getCreateTime)
                .list();
        List<Map<String, Object>> result = new ArrayList<>();
        for (SchoolBooking b : bookings) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", b.getId());
            item.put("bookingDate", b.getBookingDate());
            item.put("name", b.getName());
            item.put("status", b.getStatus());
            item.put("createTime", b.getCreateTime() != null ? b.getCreateTime().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")) : "");
            result.add(item);
        }
        return result;
    }

    @Override
    public Map<String, Object> getDetail(Integer id) {
        SchoolBooking b = this.getById(id);
        if (b == null) return Collections.emptyMap();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", b.getId());
        result.put("bookingDate", b.getBookingDate());
        result.put("name", b.getName());
        result.put("phone", b.getPhone());
        result.put("idCard", b.getIdCard());
        result.put("inTime", b.getInTime());
        result.put("outTime", b.getOutTime());
        result.put("college", b.getCollege());
        result.put("graduationYear", b.getGraduationYear());
        result.put("inType", b.getInType());
        result.put("remark", b.getRemark());
        result.put("status", b.getStatus());
        result.put("createTime", b.getCreateTime() != null ? b.getCreateTime().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")) : "");

        List<SchoolBookingCompanion> companions = companionMapper.selectList(
                new LambdaQueryWrapper<SchoolBookingCompanion>().eq(SchoolBookingCompanion::getBookingId, id));
        List<Map<String, Object>> compList = new ArrayList<>();
        for (SchoolBookingCompanion c : companions) {
            Map<String, Object> cm = new LinkedHashMap<>();
            cm.put("companionName", c.getName());
            cm.put("companionIdCard", c.getIdCard());
            cm.put("relation", c.getRelation());
            compList.add(cm);
        }
        result.put("companionList", compList);
        return result;
    }

    private String getChineseWeekday(int value) {
        switch (value) {
            case 1: return "周一";
            case 2: return "周二";
            case 3: return "周三";
            case 4: return "周四";
            case 5: return "周五";
            case 6: return "周六";
            case 7: return "周日";
            default: return "";
        }
    }
}
