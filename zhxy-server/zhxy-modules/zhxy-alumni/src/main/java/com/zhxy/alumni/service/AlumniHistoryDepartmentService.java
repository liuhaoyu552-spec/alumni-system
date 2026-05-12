package com.zhxy.alumni.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.zhxy.alumni.entity.AlumniHistoryDepartment;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.multipart.MultipartFile;

public interface AlumniHistoryDepartmentService extends IService<AlumniHistoryDepartment> {
    AlumniHistoryDepartment findByYearAndName(Integer year, String name);
    void importExcel(MultipartFile file);
    void exportExcel(HttpServletResponse response);
}
