package com.zhxy.alumni.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.zhxy.alumni.entity.AlumniStudentArchive;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public interface AlumniStudentArchiveService extends IService<AlumniStudentArchive> {
    void importExcel(MultipartFile file, String batch);
    void exportExcel(HttpServletResponse response, List<Long> ids);
    int mergeDuplicates(List<Long> keepId, List<Long> mergeIds);
    List<Long> findDuplicates();
}
