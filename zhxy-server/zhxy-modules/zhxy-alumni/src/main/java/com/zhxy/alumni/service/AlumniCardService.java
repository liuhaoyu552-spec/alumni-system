package com.zhxy.alumni.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.zhxy.alumni.entity.AlumniCard;
import jakarta.servlet.http.HttpServletResponse;

public interface AlumniCardService extends IService<AlumniCard> {
    void exportExcel(HttpServletResponse response);
}
