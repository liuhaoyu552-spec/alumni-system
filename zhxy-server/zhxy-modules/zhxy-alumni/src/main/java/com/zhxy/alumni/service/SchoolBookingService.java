package com.zhxy.alumni.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.zhxy.alumni.entity.SchoolBooking;
import java.util.List;
import java.util.Map;

public interface SchoolBookingService extends IService<SchoolBooking> {
    List<Map<String, Object>> getDateList();
    void submitBooking(Long userId, Map<String, Object> body);
    List<Map<String, Object>> getMyList(Long userId);
    Map<String, Object> getDetail(Integer id);
}
