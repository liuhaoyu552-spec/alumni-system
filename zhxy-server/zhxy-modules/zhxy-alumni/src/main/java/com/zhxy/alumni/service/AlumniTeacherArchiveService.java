package com.zhxy.alumni.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.zhxy.alumni.entity.AlumniTeacherArchive;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public interface AlumniTeacherArchiveService extends IService<AlumniTeacherArchive> {
    void importExcel(MultipartFile file);
    void exportExcel(HttpServletResponse response);
    int mergeDuplicates();
}
